import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const AiinvoiceRouter = express.Router();

// Ensure JSON parsing (important if not already in main server file)
AiinvoiceRouter.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("API Key not found in environment variables");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-2.0",
];

// ------------------ PROMPT BUILDER ------------------
function buildInvoicePrompt(promptText) {
  const invoiceTemplate = {
    invoiceNumber: "",
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    fromBusinessName: "",
    fromEmail: "",
    fromAddress: "",
    fromPhone: "",
    client: { name: "", email: "", address: "", phone: "" },
    items: [{ id: "1", description: "", qty: 1, unitprice: 0 }],
    taxPercent: 18,
    notes: "",
  };

  return `
You are an invoice generation assistant.

Task:
- Analyze the user's input text and produce a valid JSON object only (no explanatory text).
- The JSON MUST match the schema below (include all fields even if empty).
- Ensure all dates are ISO 'YYYY-MM-DD' strings and numeric fields are numbers.

Schema:
${JSON.stringify(invoiceTemplate, null, 2)}

User input:
${promptText}

Output: valid JSON only (no surrounding code fences, no commentary).
`;
}

// ------------------ AI CALL ------------------
async function tryGenerateWithModel(modelName, prompt) {
  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
  });

  let text =
    (typeof response?.text === "string" && response.text) ||
    (response?.output?.[0]?.content?.[0]?.text) ||
    (response?.outputs?.[0]?.text) ||
    null;

  // Fallback extraction
  if (!text && Array.isArray(response?.outputs)) {
    text = response.outputs
      .map((o) => {
        if (!o) return "";
        if (typeof o === "string") return o;
        if (typeof o.text === "string") return o.text;
        if (Array.isArray(o.content)) {
          return o.content.map((c) => c?.text || "").join("\n");
        }
        return "";
      })
      .join("\n")
      .trim();
  }

  if (!text) {
    throw new Error("Empty text returned from model");
  }

  return { text: text.trim(), modelName };
}

// ------------------ ROUTE ------------------
AiinvoiceRouter.post("/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    const fullPrompt = buildInvoicePrompt(prompt);

    let lastText = null;
    let usedModel = null;
    let lastErr = null;

    // Try multiple models
    for (const model of MODEL_CANDIDATES) {
      try {
        const { text, modelName } = await tryGenerateWithModel(
          model,
          fullPrompt
        );
        lastText = text;
        usedModel = modelName;
        if (text) break;
      } catch (err) {
        console.warn(`Model ${model} failed:`, err?.message);
        lastErr = err;
      }
    }

    if (!lastText) {
      return res.status(502).json({
        success: false,
        message: "AI generation failed",
        detail:
          lastErr?.message ||
          "All models failed. Check API key or model availability.",
      });
    }

    // ------------------ JSON EXTRACTION ------------------
    const text = lastText.trim();
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      return res.status(502).json({
        success: false,
        message: "AI returned malformed response (no JSON found)",
        raw: text,
        model: usedModel,
      });
    }

    const jsonText = text.slice(firstBrace, lastBrace + 1);

    let data;

    try {
      data = JSON.parse(jsonText);
    } catch (error) {
      console.error("JSON parse error:", error);

      return res.status(502).json({
        success: false,
        message: "AI returned invalid JSON",
        jsonText,
        raw: text,
        model: usedModel,
      });
    }

    // ------------------ SUCCESS ------------------
    return res.json({
      success: true,
      data,
      model: usedModel,
    });
  } catch (error) {
    console.error("AI Invoice Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI failed to generate invoice",
      detail: error?.message || String(error),
    });
  }
});

export default AiinvoiceRouter;