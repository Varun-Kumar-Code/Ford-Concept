import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { productRouter } from './routes/products.js';
import { isFirebaseAdminConfigured } from './config/firebase.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'https://ford-lilac.vercel.app,http://localhost:3000,http://localhost:5173')
	.split(',')
	.map((origin) => origin.trim())
	.filter(Boolean);
const isAllowedOrigin = (origin: string | undefined) => !origin || allowedOrigins.includes(origin);
const corsOptions = {
	origin: (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => {
		callback(null, isAllowedOrigin(origin));
	},
	methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization'],
	credentials: false,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '50kb' }));
app.get('/api/health', (_request, response) => response.json({ ok: true, service: 'ford-api', databaseConfigured: isFirebaseAdminConfigured() }));
app.use('/api', productRouter);
app.use((error: Error, _request: express.Request, response: express.Response, _next: express.NextFunction) => response.status(500).json({ error: error.message || 'Internal server error' }));

export default app;

if (!process.env.VERCEL) {
	app.listen(Number(process.env.PORT || 4000), () => console.log(`Ford CMS API listening on ${process.env.PORT || 4000}`));
}