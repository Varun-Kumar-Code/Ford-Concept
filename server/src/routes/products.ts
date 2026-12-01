import { Response, Router } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getDb } from '../config/firebase.js';
import { requireAdmin } from '../middleware/auth.js';

const colorVariantSchema = z.object({
  name: z.string().min(1),
  value: z.string().regex(/^#[\da-fA-F]{6}$/),
  imageUrl: z.string().url(),
  price: z.number().nonnegative(),
});
const productSchema = z.object({ name: z.string().min(1), model: z.string().min(1), year: z.number().int().min(1900), price: z.number().nonnegative(), offerPrice: z.number().nonnegative().optional(), description: z.string().min(1), imageUrl: z.string().url(), colorVariants: z.array(colorVariantSchema).optional(), stock: z.number().int().nonnegative(), status: z.enum(['available', 'out_of_stock', 'hidden']), visible: z.boolean() });
const accessorySchema = productSchema.omit({ model: true, year: true, colorVariants: true });
const clean = (snapshot: FirebaseFirestore.QueryDocumentSnapshot) => { const data = snapshot.data(); return { id: snapshot.id, ...data, createdAt: data.createdAt?.toDate?.()?.toISOString(), updatedAt: data.updatedAt?.toDate?.()?.toISOString() }; };
const collection = (name: 'cars' | 'accessories') => getDb().collection(name);
const publicList = (name: 'cars' | 'accessories') => async (_request: unknown, response: Response) => {
  const snapshot = await collection(name).where('visible', '==', true).get();
  return response.json(snapshot.docs.filter((item) => item.data().status !== 'hidden').map(clean));
};

export const productRouter = Router();
for (const name of ['cars', 'accessories'] as const) {
  productRouter.get(`/admin/${name}`, requireAdmin, async (_request, response) => { try { const snapshot = await collection(name).get(); return response.json(snapshot.docs.map(clean)); } catch (error) { console.error(`Unable to list admin ${name}`, error); return response.status(503).json({ error: 'Database unavailable' }); } });
  productRouter.get(`/${name}`, async (request, response) => { try { return await publicList(name)(request, response); } catch (error) { console.error(`Unable to list ${name}`, error); return response.status(503).json({ error: 'Database unavailable' }); } });
  productRouter.get(`/${name}/:id`, async (request, response) => { try { const snapshot = await collection(name).doc(String(request.params.id)).get(); if (!snapshot.exists || snapshot.data()?.visible !== true || snapshot.data()?.status === 'hidden') return response.status(404).json({ error: 'Product not found' }); return response.json(clean(snapshot as FirebaseFirestore.QueryDocumentSnapshot)); } catch (error) { console.error(`Unable to load ${name}`, error); return response.status(503).json({ error: 'Database unavailable' }); } });
}

const registerCrud = (name: 'cars' | 'accessories', schema: typeof productSchema | typeof accessorySchema) => {
  productRouter.post(`/${name}`, requireAdmin, async (request, response) => { try { const parsed = schema.safeParse(request.body); if (!parsed.success) return response.status(400).json({ error: parsed.error.issues[0].message }); const ref = await collection(name).add({ ...parsed.data, status: parsed.data.stock === 0 ? 'out_of_stock' : parsed.data.status, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }); return response.status(201).json({ id: ref.id, ...parsed.data }); } catch (error) { console.error(`Unable to create ${name}`, error); return response.status(503).json({ error: 'Database unavailable' }); } });
  productRouter.put(`/${name}/:id`, requireAdmin, async (request, response) => { try { const parsed = schema.partial().safeParse(request.body); if (!parsed.success) return response.status(400).json({ error: parsed.error.issues[0].message }); const id = String(request.params.id); const ref = collection(name).doc(id); if (!(await ref.get()).exists) return response.status(404).json({ error: 'Product not found' }); await ref.update({ ...parsed.data, ...(parsed.data.stock === 0 ? { status: 'out_of_stock' } : {}), updatedAt: FieldValue.serverTimestamp() }); return response.json({ id, ...parsed.data }); } catch (error) { console.error(`Unable to update ${name}`, error); return response.status(503).json({ error: 'Database unavailable' }); } });
  productRouter.delete(`/${name}/:id`, requireAdmin, async (request, response) => { try { const id = String(request.params.id); const ref = collection(name).doc(id); if (!(await ref.get()).exists) return response.status(404).json({ error: 'Product not found' }); await ref.delete(); return response.json({ success: true }); } catch (error) { console.error(`Unable to delete ${name}`, error); return response.status(503).json({ error: 'Database unavailable' }); } });
};
registerCrud('cars', productSchema);
registerCrud('accessories', accessorySchema);