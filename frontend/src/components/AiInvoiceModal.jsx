import React, { useEffect, useState } from 'react'
import { aiInvoiceModalStyles } from '../assets/dummyStyles'
import GeminiIcon from './GeminiIcon'

// FIX 1: Removed the missing AnimatedButton import!

const AiInvoiceModal = ({open , onClose , onGenerate , initialText = ""}) => {
    const [text , setText] = useState(initialText || "");
    const [loading , setLoading] = useState(false);
    const [error , setError] = useState("");

    useEffect(() =>{
        setText(initialText || "");
        setError("");
        setLoading(false)
    },[open,initialText]);

    if(!open) return null;

    async function handleGenerateClick() {
        setError("");
        const raw = (text || "").trim();

        if(!raw){
            setError("Please paste invoice text to generate from AI.")
            return;
        }

        try {
            setLoading(true);
            const maybePromise = onGenerate(raw);
            if(maybePromise && typeof maybePromise.then === "function"){
                await maybePromise;
            }
        } catch (error) {
            console.error("onGenerate handler failed:",error);
            const msg = error && (error.message || (typeof error === "string" ? error : JSON.stringify(error)))
            setError(msg || "Failed to generate. Try again ")
        } finally{
            setLoading(false);
        }
    }
    
  return (
    <div className={aiInvoiceModalStyles.overlay}>
        <div className={aiInvoiceModalStyles.backdrop} onClick={() => onClose()}>

        </div>

        <div className={aiInvoiceModalStyles.modal}>
            <div className='flex items-start justify-between'>
                <div>
                    <h3 className={aiInvoiceModalStyles.title}>
                        <GeminiIcon className='w-6 h-6 group-hover:scale-110 transition-transform flex-none'/>
                        Create Invoice with AI
                    </h3>
                    <p className={aiInvoiceModalStyles.description}>
                        Paste any text that contains invoice details (client , items , qty, prices)
                        and we'll attempt to extract an invoice
                    </p>
                </div>

                {/* FIX 2: Changed 'onclose' to 'onClose' so the X button actually works */}
                <button onClick={() => onClose && onClose()} className={aiInvoiceModalStyles.closeButton}>
                            ✕
                </button>

            </div>

            <div className="mt-4">
                <label className={aiInvoiceModalStyles.label}>Paste invoice text</label>
                <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={`eg. A person wants a logo design for her organic brand "YashOrg." Quoted for $120 for 2 logo options and final delivery in PNG and vector format`} rows={8} className={aiInvoiceModalStyles.textarea}></textarea>

            </div>

            {error && (
                 <div className={aiInvoiceModalStyles.error} role="alert">
            {String(error)
              .split("\n")
              .map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            {(/quota|exhausted|resource_exhausted/i.test(String(error)) && (
              <div style={{ marginTop: 8, fontSize: 13, color: "#374151" }}>
                Tip: AI is temporarily unavailable (quota). Try again in a few
                minutes, or create the invoice manually.
              </div>
            )) ||
              null}
          </div>
            )}

            <div className={aiInvoiceModalStyles.actions}>
                {/* FIX 3: Built a slick custom button to replace the missing AnimatedButton */}
                <button 
                    onClick={handleGenerateClick} 
                    disabled={loading} 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl flex justify-center items-center gap-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Generating...
                        </>
                    ) : (
                        "Generate Invoice"
                    )}
                </button>
            </div>

        </div>

    </div>
  )
}

export default AiInvoiceModal