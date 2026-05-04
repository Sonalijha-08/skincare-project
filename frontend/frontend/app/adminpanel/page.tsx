"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";

const API = "http://localhost:5000/api/admin";

const S: Record<string, React.CSSProperties> = {
  root: { minHeight:"100vh", background:"#0a0d14", color:"#e2e8f0", fontFamily:"'Inter',system-ui,sans-serif", display:"flex" },
  sidebar: { width:240, background:"#0f1420", borderRight:"1px solid #1e2535", display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, height:"100vh", zIndex:50 },
  logo: { padding:"28px 24px 20px", borderBottom:"1px solid #1e2535" },
  logoTxt: { fontSize:22, fontWeight:700, letterSpacing:2, color:"#fff", fontFamily:"Georgia,serif" },
  logoSub: { fontSize:10, color:"#4a5568", letterSpacing:3, textTransform:"uppercase", marginTop:3 },
  nav: { padding:"16px 12px", flex:1 },
  navBtn: { width:"100%", display:"flex", alignItems:"center", gap:12, padding:"11px 14px", borderRadius:10, border:"none", cursor:"pointer", fontSize:13, fontWeight:500, marginBottom:4, transition:"all 0.2s" },
  main: { marginLeft:240, flex:1, padding:"32px 40px", minHeight:"100vh" },
  topbar: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:36 },
  pageTitle: { fontSize:26, fontWeight:700, color:"#f1f5f9" },
  pageSub: { fontSize:13, color:"#64748b", marginTop:4 },
  card: { background:"#141824", border:"1px solid #1e2535", borderRadius:16, padding:"24px 28px" },
  statGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:32 },
  statCard: { background:"linear-gradient(135deg,#141824,#1a2035)", border:"1px solid #1e2535", borderRadius:16, padding:"24px 28px" },
  statVal: { fontSize:38, fontWeight:700, color:"#fff", lineHeight:1 },
  statLbl: { fontSize:11, color:"#64748b", letterSpacing:2, textTransform:"uppercase", marginTop:8 },
  table: { width:"100%", borderCollapse:"collapse" as const },
  th: { fontSize:10, color:"#64748b", letterSpacing:2, textTransform:"uppercase" as const, padding:"10px 16px", textAlign:"left" as const, borderBottom:"1px solid #1e2535" },
  td: { padding:"14px 16px", fontSize:13, borderBottom:"1px solid #111827", color:"#cbd5e1" },
  badge: { display:"inline-block", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600 },
  btn: { padding:"8px 18px", borderRadius:8, border:"none", cursor:"pointer", fontSize:12, fontWeight:600, transition:"all 0.2s" },
  input: { width:"100%", background:"#0f1420", border:"1px solid #1e2535", borderRadius:10, padding:"11px 14px", color:"#e2e8f0", fontSize:13, outline:"none", boxSizing:"border-box" as const },
  label: { fontSize:11, color:"#64748b", letterSpacing:1, textTransform:"uppercase" as const, display:"block", marginBottom:6, fontWeight:600 },
  formGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 },
  tag: { display:"inline-block", padding:"2px 10px", borderRadius:20, fontSize:10, fontWeight:700, letterSpacing:1 },
};

type Tab = "overview"|"users"|"products"|"orders"|"logs";

export default function AdminPanel() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string|null>(null);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ name:"", price:0, image:"", category:"", stock:0, sub:"", tag:"New", description:"", color:"#c97b7b", howToUse:"", size:"30ml" });

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const authFetch = useCallback((url: string, opts: RequestInit = {}) =>
    fetch(url, { ...opts, headers: { "Content-Type":"application/json", Authorization:`Bearer ${token}`, ...(opts.headers || {}) } })
  , [token]);

  const fetchStats = useCallback(async () => { try { const r = await authFetch(`${API}/stats`); setStats(await r.json()); } catch {} }, [authFetch]);
  const fetchUsers = useCallback(async () => { try { const r = await authFetch(`${API}/users`); const d = await r.json(); if(Array.isArray(d)) setUsers(d); } catch {} }, [authFetch]);
  const fetchProducts = useCallback(async () => { try { const r = await authFetch(`${API}/products`); const d = await r.json(); if(Array.isArray(d)) setProducts(d); } catch {} }, [authFetch]);
  const fetchLogs = useCallback(async () => { try { const r = await authFetch(`${API}/logs`); const d = await r.json(); if(Array.isArray(d)) setLogs(d); } catch {} }, [authFetch]);
  const fetchOrders = useCallback(async () => { try { const r = await authFetch(`${API}/orders`); const d = await r.json(); if(Array.isArray(d)) setOrders(d); } catch {} }, [authFetch]);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") { router.push("/admin/login"); return; }
      fetchStats(); fetchUsers(); fetchProducts(); fetchLogs(); fetchOrders();
    }
  }, [user, authLoading, router, fetchStats, fetchUsers, fetchProducts, fetchLogs, fetchOrders]);

  const deleteUser = async (id: string) => {
    if (!confirm("Delete this user?")) return;
    const r = await authFetch(`${API}/user/${id}`, { method:"DELETE" });
    if (r.ok) { showToast("User deleted"); fetchUsers(); fetchStats(); } else { showToast("Cannot delete admin accounts"); }
  };

  const changeRole = async (id: string, role: string) => {
    const r = await authFetch(`${API}/user/${id}`, { method:"PATCH", body: JSON.stringify({ role }) });
    if (r.ok) { showToast("Role updated"); fetchUsers(); } else { showToast("Failed"); }
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `${API}/product/${editingId}` : `${API}/add-product`;
    const method = editingId ? "PATCH" : "POST";
    const r = await authFetch(url, { method, body: JSON.stringify(form) });
    if (r.ok) {
      showToast(editingId ? "Product updated ✅" : "Product added ✅");
      setShowForm(false);
      setEditingId(null);
      setForm({ name:"", price:0, image:"", category:"", stock:0, sub:"", tag:"New", description:"", color:"#c97b7b", howToUse:"", size:"30ml" });
      fetchProducts(); fetchStats();
    } else {
      showToast("Failed to save product");
    }
  };

  const startEdit = (p: any) => {
    setEditingId(p._id);
    setForm({ name:p.name, price:p.price, image:p.image, category:p.category, stock:p.stock, sub:p.sub, tag:p.tag, description:p.description, color:p.color, howToUse:p.howToUse, size:p.size });
    setShowForm(true);
    window.scrollTo({ top:0, behavior:"smooth" });
  };

  const updateOrderStatus = async (id: string, status: string) => {
    const r = await authFetch(`${API}/order/${id}`, { method:"PATCH", body: JSON.stringify({ status }) });
    if (r.ok) { showToast("Status updated"); fetchOrders(); }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const r = await authFetch(`${API}/product/${id}`, { method:"DELETE" });
    if (r.ok) { showToast("Product deleted"); fetchProducts(); fetchStats(); }
  };

  if (authLoading) return <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#0a0d14", color:"#64748b", fontSize:14 }}>Verifying access...</div>;
  if (!user || user.role !== "admin") return null;

  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id:"overview", icon:"⬡", label:"Overview" },
    { id:"users",    icon:"◎", label:"Users" },
    { id:"products", icon:"◈", label:"Products" },
    { id:"orders",   icon:"📦", label:"Orders" },
    { id:"logs",     icon:"◉", label:"Activity Logs" },
  ];

  return (
    <div style={S.root}>
      {/* Toast */}
      {toast && <div style={{ position:"fixed", top:24, right:24, background:"#22c55e", color:"#fff", padding:"12px 22px", borderRadius:10, fontWeight:600, fontSize:13, zIndex:999, boxShadow:"0 8px 30px rgba(0,0,0,.4)" }}>{toast}</div>}

      {/* Sidebar */}
      <aside style={S.sidebar}>
        <div style={S.logo}>
          <div style={S.logoTxt}>Aalvora</div>
          <div style={S.logoSub}>Admin Console</div>
        </div>
        <nav style={S.nav}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ ...S.navBtn, background: tab===t.id ? "rgba(201,123,123,.15)" : "transparent", color: tab===t.id ? "#e8a4a0" : "#64748b" }}>
              <span style={{ fontSize:16 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
        <div style={{ padding:"20px 24px", borderTop:"1px solid #1e2535" }}>
          <div style={{ fontSize:12, color:"#64748b", marginBottom:4 }}>Signed in as</div>
          <div style={{ fontSize:13, color:"#e2e8f0", fontWeight:600 }}>{user.firstName} {user.lastName}</div>
          <div style={{ fontSize:11, color:"#e8a4a0", marginTop:2 }}>Administrator</div>
          <button onClick={() => router.push("/")} style={{ marginTop:14, ...S.btn, background:"#1e2535", color:"#94a3b8", width:"100%", textAlign:"center" }}>← View Store</button>
        </div>
      </aside>

      {/* Main */}
      <main style={S.main}>

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div>
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Dashboard Overview</div>
                <div style={S.pageSub}>Welcome back, {user.firstName}. Here's what's happening.</div>
              </div>
            </div>
            <div style={{ ...S.statGrid, gridTemplateColumns:"repeat(4,1fr)" }}>
              {[
                { label:"Total Users", value: stats?.totalUsers ?? "–", color:"#818cf8", icon:"◎" },
                { label:"Total Products", value: stats?.totalProducts ?? "–", color:"#e8a4a0", icon:"◈" },
                { label:"Total Orders", value: stats?.totalOrders ?? "–", color:"#fbbf24", icon:"📦" },
                { label:"Login Events", value: logs.length, color:"#34d399", icon:"◉" },
              ].map(s => (
                <div key={s.label} style={S.statCard}>
                  <div style={{ fontSize:28, marginBottom:10, color:s.color }}>{s.icon}</div>
                  <div style={{ ...S.statVal, color:s.color }}>{s.value}</div>
                  <div style={S.statLbl}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ ...S.card, marginBottom:28 }}>
              <div style={{ fontSize:14, fontWeight:700, color:"#f1f5f9", marginBottom:18 }}>Recent Sign-ups</div>
              {stats?.recentUsers?.length ? (
                <table style={S.table}>
                  <thead><tr><th style={S.th}>Name</th><th style={S.th}>Email</th><th style={S.th}>Joined</th></tr></thead>
                  <tbody>
                    {stats.recentUsers.map((u: any) => (
                      <tr key={u._id}>
                        <td style={S.td}>{u.firstName} {u.lastName}</td>
                        <td style={S.td}>{u.email}</td>
                        <td style={S.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <div style={{ color:"#4a5568", fontSize:13 }}>No users yet.</div>}
            </div>
            <div style={S.card}>
              <div style={{ fontSize:14, fontWeight:700, color:"#f1f5f9", marginBottom:18 }}>Recent Activity</div>
              {stats?.recentLogs?.length ? stats.recentLogs.map((l: any, i: number) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:14, padding:"10px 0", borderBottom:"1px solid #111827" }}>
                  <span style={{ ...S.badge, background: l.status==="success" ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.15)", color: l.status==="success" ? "#34d399" : "#f87171" }}>{l.status}</span>
                  <span style={{ fontSize:13, color:"#cbd5e1" }}>{l.user?.email}</span>
                  <span style={{ fontSize:11, color:"#4a5568", marginLeft:"auto" }}>{new Date(l.timestamp).toLocaleString()}</span>
                </div>
              )) : <div style={{ color:"#4a5568", fontSize:13 }}>No recent activity.</div>}
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {tab === "users" && (
          <div>
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>User Management</div>
                <div style={S.pageSub}>{users.length} registered users</div>
              </div>
            </div>
            <div style={S.card}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Name</th>
                    <th style={S.th}>Email</th>
                    <th style={S.th}>Role</th>
                    <th style={S.th}>Joined</th>
                    <th style={S.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 && (
                    <tr><td colSpan={5} style={{ ...S.td, textAlign:"center", color:"#4a5568", padding:40 }}>No users found.</td></tr>
                  )}
                  {users.map(u => (
                    <tr key={u._id} style={{ transition:"background 0.2s" }}>
                      <td style={S.td}>
                        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                          <div style={{ width:34, height:34, borderRadius:"50%", background: u.role==="admin" ? "linear-gradient(135deg,#e8a4a0,#c97b7b)" : "linear-gradient(135deg,#818cf8,#6366f1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#fff" }}>
                            {u.firstName?.[0]}{u.lastName?.[0]}
                          </div>
                          <span>{u.firstName} {u.lastName}</span>
                        </div>
                      </td>
                      <td style={{ ...S.td, color:"#94a3b8" }}>{u.email}</td>
                      <td style={S.td}>
                        <span style={{ ...S.badge, background: u.role==="admin" ? "rgba(232,164,160,.18)" : "rgba(129,140,248,.18)", color: u.role==="admin" ? "#e8a4a0" : "#818cf8" }}>{u.role}</span>
                      </td>
                      <td style={{ ...S.td, color:"#4a5568" }}>{new Date(u.createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</td>
                      <td style={S.td}>
                        <div style={{ display:"flex", gap:8 }}>
                          {u.role !== "admin" ? (
                            <button onClick={() => changeRole(u._id, "admin")} style={{ ...S.btn, background:"rgba(129,140,248,.15)", color:"#818cf8" }}>Make Admin</button>
                          ) : (
                            <button onClick={() => changeRole(u._id, "user")} style={{ ...S.btn, background:"rgba(100,116,139,.15)", color:"#64748b" }}>Demote</button>
                          )}
                          <button onClick={() => deleteUser(u._id)} style={{ ...S.btn, background:"rgba(248,113,113,.12)", color:"#f87171" }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {tab === "products" && (
          <div>
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Product Management</div>
                <div style={S.pageSub}>{products.length} products in database</div>
              </div>
              <button onClick={() => { setShowForm(!showForm); if(showForm) setEditingId(null); }} style={{ ...S.btn, background: showForm ? "#1e2535" : "#e8a4a0", color: showForm ? "#94a3b8" : "#0d1b2e", padding:"12px 24px", fontSize:13 }}>
                {showForm ? "✕ Cancel" : "+ Add New Product"}
              </button>
            </div>

            {showForm && (
              <div style={{ ...S.card, marginBottom:28 }}>
                <div style={{ fontSize:15, fontWeight:700, color:"#f1f5f9", marginBottom:22 }}>{editingId ? "Edit Product" : "New Product Details"}</div>
                <form onSubmit={addProduct}>
                  <div style={S.formGrid}>
                    {[
                      { label:"Product Name", key:"name", placeholder:"Vitamin C Serum", required:true },
                      { label:"Image URL", key:"image", placeholder:"https://...", required:true },
                      { label:"Category", key:"category", placeholder:"Serums", required:true },
                      { label:"Subtitle", key:"sub", placeholder:"Brightening Formula" },
                      { label:"Badge Tag", key:"tag", placeholder:"New" },
                      { label:"Size", key:"size", placeholder:"30ml" },
                      { label:"How To Use", key:"howToUse", placeholder:"Apply 3–4 drops..." },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={S.label}>{f.label}</label>
                        <input style={S.input} placeholder={f.placeholder} required={f.required} value={(form as any)[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} />
                      </div>
                    ))}
                    <div>
                      <label style={S.label}>Price (₹)</label>
                      <input style={S.input} type="number" min={0} value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} required />
                    </div>
                    <div>
                      <label style={S.label}>Stock</label>
                      <input style={S.input} type="number" min={0} value={form.stock} onChange={e => setForm({...form, stock: Number(e.target.value)})} required />
                    </div>
                    <div>
                      <label style={S.label}>Theme Color</label>
                      <input type="color" value={form.color} onChange={e => setForm({...form, color: e.target.value})} style={{ ...S.input, height:44, padding:4, cursor:"pointer" }} />
                    </div>
                    <div style={{ gridColumn:"1 / -1" }}>
                      <label style={S.label}>Description</label>
                      <textarea style={{ ...S.input, height:90, resize:"vertical" as const }} placeholder="Full product description..." value={form.description} onChange={(e:any) => setForm({...form, description: e.target.value})} />
                    </div>
                  </div>
                  <button type="submit" style={{ marginTop:22, ...S.btn, background:"#e8a4a0", color:"#0d1b2e", padding:"14px 36px", fontSize:14, fontWeight:700, borderRadius:10 }}>
                    {editingId ? "Update Product" : "🚀 Launch Product"}
                  </button>
                </form>
              </div>
            )}

            {products.length === 0 && !showForm && (
              <div style={{ ...S.card, textAlign:"center", padding:"80px 0", color:"#4a5568" }}>
                <div style={{ fontSize:40, marginBottom:16 }}>◈</div>
                <div style={{ fontSize:16, color:"#64748b" }}>No products in the database yet.</div>
                <div style={{ fontSize:13, marginTop:6 }}>Click "Add New Product" to get started.</div>
              </div>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:20 }}>
              {products.map((p: any) => (
                <div key={p._id} style={{ background:"#141824", border:"1px solid #1e2535", borderRadius:16, overflow:"hidden" }}>
                  <div style={{ aspectRatio:"4/5", overflow:"hidden", position:"relative", background:"#0f1420" }}>
                    <img src={p.image} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                    <div style={{ position:"absolute", top:10, left:10, ...S.tag, background:"rgba(0,0,0,.6)", color:"#e8a4a0", backdropFilter:"blur(6px)", letterSpacing:1 }}>{p.category}</div>
                  </div>
                  <div style={{ padding:"16px 18px" }}>
                    <div style={{ fontSize:15, fontWeight:600, color:"#f1f5f9", marginBottom:4 }}>{p.name}</div>
                    <div style={{ fontSize:12, color:"#64748b", marginBottom:10 }}>{p.sub}</div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                      <span style={{ fontSize:20, fontWeight:700, color: p.color || "#e8a4a0" }}>₹{p.price}</span>
                      <span style={{ fontSize:11, color: p.stock > 0 ? "#34d399" : "#f87171", fontWeight:600 }}>{p.stock > 0 ? `${p.stock} IN STOCK` : "OUT OF STOCK"}</span>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <button onClick={() => startEdit(p)} style={{ ...S.btn, flex:1, background:"rgba(129,140,248,.1)", color:"#818cf8" }}>Edit</button>
                      <button onClick={() => deleteProduct(p._id)} style={{ ...S.btn, flex:1, background:"rgba(248,113,113,.1)", color:"#f87171" }}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === "orders" && (
          <div>
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Order Management</div>
                <div style={S.pageSub}>{orders.length} orders total</div>
              </div>
            </div>
            <div style={S.card}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Order ID</th>
                    <th style={S.th}>Customer</th>
                    <th style={S.th}>Total</th>
                    <th style={S.th}>Status</th>
                    <th style={S.th}>Date</th>
                    <th style={S.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr><td colSpan={6} style={{ ...S.td, textAlign:"center", padding:40 }}>No orders found.</td></tr>
                  )}
                  {orders.map(o => (
                    <tr key={o._id}>
                      <td style={{ ...S.td, color:"#e8a4a0", fontWeight:700 }}>#{o.orderId}</td>
                      <td style={S.td}>
                        <div style={{ fontSize:13 }}>{o.address?.firstName} {o.address?.lastName}</div>
                        <div style={{ fontSize:11, color:"#64748b" }}>{o.address?.email}</div>
                      </td>
                      <td style={{ ...S.td, fontWeight:600 }}>₹{o.total}</td>
                      <td style={S.td}>
                        <span style={{ ...S.badge, background:"rgba(13,27,46,0.3)", color:o.status==="Delivered"?"#34d399":"#e8c06a", border:"1px solid rgba(255,255,255,0.05)" }}>{o.status || "Pending"}</span>
                      </td>
                      <td style={{ ...S.td, color:"#64748b" }}>{new Date(o.placedAt).toLocaleDateString()}</td>
                      <td style={S.td}>
                        <select
                          value={o.status || "Pending"}
                          onChange={(e) => updateOrderStatus(o.orderId, e.target.value)}
                          style={{ background:"#0f1420", color:"#e2e8f0", border:"1px solid #1e2535", borderRadius:6, padding:"4px 8px", fontSize:12 }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── LOGS ── */}
        {tab === "logs" && (
          <div>
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Activity Logs</div>
                <div style={S.pageSub}>Login events and security activity</div>
              </div>
            </div>
            <div style={S.card}>
              {logs.length === 0 && <div style={{ color:"#4a5568", fontSize:13, textAlign:"center", padding:40 }}>No logs yet.</div>}
              {logs.map((l: any, i: number) => (
                <div key={i} style={{ display:"grid", gridTemplateColumns:"90px 1fr 1fr 160px", alignItems:"center", gap:16, padding:"14px 8px", borderBottom:"1px solid #111827" }}>
                  <span style={{ ...S.badge, background: l.status==="success" ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.15)", color: l.status==="success" ? "#34d399" : "#f87171", textAlign:"center" }}>{l.status}</span>
                  <span style={{ fontSize:13, color:"#cbd5e1" }}>{l.user?.email || "Unknown"}</span>
                  <span style={{ fontSize:12, color:"#4a5568" }}>{l.user?.firstName ? `${l.user.firstName} ${l.user.lastName}` : "–"}</span>
                  <span style={{ fontSize:11, color:"#374151", textAlign:"right" }}>{new Date(l.timestamp).toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}