import React, { useEffect, useState } from 'react';
import { LogOut, Pencil, Plus, Trash2 } from 'lucide-react';
import { inventoryApi } from '../../services/inventoryApi';
import { useAuth } from '../../context/AuthContext';
import { isFirebaseConfigured } from '../../firebase/client';
import type { Accessory, AccessoryInput, Car, CarColorVariant, ProductInput, ProductStatus } from '../../types/inventory';

type Product = Car | Accessory;
type ProductField = 'name' | 'model' | 'year' | 'price' | 'offerPrice' | 'stock' | 'imageUrl' | 'description';

const emptyForm = {
  name: '',
  model: '',
  year: new Date().getFullYear(),
  price: 0,
  offerPrice: 0,
  description: '',
  imageUrl: '',
  colorVariants: [] as CarColorVariant[],
  stock: 0,
  status: 'available' as ProductStatus,
  visible: true,
};

const AdminPage: React.FC = () => {
  const { user, loading: authLoading, signIn, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [kind, setKind] = useState<'cars' | 'accessories'>('cars');
  const [form, setForm] = useState<typeof emptyForm>(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const token = async () => {
    if (!user) throw new Error('Sign in required');
    return user.getIdToken();
  };

  const load = async () => {
    const idToken = await token();
    const [cars, accessories] = await Promise.all([
      inventoryApi.getAdminCars(idToken),
      inventoryApi.getAdminAccessories(idToken),
    ]);
    setProducts(kind === 'cars' ? cars : accessories);
  };

  useEffect(() => {
    if (user) load().catch((requestError: Error) => setError(requestError.message));
  }, [user, kind]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      const idToken = await token();
      if (kind === 'cars') {
        const data: ProductInput = {
          name: form.name,
          model: form.model,
          year: form.year,
          price: form.price,
          offerPrice: form.offerPrice,
          description: form.description,
          imageUrl: form.imageUrl,
          colorVariants: form.colorVariants,
          stock: form.stock,
          status: form.status,
          visible: form.visible,
        };
        if (editing) await inventoryApi.updateCar(editing, data, idToken);
        else await inventoryApi.createCar(data, idToken);
      } else {
        const data: AccessoryInput = {
          name: form.name,
          description: form.description,
          price: form.price,
          imageUrl: form.imageUrl,
          stock: form.stock,
          status: form.status,
          visible: form.visible,
        };
        if (editing) await inventoryApi.updateAccessory(editing, data, idToken);
        else await inventoryApi.createAccessory(data, idToken);
      }

      setForm(emptyForm);
      setEditing(null);
      setMessage('Product saved');
      await load();
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  };

  const edit = (product: Product) => {
    setForm({
      ...emptyForm,
      ...product,
      colorVariants: 'model' in product ? product.colorVariants ?? [] : [],
    });
  };

  const remove = async (id: string) => {
    try {
      const idToken = await token();
      if (kind === 'cars') await inventoryApi.deleteCar(id, idToken);
      else await inventoryApi.deleteAccessory(id, idToken);
      setMessage('Product deleted');
      await load();
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  };

  const updateColorVariant = (index: number, updates: Partial<CarColorVariant>) => {
    setForm((current) => ({
      ...current,
      colorVariants: current.colorVariants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...updates } : variant,
      ),
    }));
  };

  if (authLoading) return <main className="min-h-screen bg-slate-950 p-12 text-white">Loading admin session...</main>;

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            signIn(email, password).catch((requestError: Error) => setError(requestError.message));
          }}
          className="w-full max-w-md space-y-5 border border-white/10 bg-white/5 p-8"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-blue-300">Ford CMS</p>
          <h1 className="text-4xl font-bold">Admin sign in</h1>
          {!isFirebaseConfigured && (
            <p className="border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100">
              Firebase is not configured. Copy `.env.example` to `.env` and add your Firebase web app settings.
            </p>
          )}
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className="w-full border border-white/10 bg-white/10 p-3 text-white" />
          <input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="w-full border border-white/10 bg-white/10 p-3 text-white" />
          <button disabled={!isFirebaseConfigured} className="w-full bg-blue-500 p-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50">Sign in</button>
          {error && <p className="text-sm text-red-300">{error}</p>}
        </form>
      </main>
    );
  }

  const fields: ProductField[] = [
    'name',
    ...(kind === 'cars' ? ['model', 'year'] as ProductField[] : []),
    'price',
    ...(kind === 'cars' ? ['offerPrice'] as ProductField[] : []),
    'stock',
    'imageUrl',
    'description',
  ];

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-28 text-white md:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-blue-300">Operations / Inventory</p>
            <h1 className="mt-3 text-5xl font-bold">CMS dashboard</h1>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-sm">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[360px_1fr]">
          <form onSubmit={submit} className="space-y-4 border border-white/10 bg-white/5 p-6">
            <div className="flex gap-2">
              <button type="button" onClick={() => setKind('cars')} className={`flex-1 p-2 text-sm ${kind === 'cars' ? 'bg-blue-500' : 'bg-white/10'}`}>Cars</button>
              <button type="button" onClick={() => setKind('accessories')} className={`flex-1 p-2 text-sm ${kind === 'accessories' ? 'bg-blue-500' : 'bg-white/10'}`}>Accessories</button>
            </div>
            {fields.map((field) => (
              <input
                key={field}
                required={field !== 'offerPrice'}
                type={['year', 'price', 'offerPrice', 'stock'].includes(field) ? 'number' : 'text'}
                value={String(form[field])}
                onChange={(event) => setForm((current) => ({
                  ...current,
                  [field]: ['year', 'price', 'offerPrice', 'stock'].includes(field)
                    ? Number(event.target.value)
                    : event.target.value,
                }))}
                placeholder={field}
                className="w-full border border-white/10 bg-white/10 p-3 text-white"
              />
            ))}

            {kind === 'cars' && (
              <fieldset className="space-y-3 border border-white/10 p-3">
                <legend className="font-semibold">Real color images</legend>
                <p className="mt-1 text-xs text-slate-400">Add a separate vehicle image URL for each paint color. Images are never tinted.</p>
                {form.colorVariants.map((variant, index) => (
                  <div key={`${index}-${variant.name}`} className="space-y-2 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-2">
                      <input
                        aria-label="Color swatch"
                        type="color"
                        value={variant.value}
                        onChange={(event) => updateColorVariant(index, { value: event.target.value })}
                        className="h-10 w-12 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <input
                        required
                        aria-label="Color name"
                        value={variant.name}
                        onChange={(event) => updateColorVariant(index, { name: event.target.value })}
                        placeholder="Color name"
                        className="min-w-0 flex-1 border border-white/10 bg-white/10 p-2 text-white"
                      />
                      <button type="button" onClick={() => setForm((current) => ({
                        ...current,
                        colorVariants: current.colorVariants.filter((_, variantIndex) => variantIndex !== index),
                      }))} aria-label={`Remove ${variant.name || 'color'} image`} className="p-2 text-red-300">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      required
                      type="url"
                      aria-label={`${variant.name || 'Color'} image URL`}
                      value={variant.imageUrl}
                      onChange={(event) => updateColorVariant(index, { imageUrl: event.target.value })}
                      placeholder="Image URL for this color"
                      className="w-full border border-white/10 bg-white/10 p-2 text-white"
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-300">
                      Additional price
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={variant.price}
                        onChange={(event) => updateColorVariant(index, { price: Number(event.target.value) || 0 })}
                        className="w-28 border border-white/10 bg-white/10 p-2 text-white"
                      />
                    </label>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setForm((current) => ({
                    ...current,
                    colorVariants: [...current.colorVariants, { name: '', value: '#ffffff', imageUrl: '', price: 0 }],
                  }))}
                  className="inline-flex items-center gap-2 border border-white/20 px-3 py-2 text-sm"
                >
                  <Plus className="h-4 w-4" /> Add color image
                </button>
              </fieldset>
            )}

            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as ProductStatus })} className="w-full border border-white/10 bg-slate-900 p-3">
              <option value="available">Available</option>
              <option value="out_of_stock">Out of stock</option>
              <option value="hidden">Hidden</option>
            </select>
            <label className="flex gap-3 text-sm">
              <input type="checkbox" checked={form.visible} onChange={(event) => setForm({ ...form, visible: event.target.checked })} />
              Visible to customers
            </label>
            <button className="inline-flex w-full items-center justify-center gap-2 bg-blue-500 p-3 font-semibold">
              {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editing ? 'Update product' : 'Add product'}
            </button>
            {message && <p className="text-sm text-emerald-300">{message}</p>}
            {error && <p className="text-sm text-red-300">{error}</p>}
          </form>

          <section className="space-y-3">
            {products.map((product) => (
              <article key={product.id} className="flex items-center gap-4 border border-white/10 bg-white/5 p-4">
                <img src={product.imageUrl} alt="" className="h-20 w-28 object-cover" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{product.name}</h2>
                  <p className="text-sm text-slate-400">${product.price.toLocaleString()} / {product.stock} in stock / {product.visible ? product.status : 'hidden'}</p>
                </div>
                <button onClick={() => { edit(product); setEditing(product.id); }} title="Edit product" className="p-2">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => remove(product.id)} title="Delete product" className="p-2 text-red-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
};

export default AdminPage;
