import express from "express";
import { createInvoice, deleteInvoice, getInvoiceById, getInvoice, updateInvoice } from "../controllers/invoiceController.js";

import { clerkMiddleware } from "@clerk/express";


const invoiceRouter = express.Router();

invoiceRouter.use(clerkMiddleware());

invoiceRouter.get("/", getInvoice);
invoiceRouter.post("/:id", getInvoiceById);
invoiceRouter.post("/", createInvoice);
invoiceRouter.put("/:id", updateInvoice);
invoiceRouter.delete("/:id",deleteInvoice);


export default invoiceRouter;