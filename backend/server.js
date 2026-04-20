import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import {clerkMiddleware} from '@clerk/express'
import connectDB from './config/db.js';
import path from 'path';
import invoiceRouter from './routes/invoiceRouter.js';
import businessProfileRouter from './routes/businessProfileRouter.js';
import AiinvoiceRouter from './routes/aiInvoiceRouter.js';

const app = express();

const port = 4000;


//middleware
app.use(cors({
    origin: [
        'http://localhost:5173', 
        'https://ai-invoice-generator-five.vercel.app'
    ],
    credentials: true
}));
app.use(clerkMiddleware());
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

//Db
connectDB();

//routes
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/invoice', invoiceRouter);
app.use('/api/businessProfile', businessProfileRouter);
app.use('/api/ai', AiinvoiceRouter);



app.get('/', (req, res) => {
    res.send('API WORKING');
});


app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});