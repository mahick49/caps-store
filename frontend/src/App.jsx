import { useEffect, useMemo, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const makeArt = (bg, accent, label, kind = 'cap') => {
  const shape =
    kind === 'beanie'
      ? `<path d="M122 154 C122 86, 158 58, 200 58 C242 58, 278 86, 278 154 Z" fill="${accent}"/>
         <rect x="114" y="136" width="172" height="36" rx="12" fill="#f8fafc" opacity="0.92"/>
         <circle cx="200" cy="46" r="17" fill="#f8fafc"/>`
      : kind === 'bucket'
      ? `<path d="M132 145 L146 74 Q200 60 254 74 L268 145 Z" fill="${accent}"/>
         <path d="M84 152 Q200 132 316 152 Q280 182 200 176 Q120 182 84 152 Z" fill="#f8fafc" opacity="0.9"/>`
      : `<path d="M112 152 C112 96, 152 66, 200 66 C248 66, 288 96, 288 152 Z" fill="${accent}"/>
         <path d="M88 152 Q200 132 332 164 Q295 184 200 174 Q120 166 88 152 Z" fill="#f8fafc" opacity="0.92"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
    </defs>
    <rect width="400" height="250" rx="18" fill="url(#bg)"/>
    <circle cx="330" cy="46" r="76" fill="${accent}" opacity="0.16"/>
    ${shape}
    <text x="200" y="218" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="1">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const CATALOG_MEDIA = {
  'gorra plana': { label: 'SNAPBACK', img: makeArt('#292723', '#d6c2a1', 'SNAPBACK', 'cap') },
  'snapback': { label: 'SNAPBACK', img: makeArt('#292723', '#d6c2a1', 'SNAPBACK', 'cap') },
  'gorra clasica': { label: 'CACHUCHA CLASICA', img: makeArt('#3f3a36', '#f59e0b', 'CACHUCHA CLASICA', 'cap') },
  'cachucha clasica': { label: 'CACHUCHA CLASICA', img: makeArt('#3f3a36', '#f59e0b', 'CACHUCHA CLASICA', 'cap') },
  'dad hat': { label: 'DAD HAT', img: makeArt('#164e63', '#67e8f9', 'DAD HAT', 'cap') },
  'deportiva': { label: 'DEPORTIVA', img: makeArt('#14532d', '#4ade80', 'DEPORTIVA', 'cap') },
  'camionera': { label: 'CAMIONERA', img: makeArt('#172554', '#60a5fa', 'CAMIONERA', 'cap') },
  'trucker': { label: 'CAMIONERA', img: makeArt('#172554', '#60a5fa', 'CAMIONERA', 'cap') },
  'gorro tejido': { label: 'GORRO TEJIDO', img: makeArt('#1f2937', '#34d399', 'GORRO TEJIDO', 'beanie') },
  'sombrero pescador': { label: 'PESCADOR', img: makeArt('#2e1065', '#c084fc', 'PESCADOR', 'bucket') },
  'bucket hat': { label: 'BUCKET HAT', img: makeArt('#2e1065', '#c084fc', 'BUCKET HAT', 'bucket') },
  'gorra cerrada': { label: 'CERRADA', img: makeArt('#4c0519', '#fb7185', 'CERRADA', 'cap') },
};

const getCatMedia = (name = '') => {
  const key = name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (key.includes('pescador') || key.includes('bucket')) return CATALOG_MEDIA['bucket hat'];
  if (key.includes('camionera') || key.includes('trucker')) return CATALOG_MEDIA['trucker'];
  if (key.includes('deportiva') || key.includes('sport')) return CATALOG_MEDIA['deportiva'];
  if (key.includes('dad hat') || key.includes('dad')) return CATALOG_MEDIA['dad hat'];
  if (key.includes('cachucha') || key.includes('clasica')) return CATALOG_MEDIA['cachucha clasica'];
  if (key.includes('tejido') || key.includes('gorro')) return CATALOG_MEDIA['gorro tejido'];
  if (key.includes('cerrada') || key.includes('fitted')) return CATALOG_MEDIA['gorra cerrada'];
  if (key.includes('snapback')) return CATALOG_MEDIA['snapback'];
  return CATALOG_MEDIA['gorra plana'];
};
const getCapImage = (cap) => {
  if (cap?.image_url && cap.image_url.trim()) return cap.image_url.trim();
  return getCatMedia(`${cap?.category_name || ''} ${cap?.name || ''}`).img;
};

const formatCOP = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const emptyForm = {
  id: null,
  category_id: 1,
  name: '',
  brand: '',
  price: '',
  stock: 1,
  color: '',
  description: '',
  image_url: CATALOG_MEDIA['gorra plana'].img,
};

export default function App() {
  const [view, setView] = useState('dashboard');
  const [caps, setCaps] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterCat, setFilterCat] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);


  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const loadData = async (cat = filterCat) => {
    setLoading(true);
    try {
      const [catRes, capsRes] = await Promise.all([
        fetch(`${API}/categories`),
        fetch(`${API}/caps${cat ? `?categoryId=${cat}` : ''}`),
      ]);
      if (!catRes.ok || !capsRes.ok) throw new Error('HTTP');
      setCategories(await catRes.json());
      setCaps(await capsRes.json());
      setError('');
    } catch {
      setError('No conecta con http://localhost:4000. Verifica que el backend estÃ© encendido.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterCat]);

  const filteredCaps = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return caps;
    return caps.filter((c) =>
      `${c.name} ${c.brand} ${c.color} ${c.category_name || ''}`.toLowerCase().includes(q)
    );
  }, [caps, search]);

  const totalStock = useMemo(() => caps.reduce((acc, c) => acc + Number(c.stock || 0), 0), [caps]);
  const totalValue = useMemo(
    () => caps.reduce((acc, c) => acc + Number(c.price || 0) * Number(c.stock || 0), 0),
    [caps]
  );

  const countByCat = useMemo(() => {
    const map = {};
    for (const c of caps) {
      map[c.category_id] = (map[c.category_id] || 0) + 1;
    }
    return map;
  }, [caps]);

  const submitForm = async (e) => {
    e.preventDefault();
    setError('');
    const method = form.id ? 'PUT' : 'POST';
    const url = form.id ? `${API}/caps/${form.id}` : `${API}/caps`;
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category_id: Number(form.category_id),
        name: form.name,
        brand: form.brand,
        price: Number(form.price),
        stock: Number(form.stock),
        color: form.color,
        description: form.description,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Error al guardar la referencia');
    notify(form.id ? 'Referencia actualizada en SQLite' : 'Nueva referencia agregada al catÃ¡logo');
    setForm(emptyForm);
    await loadData();
    setView('catalog');
  };

  const deleteCap = async (id) => {
    await fetch(`${API}/caps/${id}`, { method: 'DELETE' });
    notify('Referencia eliminada');
    await loadData();
    if (selected?.id === id) setView('catalog');
  };

  const buyOne = async (cap) => {
    if (cap.stock <= 0) return;
    const res = await fetch(`${API}/caps/${cap.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category_id: cap.category_id,
        name: cap.name,
        brand: cap.brand,
        price: cap.price,
        stock: cap.stock - 1,
        color: cap.color,
        description: cap.description,
      }),
    });
    if (!res.ok) return setError('No se pudo descontar el stock');
    const updated = await res.json();
    setSelected({ ...cap, ...updated });
    notify('Compra simulada (-1 unidad en COP)');
    await loadData();
  };

  const addToCart = (cap) => {
    if (cap.stock <= 0) {
      notify('Producto agotado');
      return;
    }

    setCart((previous) => {
      const existing = previous.find((item) => item.id === cap.id);

      if (existing) {
        if (existing.quantity >= cap.stock) {
          notify('No hay más unidades disponibles');
          return previous;
        }

        return previous.map((item) =>
          item.id === cap.id
            ? { ...item, quantity: item.quantity + 1, stock: cap.stock }
            : item
        );
      }

      return [...previous, { ...cap, quantity: 1 }];
    });

    notify('Producto agregado al carrito');
  };

  const changeCartQuantity = (id, quantity) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.min(item.stock, quantity) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((previous) => previous.filter((item) => item.id !== id));
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const navBtn = (active) => ({
    padding: '10px 16px',
    borderRadius: 10,
    border: active ? '1px solid #d6c2a1' : '1px solid #49443b',
    background: active ? '#806b4c' : '#292723',
    color: '#f8fafc',
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <div style={{ minHeight: '100vh', background: '#10100f', color: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <header style={{ borderBottom: '1px solid #292723', background: '#1b1a18', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 24, letterSpacing: 0.4 }}>CAPS STORE</h1>
          <nav style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button style={navBtn(view === 'dashboard')} onClick={() => setView('dashboard')}>Inicio</button>
            <button style={navBtn(view === 'catalog')} onClick={() => setView('catalog')}>Catálogo</button>
            <button style={navBtn(view === 'cart')} onClick={() => setView('cart')}>
              🛒 Carrito ({cartCount})
            </button>
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 20px 64px' }}>
        {toast && (
          <div style={{ marginBottom: 16, padding: '12px 16px', borderRadius: 12, background: '#064e3b', border: '1px solid #10b981', color: '#a7f3d0', fontWeight: 600 }}>
            {toast}
          </div>
        )}
        {error && (
          <div style={{ marginBottom: 16, padding: '12px 16px', borderRadius: 12, background: '#450a0a', border: '1px solid #ef4444', color: '#fecaca', fontWeight: 600 }}>
            {error}
          </div>
        )}

        {view === 'dashboard' && (
          <>
            <section style={{ borderRadius: 22, padding: 30, marginBottom: 28, background: 'linear-gradient(125deg, #111827 0%, #1b1a18 55%, #5b4932 190%)', border: '1px solid #49443b', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 24 }}>
              <div style={{ maxWidth: 590 }}>
                <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 999, background: 'rgba(214,194,161,0.14)', color: '#e8d9bd', fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
                  VITRINA URBANA · COP
                </span>
                <h2 style={{ margin: '0 0 10px', fontSize: 32, lineHeight: 1.15 }}>Gorras, camioneras, pescadores y gorros tejidos</h2>
                <p style={{ margin: '0 0 20px', color: '#ded8cc', lineHeight: 1.6 }}>
                  Explora los catÃ¡logos visuales con precios en pesos colombianos, filtra por silueta y gestiona el inventario con persistencia en SQLite.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button style={navBtn(true)} onClick={() => { setFilterCat(''); setView('catalog'); }}>Ver todo el catÃ¡logo</button>
                  <button style={navBtn(false)} onClick={() => { setForm(emptyForm); setView('form'); }}>+ Agregar referencia</button>
                </div>
              </div>
              <img src={CATALOG_MEDIA['gorra plana'].img} alt="Vitrina CAPS STORE" style={{ width: 320, borderRadius: 18, border: '1px solid #625747' }} />
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'Referencias', value: caps.length },
                { label: 'Unidades en stock', value: totalStock },
                { label: 'CatÃ¡logos', value: categories.length },
              ].map((stat) => (
                <div key={stat.label} style={{ background: '#1b1a18', border: '1px solid #292723', borderRadius: 16, padding: 20 }}>
                  <div style={{ color: '#b8b0a2', fontSize: 13 }}>{stat.label}</div>
                  <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6, color: '#f8fafc' }}>{stat.value}</div>
                </div>
              ))}
            </section>

            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 21 }}>Explorar por catÃ¡logo</h3>
                <button
                  style={{ background: 'none', border: 'none', color: '#d6c2a1', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => { setFilterCat(''); setView('catalog'); }}
                >
                  Ver todos â†’
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
                {categories.map((cat) => {
                  const media = getCatMedia(cat.name);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => { setFilterCat(String(cat.id)); setView('catalog'); }}
                      style={{
                        textAlign: 'left',
                        padding: 0,
                        borderRadius: 18,
                        border: '1px solid #292723',
                        background: '#1b1a18',
                        color: '#f8fafc',
                        overflow: 'hidden',
                        cursor: 'pointer',
                      }}
                    >
                      <img src={media.img} alt={cat.name} style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }} />
                      <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: 16 }}>{cat.name}</span>
                        <span style={{ fontSize: 12, color: '#b8b0a2' }}>{countByCat[cat.id] || 0} ref.</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {view === 'catalog' && (
          <section>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <button style={navBtn(filterCat === '')} onClick={() => setFilterCat('')}>Todos</button>
              {categories.map((c) => (
                <button key={c.id} style={navBtn(String(filterCat) === String(c.id))} onClick={() => setFilterCat(String(c.id))}>
                  {c.name}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 22, alignItems: 'center' }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre, marca o color..."
                style={{ flex: '1 1 260px', padding: '11px 14px', borderRadius: 10, border: '1px solid #49443b', background: '#1b1a18', color: '#f8fafc' }}
              />
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                style={{ padding: '11px 14px', borderRadius: 10, border: '1px solid #49443b', background: '#1b1a18', color: '#f8fafc' }}
              >
                <option value="">Todos los catÃ¡logos</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {loading ? (
              <p style={{ color: '#b8b0a2' }}>Cargando catÃ¡logos...</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))', gap: 20 }}>
                {filteredCaps.map((cap) => (
                  <article key={cap.id} style={{ background: '#1b1a18', border: '1px solid #292723', borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <img src={getCapImage(cap)} alt={cap.name} style={{ width: '100%', height: 190, objectFit: 'cover', cursor: 'pointer' }} onClick={() => { setSelected(cap); setView('detail'); }} />
                    <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#d6c2a1', fontWeight: 700 }}>
                        <span>{cap.category_name || 'CatÃ¡logo'} Â· {cap.brand}</span>
                        <span style={{ color: cap.stock > 0 ? '#34d399' : '#f87171' }}>
                          {cap.stock > 0 ? `${cap.stock} disp.` : 'Agotada'}
                        </span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: 18 }}>{cap.name}</h3>
                      <p style={{ margin: 0, color: '#b8b0a2', fontSize: 13.5, flex: 1 }}>{cap.description || `Color ${cap.color}`}</p>
                      <div style={{ fontSize: 22, fontWeight: 800, color: '#f8fafc', marginTop: 4 }}>{formatCOP(cap.price)}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                        <button style={navBtn(true)} onClick={() => { setSelected(cap); setView('detail'); }}>Ver detalle</button>
                        <button
                          style={navBtn(false)}
                          disabled={cap.stock <= 0}
                          onClick={() => addToCart(cap)}
                        >
                          + Agregar al carrito
                        </button>
                        <button style={navBtn(false)} onClick={() => { setForm({ ...cap, image_url: getCapImage(cap) }); setView('form'); }}>Editar</button>
                        <button style={{ ...navBtn(false), borderColor: '#7f1d1d', color: '#fca5a5' }} onClick={() => deleteCap(cap.id)}>Borrar</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

{view === 'cart' && (
          <section style={{ background: '#1b1a18', border: '1px solid #292723', borderRadius: 18, padding: 24 }}>
            <h2>Mi carrito de compras</h2>

            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 30 }}>
                <h3>Tu carrito está vacío</h3>
                <button style={navBtn(true)} onClick={() => setView('catalog')}>
                  Ir al catálogo
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gap: 14 }}>
                  {cart.map((item) => (
                    <article key={item.id} style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: 16, padding: 14, border: '1px solid #49443b', borderRadius: 14 }}>
                      <img src={getCapImage(item)} alt={item.name} style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 10 }} />
                      <div>
                        <h3>{item.name}</h3>
                        <p>{formatCOP(item.price)}</p>
                        <button style={navBtn(false)} onClick={() => changeCartQuantity(item.id, item.quantity - 1)}>−</button>
                        <strong style={{ margin: '0 12px' }}>{item.quantity}</strong>
                        <button style={navBtn(false)} disabled={item.quantity >= item.stock} onClick={() => changeCartQuantity(item.id, item.quantity + 1)}>+</button>
                        <button style={navBtn(false)} onClick={() => removeFromCart(item.id)}>Eliminar</button>
                        <p>Subtotal: {formatCOP(Number(item.price) * item.quantity)}</p>
                      </div>
                    </article>
                  ))}
                </div>

                <h2>Total: {formatCOP(cartTotal)}</h2>
                <p>Unidades: {cartCount}</p>
                <button style={navBtn(false)} onClick={() => setView('catalog')}>Seguir comprando</button>
                <button style={navBtn(false)} onClick={() => setCart([])}>Vaciar carrito</button>
              </>
            )}
          </section>
        )}

        {view === 'form' && (
          <section style={{ maxWidth: 560, background: '#1b1a18', border: '1px solid #292723', borderRadius: 18, padding: 24 }}>
            <button style={{ ...navBtn(false), marginBottom: 14 }} onClick={() => setView('catalog')}>â† Volver al catÃ¡logo</button>
            <h2 style={{ margin: '0 0 16px' }}>{form.id ? 'Editar Referencia' : 'Registrar Nueva Referencia'}</h2>
            <form onSubmit={submitForm} style={{ display: 'grid', gap: 12 }}>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input required placeholder="Nombre (ej. Gorra Tejido Acanalado)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }} />
              <input required placeholder="Marca (ej. New Era, Carhartt)" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }} />
              <input required type="number" min="0" placeholder="Precio en COP (ej. 145000)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }} />
              <input required type="number" min="0" placeholder="Stock inicial" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }} />
              <input required placeholder="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }} />
              <select
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }}
              >
                {Object.values(CATALOG_MEDIA).map((m) => (
                  <option key={m.label} value={m.img}>Estilo visual: {m.label}</option>
                ))}
              </select>
              <textarea rows={3} placeholder="DescripciÃ³n" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ padding: 10, borderRadius: 10, background: '#292723', color: '#f8fafc', border: '1px solid #49443b' }} />
              <button type="submit" style={navBtn(true)}>{form.id ? 'Guardar cambios' : 'Crear referencia'}</button>
            </form>
          </section>
        )}

        {view === 'detail' && selected && (
          <section style={{ background: '#1b1a18', border: '1px solid #292723', borderRadius: 20, padding: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, alignItems: 'center' }}>
            <img src={getCapImage(selected)} alt={selected.name} style={{ width: '100%', borderRadius: 16 }} />
            <div>
              <button style={{ ...navBtn(false), marginBottom: 14 }} onClick={() => setView('catalog')}>â† Volver al catÃ¡logo</button>
              <div style={{ color: '#d6c2a1', fontWeight: 700, fontSize: 13 }}>{selected.category_name || 'CatÃ¡logo'} Â· {selected.brand} Â· Color {selected.color}</div>
              <h2 style={{ margin: '6px 0 10px', fontSize: 28 }}>{selected.name}</h2>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#34d399', marginBottom: 12 }}>{formatCOP(selected.price)}</div>
              <p style={{ color: '#ded8cc', lineHeight: 1.6 }}>{selected.description}</p>
              <p style={{ color: '#b8b0a2' }}>Stock disponible: <strong>{selected.stock}</strong> unidades</p>
              <button style={navBtn(true)} disabled={selected.stock <= 0} onClick={() => buyOne(selected)}>
                {selected.stock > 0 ? 'Simular compra (-1 stock)' : 'Sin stock'}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}








