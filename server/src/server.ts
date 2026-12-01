import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';
import { chatRouter } from './routes/chat.js';
import { troubleshootRouter } from './routes/troubleshoot.js';
import { productRouter } from './routes/products.js';
import { isFirebaseAdminConfigured } from './config/firebase.js';

dotenv.config();
dotenv.config({ path: '../.env' });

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
app.get('/api', (_request, response) => response.json({ ok: true, service: 'ford-api', routes: ['/api/health', '/api/cars', '/api/accessories', '/api/chat', '/api/troubleshoot'] }));
app.get('/api/health', (_request, response) => response.json({ ok: true, service: 'ford-api', databaseConfigured: isFirebaseAdminConfigured() }));
app.use('/api', productRouter);
app.use('/api', chatRouter);
app.use('/api', troubleshootRouter);
app.use((_request, response) => response.status(404).json({ error: 'API route not found' }));
app.use((error: Error & { status?: number; type?: string }, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
	const status = error.status === 413 || error.type === 'entity.parse.failed' ? error.status || 400 : 500;
	return response.status(status).json({ error: status === 400 ? 'Invalid JSON request body' : 'Internal server error' });
});

export default app;

if (!process.env.VERCEL) {
	app.listen(Number(process.env.PORT || 4000), () => console.log(`Ford CMS API listening on ${process.env.PORT || 4000}`));
}