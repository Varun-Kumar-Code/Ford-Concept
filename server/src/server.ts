import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { productRouter } from './routes/products.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '50kb' }));
app.get('/api/health', (_request, response) => response.json({ ok: true }));
app.use('/api', productRouter);
app.use((error: Error, _request: express.Request, response: express.Response, _next: express.NextFunction) => response.status(500).json({ error: error.message || 'Internal server error' }));
app.listen(Number(process.env.PORT || 4000), () => console.log(`Ford CMS API listening on ${process.env.PORT || 4000}`));