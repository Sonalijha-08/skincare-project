"use client";
import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";

/* ============================================================
   AALVORA — CART → CHECKOUT → PAYMENT → ORDER TRACKING
   3 screens in one file, animated transitions between them
   Screen 1: Cart review  (fetches from API)
   Screen 2: Checkout     (address + payment method)
   Screen 3: Order placed (live tracking timeline)
============================================================ */

const API = "http://localhost:5000/api";

type Screen = "cart" | "checkout" | "tracking";

interface CartItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  img?: string;
}

interface Address {
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pin: string;
}

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  address: Address;
  payment: string;
  placedAt: Date;
}

const PRODUCT_IMGS: Record<string, string> = {
  "Vitamin C Serum": "https://i.pinimg.com/736x/0b/a4/8f/0ba48fc8cbaca3cff6b7d3bf468b106f.jpg",
  "Aloe Vera Gel": "",
  "Rose Petal Toner": "https://i.pinimg.com/736x/bd/aa/59/bdaa599fff3357223e25dca6a01c3b3f.jpg",
  "SPF 50 Sunscreen": "https://i.pinimg.com/736x/0a/2d/7a/0a2d7a0fd4f3e42266527d55676fc169.jpg",
};

const SHIPPING = 99;
const FREE_SHIP_THRESHOLD = 999;

export default function CartPage() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("cart");
  const [prevScreen, setPrevScreen] = useState<Screen>("cart");
  const [animating, setAnimating] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState("");

  const [address, setAddress] = useState<Address>({
    name: "", phone: "", line1: "", line2: "", city: "", state: "", pin: "",
  });
  const [payMethod, setPayMethod] = useState<"upi" | "card" | "cod">("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNum, setCardNum] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const [checkoutError, setCheckoutError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [trackStep, setTrackStep] = useState(0);

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchCart();
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  /* Animate tracking steps after order placed */
  useEffect(() => {
    if (screen !== "tracking") return;
    setTrackStep(0);
    const steps = [400, 1200, 2400, 4200];
    steps.forEach((delay, i) => setTimeout(() => setTrackStep(i + 1), delay));
  }, [screen]);

  /* ── Fetch cart ── */
  const fetchCart = async () => {
    setCartLoading(true);
    try {
      const res = await fetch(`${API}/cart`);
      const data = await res.json();
      const items = Array.isArray(data) ? data : [];
      // Attach fallback images
      setCartItems(items.map((item: CartItem) => ({
        ...item,
        img: item.img || PRODUCT_IMGS[item.name] || `https://via.placeholder.com/150?text=${encodeURIComponent(item.name)}`,
      })));
    } catch {
      setCartError("Could not load cart. Please refresh.");
    } finally {
      setCartLoading(false);
    }
  };

  /* ── Update qty ── */
  const updateQty = async (id: string, delta: number) => {
    const item = cartItems.find(i => i._id === id);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty < 1) { removeItem(id); return; }
    setCartItems(prev => prev.map(i => i._id === id ? { ...i, quantity: newQty } : i));
    try {
      await fetch(`${API}/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQty }),
      });
    } catch { /* optimistic, ignore */ }
  };

  /* ── Remove item ── */
  const removeItem = async (id: string) => {
    setCartItems(prev => prev.filter(i => i._id !== id));
    try { await fetch(`${API}/cart/${id}`, { method: "DELETE" }); } catch { /* ignore */ }
  };

  /* ── Navigate with transition ── */
  const goTo = (s: Screen) => {
    if (animating) return;
    setAnimating(true);
    setPrevScreen(screen);
    setTimeout(() => { setScreen(s); setAnimating(false); }, 320);
  };

  /* ── Place order ── */
  const placeOrder = async () => {
    // Validate address
    const { name, phone, line1, city, state, pin } = address;
    if (!name || !phone || !line1 || !city || !state || !pin) {
      setCheckoutError("Please fill in all required address fields."); return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setCheckoutError("Please enter a valid 10-digit phone number."); return;
    }
    if (!/^\d{6}$/.test(pin)) {
      setCheckoutError("Please enter a valid 6-digit PIN code."); return;
    }
    if (payMethod === "upi" && !upiId) {
      setCheckoutError("Please enter your UPI ID."); return;
    }
    if (payMethod === "card" && (!cardNum || !cardExp || !cardCvv || !cardName)) {
      setCheckoutError("Please fill in all card details."); return;
    }

    setPlacing(true);
    setCheckoutError("");

    try {
      const payload = {
        items: cartItems,
        address,
        paymentMethod: payMethod,
        total: grandTotal,
      };

      // Try real API, fall back gracefully
      let orderId = `AAL${Date.now().toString().slice(-8)}`;
      try {
        const res = await fetch(`${API}/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          orderId = data.orderId || orderId;
        }
      } catch { /* fall through with generated ID */ }

      setOrder({
        id: orderId,
        items: cartItems,
        total: grandTotal,
        address,
        payment: payMethod,
        placedAt: new Date(),
      });
      goTo("tracking");
    } finally {
      setPlacing(false);
    }
  };

  /* ── Totals ── */
  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING;
  const grandTotal = subtotal + shipping;

  /* ── Tracking steps ── */
  const STEPS = [
    { icon: "✓", label: "Order Placed", desc: "Your order has been received", time: "Just now" },
    { icon: "📦", label: "Packed", desc: "Items packed and ready for pickup", time: "In ~30 min" },
    { icon: "🚚", label: "Out for Delivery", desc: "Your package is on the way", time: "Expected today" },
    { icon: "🏠", label: "Delivered", desc: "Package delivered to your address", time: "Estimated 3–5 days" },
  ];

  if (!mounted) return null;

  return (
    <>
      <style>{CSS}</style>

      {/* NAV */}
      <nav className={`nav ${scrolled ? "nav-s" : ""}`}>
        <button className="nav-back" onClick={() => screen === "cart" ? router.push("/") : goTo(screen === "checkout" ? "cart" : "checkout")}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="15 18 9 12 15 6" /></svg>
          {screen === "cart" ? "Continue Shopping" : screen === "checkout" ? "Back to Cart" : ""}
        </button>
        <div className="nav-logo serif">Aalvora</div>
        <div className="nav-steps">
          {(["cart", "checkout", "tracking"] as Screen[]).map((s, i) => (
            <React.Fragment key={s}>
              <div className={`nav-step ${screen === s ? "ns-active" : (["cart", "checkout", "tracking"].indexOf(screen) > i ? "ns-done" : "")}`}>
                <span className="ns-dot">{["cart", "checkout", "tracking"].indexOf(screen) > i ? "✓" : i + 1}</span>
                <span className="ns-lbl">{s === "cart" ? "Cart" : s === "checkout" ? "Checkout" : "Tracking"}</span>
              </div>
              {i < 2 && <div className={`ns-line ${["cart", "checkout", "tracking"].indexOf(screen) > i ? "ns-line-done" : ""}`} />}
            </React.Fragment>
          ))}
        </div>
      </nav>

      <main className={`main ${animating ? "main-out" : "main-in"}`}>

        {/* ════════════════════════════════
            SCREEN 1 — CART
        ════════════════════════════════ */}
        {screen === "cart" && (
          <div className="screen">
            <div className="page-header">
              <div className="ph-pill">Your Ritual</div>
              <h1 className="ph-title serif">Shopping <em>Cart</em></h1>
              <p className="ph-sub">{cartItems.length} item{cartItems.length !== 1 ? "s" : ""} in your cart</p>
            </div>

            <div className="cart-layout">
              {/* Items */}
              <div className="cart-items-col">
                {cartLoading ? (
                  <div className="skeleton-list">
                    {[1, 2, 3].map(i => <div key={i} className="skeleton-row" />)}
                  </div>
                ) : cartError ? (
                  <div className="err-box">{cartError}</div>
                ) : cartItems.length === 0 ? (
                  <div className="empty-cart">
                    <div className="empty-icon">🛒</div>
                    <div className="empty-title serif">Your cart is <em>empty</em></div>
                    <p className="empty-sub">Add some products to begin your ritual.</p>
                    <button className="btn-primary" onClick={() => router.push("/")}>Shop Now</button>
                  </div>
                ) : (
                  <div className="items-list">
                    {cartItems.map((item, idx) => (
                      <div key={item._id} className="cart-row" style={{ animationDelay: `${idx * 80}ms` }}>
                        <div className="cr-img-wrap">
                          <img src={item.img} alt={item.name} className="cr-img" />
                        </div>
                        <div className="cr-info">
                          <div className="cr-name serif">{item.name}</div>
                          <div className="cr-price serif">₹{item.price}</div>
                          <div className="cr-qty">
                            <button className="qty-btn" onClick={() => updateQty(item._id, -1)}>−</button>
                            <span className="qty-num">{item.quantity}</span>
                            <button className="qty-btn" onClick={() => updateQty(item._id, +1)}>+</button>
                          </div>
                        </div>
                        <div className="cr-right">
                          <div className="cr-subtotal serif">₹{(item.price * item.quantity).toFixed(0)}</div>
                          <button className="cr-remove" onClick={() => removeItem(item._id)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /></svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Promo code */}
                {cartItems.length > 0 && (
                  <div className="promo-row">
                    <input className="promo-input" placeholder="Promo code" />
                    <button className="promo-btn">Apply</button>
                  </div>
                )}
              </div>

              {/* Summary */}
              {cartItems.length > 0 && (
                <div className="summary-col">
                  <div className="summary-card">
                    <div className="summary-title serif">Order Summary</div>
                    <div className="summary-lines">
                      <div className="sl"><span>Subtotal</span><span className="serif">₹{subtotal.toFixed(0)}</span></div>
                      <div className="sl"><span>Shipping</span><span className={`serif ${shipping === 0 ? "free-tag" : ""}`}>{shipping === 0 ? "Free" : `₹${SHIPPING}`}</span></div>
                      {shipping > 0 && <div className="sl-note">Add ₹{FREE_SHIP_THRESHOLD - subtotal} more for free shipping</div>}
                      <div className="sl sl-total"><span className="serif">Total</span><span className="serif">₹{grandTotal.toFixed(0)}</span></div>
                    </div>
                    <button className="btn-checkout-go" onClick={() => goTo("checkout")}>
                      <span className="btn-bg" />
                      <span className="btn-txt">Proceed to Checkout</span>
                      <span className="btn-arrow">→</span>
                    </button>
                    <div className="trust-row">
                      {["🔒 Secure", "↩ Easy Returns", "🚚 Fast Delivery"].map(t => <span key={t} className="trust-tag">{t}</span>)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            SCREEN 2 — CHECKOUT
        ════════════════════════════════ */}
        {screen === "checkout" && (
          <div className="screen">
            <div className="page-header">
              <div className="ph-pill">Almost There</div>
              <h1 className="ph-title serif">Checkout</h1>
              <p className="ph-sub">Fill in your details to complete the order</p>
            </div>

            <div className="checkout-layout">
              {/* Left — forms */}
              <div className="checkout-forms">

                {/* Delivery address */}
                <div className="form-section">
                  <div className="fs-header">
                    <span className="fs-num">01</span>
                    <div>
                      <div className="fs-title serif">Delivery Address</div>
                      <div className="fs-sub">Where should we send your order?</div>
                    </div>
                  </div>
                  <div className="fs-body">
                    <div className="field-row">
                      <div className="field">
                        <label>Full Name *</label>
                        <input placeholder="Sonali Jha" value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Phone *</label>
                        <input placeholder="10-digit number" maxLength={10} value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value.replace(/\D/, "") })} />
                      </div>
                    </div>
                    <div className="field">
                      <label>Address Line 1 *</label>
                      <input placeholder="House / Flat / Building" value={address.line1} onChange={e => setAddress({ ...address, line1: e.target.value })} />
                    </div>
                    <div className="field">
                      <label>Address Line 2</label>
                      <input placeholder="Street / Area / Landmark" value={address.line2} onChange={e => setAddress({ ...address, line2: e.target.value })} />
                    </div>
                    <div className="field-row">
                      <div className="field">
                        <label>City *</label>
                        <input placeholder="Mumbai" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>State *</label>
                        <input placeholder="Maharashtra" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
                      </div>
                      <div className="field field-sm">
                        <label>PIN Code *</label>
                        <input placeholder="400001" maxLength={6} value={address.pin} onChange={e => setAddress({ ...address, pin: e.target.value.replace(/\D/, "") })} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment */}
                <div className="form-section">
                  <div className="fs-header">
                    <span className="fs-num">02</span>
                    <div>
                      <div className="fs-title serif">Payment Method</div>
                      <div className="fs-sub">All transactions are 100% secure</div>
                    </div>
                  </div>
                  <div className="fs-body">
                    {/* Method selector */}
                    <div className="pay-methods">
                      {([["upi", "📱", "UPI / PhonePe / GPay"], ["card", "💳", "Credit / Debit Card"], ["cod", "🏠", "Cash on Delivery"]] as [typeof payMethod, string, string][]).map(([val, icon, lbl]) => (
                        <div key={val} className={`pay-method ${payMethod === val ? "pm-active" : ""}`} onClick={() => setPayMethod(val)}>
                          <div className="pm-radio"><div className="pm-dot" /></div>
                          <span className="pm-icon">{icon}</span>
                          <span className="pm-lbl">{lbl}</span>
                        </div>
                      ))}
                    </div>

                    {/* UPI */}
                    {payMethod === "upi" && (
                      <div className="pay-detail" key="upi">
                        <div className="field">
                          <label>UPI ID *</label>
                          <input placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)} />
                        </div>
                        <div className="upi-apps">
                          {["PhonePe", "GPay", "Paytm", "BHIM"].map(a => <span key={a} className="upi-chip">{a}</span>)}
                        </div>
                      </div>
                    )}

                    {/* Card */}
                    {payMethod === "card" && (
                      <div className="pay-detail" key="card">
                        <div className="card-preview">
                          <div className="cp-chip" />
                          <div className="cp-num">{cardNum ? cardNum.replace(/(.{4})/g, "$1 ").trim() : "•••• •••• •••• ••••"}</div>
                          <div className="cp-row">
                            <div><div className="cp-lbl">Card Holder</div><div className="cp-val">{cardName || "YOUR NAME"}</div></div>
                            <div><div className="cp-lbl">Expires</div><div className="cp-val">{cardExp || "MM/YY"}</div></div>
                          </div>
                        </div>
                        <div className="field">
                          <label>Card Number *</label>
                          <input placeholder="1234 5678 9012 3456" maxLength={16} value={cardNum} onChange={e => setCardNum(e.target.value.replace(/\D/, ""))} />
                        </div>
                        <div className="field">
                          <label>Cardholder Name *</label>
                          <input placeholder="Name on card" value={cardName} onChange={e => setCardName(e.target.value)} />
                        </div>
                        <div className="field-row">
                          <div className="field">
                            <label>Expiry *</label>
                            <input placeholder="MM/YY" maxLength={5} value={cardExp} onChange={e => {
                              let v = e.target.value.replace(/\D/, "");
                              if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
                              setCardExp(v);
                            }} />
                          </div>
                          <div className="field field-sm">
                            <label>CVV *</label>
                            <input type="password" placeholder="•••" maxLength={3} value={cardCvv} onChange={e => setCardCvv(e.target.value.replace(/\D/, ""))} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* COD */}
                    {payMethod === "cod" && (
                      <div className="pay-detail cod-note" key="cod">
                        <span className="cod-icon">🏠</span>
                        <div>
                          <div className="cod-title">Cash on Delivery</div>
                          <div className="cod-sub">Pay ₹{grandTotal.toFixed(0)} when your order arrives. Additional ₹49 handling fee applies.</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {checkoutError && <div className="err-box">{checkoutError}</div>}

                <button className="btn-place" onClick={placeOrder} disabled={placing}>
                  <span className="btn-bg" />
                  <span className="btn-txt">
                    {placing ? <><Spinner /> Placing Order…</> : <>Place Order — ₹{grandTotal.toFixed(0)}</>}
                  </span>
                </button>

                <p className="secure-note">🔒 Your payment details are encrypted and never stored.</p>
              </div>

              {/* Right — mini cart */}
              <div className="checkout-summary">
                <div className="cs-title serif">Your Items</div>
                {cartItems.map(item => (
                  <div key={item._id} className="cs-row">
                    <img src={item.img} alt={item.name} className="cs-img" />
                    <div className="cs-info">
                      <div className="cs-name">{item.name}</div>
                      <div className="cs-qty">× {item.quantity}</div>
                    </div>
                    <div className="cs-price serif">₹{(item.price * item.quantity).toFixed(0)}</div>
                  </div>
                ))}
                <div className="cs-divider" />
                <div className="cs-sl"><span>Subtotal</span><span className="serif">₹{subtotal}</span></div>
                <div className="cs-sl"><span>Shipping</span><span className={`serif ${shipping === 0 ? "free-tag" : ""}`}>{shipping === 0 ? "Free" : `₹${SHIPPING}`}</span></div>
                <div className="cs-sl cs-total"><span className="serif">Total</span><span className="serif">₹{grandTotal}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════
            SCREEN 3 — ORDER TRACKING
        ════════════════════════════════ */}
        {screen === "tracking" && order && (
          <div className="screen">
            <div className="track-hero">
              <div className="th-check">✓</div>
              <div className="th-title serif">Order <em>Placed!</em></div>
              <div className="th-id">Order ID: <strong>{order.id}</strong></div>
              <div className="th-sub">A confirmation will be sent to your delivery address</div>
            </div>

            <div className="track-layout">
              {/* Timeline */}
              <div className="track-col">
                <div className="track-card">
                  <div className="tc-title serif">Tracking Status</div>
                  <div className="track-steps">
                    {STEPS.map((step, i) => (
                      <div key={i} className={`ts-row ${trackStep > i ? "ts-done" : trackStep === i ? "ts-active" : ""}`}>
                        <div className="ts-left">
                          <div className="ts-icon-wrap">
                            <div className="ts-icon">{trackStep > i ? "✓" : step.icon}</div>
                          </div>
                          {i < STEPS.length - 1 && <div className="ts-line"><div className="ts-line-fill" style={{ height: trackStep > i ? "100%" : "0%" }} /></div>}
                        </div>
                        <div className="ts-body">
                          <div className="ts-label">{step.label}</div>
                          <div className="ts-desc">{step.desc}</div>
                          <div className="ts-time">{trackStep > i ? step.time : ""}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery info */}
                <div className="track-card">
                  <div className="tc-title serif">Delivery Address</div>
                  <div className="addr-box">
                    <div className="addr-name">{order.address.name}</div>
                    <div className="addr-line">{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ""}</div>
                    <div className="addr-line">{order.address.city}, {order.address.state} — {order.address.pin}</div>
                    <div className="addr-phone">📱 {order.address.phone}</div>
                  </div>
                </div>
              </div>

              {/* Order details */}
              <div className="track-col">
                <div className="track-card">
                  <div className="tc-title serif">Order Details</div>
                  {order.items.map(item => (
                    <div key={item._id} className="od-row">
                      <img src={item.img} alt={item.name} className="od-img" />
                      <div className="od-info">
                        <div className="od-name serif">{item.name}</div>
                        <div className="od-qty">Qty: {item.quantity}</div>
                      </div>
                      <div className="od-price serif">₹{(item.price * item.quantity).toFixed(0)}</div>
                    </div>
                  ))}
                  <div className="od-divider" />
                  <div className="od-sl"><span>Subtotal</span><span className="serif">₹{(order.total - (order.total >= FREE_SHIP_THRESHOLD + SHIPPING ? 0 : SHIPPING)).toFixed(0)}</span></div>
                  <div className="od-sl"><span>Shipping</span><span className="serif free-tag">{order.total >= FREE_SHIP_THRESHOLD ? "Free" : `₹${SHIPPING}`}</span></div>
                  <div className="od-sl od-total"><span className="serif">Total Paid</span><span className="serif">₹{order.total.toFixed(0)}</span></div>
                  <div className="pay-badge">
                    {order.payment === "upi" ? "📱 Paid via UPI" : order.payment === "card" ? "💳 Paid via Card" : "🏠 Cash on Delivery"}
                  </div>
                </div>

                {/* ETA card */}
                <div className="eta-card">
                  <div className="eta-icon">🚚</div>
                  <div className="eta-info">
                    <div className="eta-title serif">Estimated Delivery</div>
                    <div className="eta-date serif">
                      {new Date(order.placedAt.getTime() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
                    </div>
                  </div>
                </div>

                <div className="track-actions">
                  <button className="btn-primary" onClick={() => router.push("/")}>Continue Shopping</button>
                  <button className="btn-ghost" onClick={() => window.print()}>Download Invoice</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function Spinner() {
  return <span className="spinner" />;
}

/* ============================================================
   CSS
============================================================ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');

:root{
  --navy:#0d1b2e;--navy-mid:#162440;--blush:#e8a4a0;--blush-lt:#f5d5d3;
  --blush-pale:#fdf0ef;--ivory:#faf8f5;--muted:#8a8f9a;--accent:#c97b7b;
  --white:#fff;--ease:cubic-bezier(0.16,1,0.3,1);
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:'DM Sans',sans-serif;background:var(--ivory);color:var(--navy);overflow-x:hidden;min-height:100vh}
.serif{font-family:'Cormorant Garamond',serif}

/* ── NAV ── */
.nav{position:sticky;top:0;z-index:100;padding:16px 52px;display:flex;align-items:center;justify-content:space-between;background:rgba(250,248,245,.9);backdrop-filter:blur(16px);border-bottom:1px solid transparent;transition:all .3s}
.nav-s{background:rgba(250,248,245,.98);border-bottom-color:rgba(13,27,46,.07);box-shadow:0 2px 20px rgba(13,27,46,.06)}
.nav-back{background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);font-family:'DM Sans',sans-serif;transition:color .3s}
.nav-back:hover{color:var(--navy)}
.nav-logo{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600;letter-spacing:6px;color:var(--navy);text-transform:uppercase}
.nav-steps{display:flex;align-items:center;gap:0}
.nav-step{display:flex;align-items:center;gap:7px}
.ns-dot{width:22px;height:22px;border-radius:50%;background:rgba(13,27,46,.08);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;color:var(--muted);transition:all .4s}
.ns-active .ns-dot{background:var(--navy);color:#fff}
.ns-done .ns-dot{background:var(--blush);color:var(--navy);font-size:11px}
.ns-lbl{font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);transition:color .4s}
.ns-active .ns-lbl{color:var(--navy)}
.ns-done .ns-lbl{color:var(--blush)}
.ns-line{width:32px;height:1px;background:rgba(13,27,46,.12);margin:0 6px;transition:background .4s}
.ns-line-done{background:var(--blush)}

/* ── MAIN ── */
.main{min-height:calc(100vh - 65px);transition:opacity .3s ease,transform .3s ease}
.main-out{opacity:0;transform:translateY(12px);pointer-events:none}
.main-in{opacity:1;transform:translateY(0)}
.screen{max-width:1140px;margin:0 auto;padding:48px 24px 80px}

/* ── PAGE HEADER ── */
.page-header{text-align:center;margin-bottom:52px}
.ph-pill{display:inline-flex;align-items:center;gap:12px;font-size:10px;letter-spacing:4px;text-transform:uppercase;color:var(--blush);margin-bottom:14px}
.ph-pill::before,.ph-pill::after{content:'';display:block;width:28px;height:1px;background:var(--blush);opacity:.5}
.ph-title{font-size:clamp(36px,5vw,58px);font-weight:300;color:var(--navy);line-height:1.05;margin-bottom:10px}
.ph-title em{font-style:italic;color:var(--accent)}
.ph-sub{font-size:14px;color:var(--muted)}

/* ── CART LAYOUT ── */
.cart-layout{display:grid;grid-template-columns:1fr 360px;gap:32px;align-items:start}

/* Items list */
.items-list{display:flex;flex-direction:column;gap:16px;margin-bottom:24px}
.cart-row{
  display:grid;grid-template-columns:100px 1fr auto;
  gap:20px;align-items:center;
  background:#fff;padding:20px;
  border:1px solid rgba(13,27,46,.06);
  animation:rowIn .5s var(--ease) both;
  transition:box-shadow .3s,transform .3s;
}
.cart-row:hover{box-shadow:0 8px 32px rgba(13,27,46,.08);transform:translateY(-2px)}
@keyframes rowIn{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}}
.cr-img-wrap{width:100px;height:110px;overflow:hidden;background:var(--blush-pale)}
.cr-img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.cart-row:hover .cr-img{transform:scale(1.05)}
.cr-info{display:flex;flex-direction:column;gap:6px}
.cr-name{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:400;color:var(--navy)}
.cr-price{font-family:'Cormorant Garamond',serif;font-size:18px;color:var(--muted)}
.cr-qty{display:flex;align-items:center;gap:0;border:1px solid rgba(13,27,46,.1);width:fit-content;margin-top:4px}
.qty-btn{background:none;border:none;width:32px;height:32px;cursor:pointer;font-size:16px;color:var(--navy);transition:background .2s;display:flex;align-items:center;justify-content:center}
.qty-btn:hover{background:var(--blush-pale)}
.qty-num{width:36px;text-align:center;font-size:14px;font-weight:500;color:var(--navy)}
.cr-right{display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.cr-subtotal{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600;color:var(--navy)}
.cr-remove{background:none;border:none;cursor:pointer;color:var(--muted);padding:6px;transition:color .2s;border:1px solid transparent;border-radius:2px}
.cr-remove:hover{color:var(--accent);border-color:rgba(201,123,123,.2)}

/* Promo */
.promo-row{display:flex;gap:0;border:1px solid rgba(13,27,46,.1);background:#fff}
.promo-input{flex:1;border:none;outline:none;padding:13px 16px;font-size:13px;font-family:'DM Sans',sans-serif;color:var(--navy);background:transparent}
.promo-input::placeholder{color:rgba(13,27,46,.3)}
.promo-btn{background:var(--navy);color:#fff;border:none;padding:13px 24px;font-size:10px;letter-spacing:2px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background .3s}
.promo-btn:hover{background:var(--accent)}

/* Summary card */
.summary-card{background:#fff;border:1px solid rgba(13,27,46,.07);padding:32px;position:sticky;top:88px}
.summary-title{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:300;color:var(--navy);margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid rgba(13,27,46,.08)}
.summary-lines{display:flex;flex-direction:column;gap:12px;margin-bottom:28px}
.sl{display:flex;justify-content:space-between;font-size:14px;color:var(--muted)}
.sl .serif{font-size:16px;color:var(--navy)}
.sl-note{font-size:11px;color:var(--blush);letter-spacing:.3px}
.sl-total{border-top:1px solid rgba(13,27,46,.08);padding-top:14px;margin-top:4px}
.sl-total span{font-size:20px;font-weight:600;color:var(--navy)}
.free-tag{color:#5a8a50!important}

/* Buttons */
.btn-checkout-go{
  width:100%;position:relative;overflow:hidden;
  background:var(--navy);color:#fff;border:none;
  padding:16px 24px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;
  cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;
  display:flex;align-items:center;justify-content:center;gap:12px;
  margin-bottom:20px;transition:transform .2s,box-shadow .3s;
}
.btn-checkout-go:hover{transform:translateY(-1px);box-shadow:0 12px 30px rgba(13,27,46,.2)}
.btn-bg{position:absolute;inset:0;background:var(--blush);transform:scaleX(0);transform-origin:left;transition:transform .45s var(--ease)}
.btn-checkout-go:hover .btn-bg{transform:scaleX(1)}
.btn-txt{position:relative;z-index:1;display:flex;align-items:center;gap:8px}
.btn-checkout-go:hover .btn-txt{color:var(--navy)}
.btn-arrow{position:relative;z-index:1;font-size:16px;transition:transform .3s}
.btn-checkout-go:hover .btn-arrow{transform:translateX(4px)}
.trust-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.trust-tag{font-size:10px;letter-spacing:.5px;color:var(--muted);padding:5px 10px;border:1px solid rgba(13,27,46,.08)}

/* Empty cart */
.empty-cart{text-align:center;padding:80px 0}
.empty-icon{font-size:48px;margin-bottom:20px}
.empty-title{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:300;color:var(--navy);margin-bottom:10px}
.empty-title em{font-style:italic;color:var(--accent)}
.empty-sub{font-size:14px;color:var(--muted);margin-bottom:28px}
.btn-primary{background:var(--navy);color:#fff;border:none;padding:14px 36px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;transition:all .3s}
.btn-primary:hover{background:var(--accent);transform:translateY(-1px)}
.btn-ghost{background:none;border:1px solid rgba(13,27,46,.18);color:var(--navy);padding:14px 36px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .3s}
.btn-ghost:hover{border-color:var(--blush);color:var(--blush)}

/* Skeletons */
.skeleton-list{display:flex;flex-direction:column;gap:16px}
.skeleton-row{height:130px;background:linear-gradient(90deg,#f0ece8 25%,#faf8f5 50%,#f0ece8 75%);background-size:200% 100%;animation:shimmer 1.4s infinite}
@keyframes shimmer{from{background-position:200% 0}to{background-position:-200% 0}}

/* Error box */
.err-box{background:rgba(201,123,123,.1);color:var(--accent);border-left:3px solid var(--accent);padding:12px 16px;font-size:13px;margin-bottom:20px}

/* ── CHECKOUT LAYOUT ── */
.checkout-layout{display:grid;grid-template-columns:1fr 340px;gap:32px;align-items:start}

/* Form section */
.form-section{background:#fff;border:1px solid rgba(13,27,46,.07);margin-bottom:20px;overflow:hidden}
.fs-header{display:flex;align-items:flex-start;gap:16px;padding:24px 28px;border-bottom:1px solid rgba(13,27,46,.06)}
.fs-num{font-family:'Cormorant Garamond',serif;font-size:28px;color:var(--blush);opacity:.6;line-height:1;flex-shrink:0}
.fs-title{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:400;color:var(--navy);margin-bottom:3px}
.fs-sub{font-size:11px;color:var(--muted);letter-spacing:.3px}
.fs-body{padding:24px 28px;display:flex;flex-direction:column;gap:16px}

/* Fields */
.field{display:flex;flex-direction:column;gap:7px}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.field-row .field-sm{max-width:120px}
.field label{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);font-weight:500}
.field input{background:var(--ivory);border:1px solid rgba(13,27,46,.12);color:var(--navy);padding:13px 14px;font-size:14px;outline:none;font-family:'DM Sans',sans-serif;transition:border-color .3s,box-shadow .3s}
.field input::placeholder{color:rgba(13,27,46,.3)}
.field input:focus{border-color:var(--blush);box-shadow:0 0 0 3px rgba(232,164,160,.14);background:#fff}

/* Payment methods */
.pay-methods{display:flex;flex-direction:column;gap:10px;margin-bottom:20px}
.pay-method{display:flex;align-items:center;gap:14px;padding:14px 18px;border:1px solid rgba(13,27,46,.1);cursor:pointer;transition:all .3s}
.pay-method:hover{border-color:var(--blush);background:var(--blush-pale)}
.pm-active{border-color:var(--blush)!important;background:rgba(232,164,160,.06)}
.pm-radio{width:18px;height:18px;border-radius:50%;border:2px solid rgba(13,27,46,.2);display:flex;align-items:center;justify-content:center;transition:border-color .3s;flex-shrink:0}
.pm-active .pm-radio{border-color:var(--blush)}
.pm-dot{width:8px;height:8px;border-radius:50%;background:var(--blush);opacity:0;transition:opacity .3s}
.pm-active .pm-dot{opacity:1}
.pm-icon{font-size:18px}
.pm-lbl{font-size:14px;color:var(--navy)}

/* Pay details */
.pay-detail{animation:fadeUp .4s var(--ease) both}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.upi-apps{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.upi-chip{font-size:11px;letter-spacing:.5px;padding:6px 12px;border:1px solid rgba(13,27,46,.1);color:var(--muted);cursor:pointer;transition:all .3s}
.upi-chip:hover{border-color:var(--blush);color:var(--navy)}

/* Card preview */
.card-preview{
  background:linear-gradient(135deg,var(--navy) 0%,var(--navy-mid) 100%);
  border-radius:12px;padding:24px;margin-bottom:18px;
  position:relative;overflow:hidden;
  box-shadow:0 20px 50px rgba(13,27,46,.3);
}
.card-preview::after{content:'';position:absolute;top:-40%;right:-20%;width:200px;height:200px;border-radius:50%;background:rgba(232,164,160,.07);pointer-events:none}
.cp-chip{width:36px;height:28px;background:linear-gradient(135deg,#f0c040,#d4a020);border-radius:4px;margin-bottom:20px}
.cp-num{font-family:'Cormorant Garamond',serif;font-size:20px;color:rgba(255,255,255,.8);letter-spacing:2px;margin-bottom:20px}
.cp-row{display:flex;gap:40px}
.cp-lbl{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:4px}
.cp-val{font-family:'Cormorant Garamond',serif;font-size:14px;color:rgba(255,255,255,.8);letter-spacing:1px}

/* COD */
.cod-note{display:flex;align-items:flex-start;gap:14px;padding:18px;background:rgba(13,27,46,.03);border:1px solid rgba(13,27,46,.07)}
.cod-icon{font-size:28px;flex-shrink:0}
.cod-title{font-size:15px;font-weight:500;color:var(--navy);margin-bottom:5px}
.cod-sub{font-size:13px;color:var(--muted);line-height:1.6}

/* Place order btn */
.btn-place{
  width:100%;position:relative;overflow:hidden;
  background:var(--navy);color:#fff;border:none;
  padding:18px;font-size:11px;letter-spacing:3px;text-transform:uppercase;
  cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;
  margin-bottom:14px;transition:transform .2s,box-shadow .3s;
}
.btn-place:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 14px 40px rgba(13,27,46,.22)}
.btn-place:disabled{opacity:.6;cursor:not-allowed}
.btn-place .btn-bg{position:absolute;inset:0;background:var(--blush);transform:scaleX(0);transform-origin:left;transition:transform .45s var(--ease)}
.btn-place:not(:disabled):hover .btn-bg{transform:scaleX(1)}
.btn-place .btn-txt{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px}
.btn-place:not(:disabled):hover .btn-txt{color:var(--navy)}
.secure-note{text-align:center;font-size:11px;color:var(--muted);letter-spacing:.3px}

/* Checkout summary */
.checkout-summary{background:#fff;border:1px solid rgba(13,27,46,.07);padding:28px;position:sticky;top:88px}
.cs-title{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:300;color:var(--navy);margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid rgba(13,27,46,.07)}
.cs-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid rgba(13,27,46,.05)}
.cs-img{width:52px;height:58px;object-fit:cover;background:var(--blush-pale)}
.cs-info{flex:1}
.cs-name{font-size:13px;color:var(--navy);margin-bottom:2px}
.cs-qty{font-size:11px;color:var(--muted)}
.cs-price{font-family:'Cormorant Garamond',serif;font-size:16px;color:var(--navy)}
.cs-divider{height:1px;background:rgba(13,27,46,.08);margin:16px 0}
.cs-sl{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);margin-bottom:8px}
.cs-sl .serif{font-size:15px;color:var(--navy)}
.cs-total{margin-top:8px;padding-top:12px;border-top:1px solid rgba(13,27,46,.08)}
.cs-total span{font-size:18px;font-weight:600;color:var(--navy)}

/* ── TRACKING ── */
.track-hero{text-align:center;padding:40px 0 52px}
.th-check{width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,var(--blush),var(--accent));display:flex;align-items:center;justify-content:center;font-size:28px;color:var(--navy);font-weight:700;margin:0 auto 22px;box-shadow:0 20px 50px rgba(232,164,160,.3);animation:checkIn .7s var(--ease) both}
@keyframes checkIn{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
.th-title{font-family:'Cormorant Garamond',serif;font-size:clamp(36px,5vw,56px);font-weight:300;color:var(--navy);margin-bottom:10px}
.th-title em{font-style:italic;color:var(--accent)}
.th-id{font-size:13px;color:var(--muted);margin-bottom:8px}
.th-id strong{color:var(--navy);font-weight:500}
.th-sub{font-size:14px;color:var(--muted)}
.track-layout{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start}
.track-col{display:flex;flex-direction:column;gap:20px}
.track-card{background:#fff;border:1px solid rgba(13,27,46,.07);padding:28px}
.tc-title{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:300;color:var(--navy);margin-bottom:24px;padding-bottom:14px;border-bottom:1px solid rgba(13,27,46,.07)}

/* Tracking steps */
.track-steps{display:flex;flex-direction:column}
.ts-row{display:flex;gap:16px;position:relative}
.ts-left{display:flex;flex-direction:column;align-items:center;width:44px;flex-shrink:0}
.ts-icon-wrap{width:44px;height:44px;border-radius:50%;border:2px solid rgba(13,27,46,.1);display:flex;align-items:center;justify-content:center;font-size:18px;background:#fff;position:relative;z-index:1;transition:all .5s}
.ts-done .ts-icon-wrap{background:linear-gradient(135deg,var(--blush),var(--accent));border-color:var(--blush);box-shadow:0 4px 20px rgba(232,164,160,.3)}
.ts-active .ts-icon-wrap{border-color:var(--blush);box-shadow:0 0 0 4px rgba(232,164,160,.2);animation:pulseBorder 2s ease-in-out infinite}
@keyframes pulseBorder{0%,100%{box-shadow:0 0 0 4px rgba(232,164,160,.2)}50%{box-shadow:0 0 0 8px rgba(232,164,160,.08)}}
.ts-icon{font-size:16px}
.ts-done .ts-icon{color:var(--navy);font-weight:700}
.ts-line{flex:1;width:2px;background:rgba(13,27,46,.08);position:relative;min-height:48px;overflow:hidden}
.ts-line-fill{position:absolute;top:0;left:0;right:0;background:linear-gradient(to bottom,var(--blush),var(--accent));transition:height 1.2s ease}
.ts-body{flex:1;padding:10px 0 28px}
.ts-label{font-size:15px;font-weight:500;color:var(--muted);margin-bottom:4px;transition:color .4s}
.ts-done .ts-label,.ts-active .ts-label{color:var(--navy)}
.ts-desc{font-size:12px;color:var(--muted);line-height:1.5;margin-bottom:4px}
.ts-time{font-size:11px;color:var(--blush);font-weight:500}

/* Address */
.addr-box{background:var(--blush-pale);border:1px solid rgba(232,164,160,.2);padding:18px}
.addr-name{font-size:15px;font-weight:500;color:var(--navy);margin-bottom:5px}
.addr-line{font-size:13px;color:var(--muted);margin-bottom:3px}
.addr-phone{font-size:13px;color:var(--navy);margin-top:8px}

/* Order details */
.od-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid rgba(13,27,46,.05)}
.od-img{width:54px;height:60px;object-fit:cover;background:var(--blush-pale)}
.od-info{flex:1}
.od-name{font-family:'Cormorant Garamond',serif;font-size:16px;color:var(--navy);margin-bottom:3px}
.od-qty{font-size:11px;color:var(--muted)}
.od-price{font-family:'Cormorant Garamond',serif;font-size:16px;color:var(--navy)}
.od-divider{height:1px;background:rgba(13,27,46,.08);margin:14px 0}
.od-sl{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);margin-bottom:8px}
.od-sl .serif{font-size:15px;color:var(--navy)}
.od-total{padding-top:12px;border-top:1px solid rgba(13,27,46,.08);margin-top:4px}
.od-total span{font-size:19px;font-weight:600;color:var(--navy)}
.pay-badge{margin-top:16px;display:inline-block;font-size:12px;color:var(--muted);padding:8px 14px;border:1px solid rgba(13,27,46,.1);letter-spacing:.5px}

/* ETA card */
.eta-card{background:linear-gradient(135deg,var(--navy),var(--navy-mid));padding:24px;display:flex;align-items:center;gap:18px}
.eta-icon{font-size:32px}
.eta-title{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.5);margin-bottom:5px}
.eta-date{font-family:'Cormorant Garamond',serif;font-size:22px;color:#fff;font-weight:300}

/* Track actions */
.track-actions{display:flex;gap:12px}
.track-actions .btn-primary{flex:1}
.track-actions .btn-ghost{flex:1}

/* Spinner */
.spinner{display:inline-block;width:14px;height:14px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* ── RESPONSIVE ── */
@media(max-width:900px){
  .cart-layout,.checkout-layout,.track-layout{grid-template-columns:1fr}
  .summary-card,.checkout-summary{position:static}
  .nav-steps{display:none}
  .nav{padding:14px 20px}
  .screen{padding:32px 16px 60px}
  .field-row{grid-template-columns:1fr}
  .track-actions{flex-direction:column}
}
@media(max-width:480px){
  .cart-row{grid-template-columns:80px 1fr}
  .cr-right{display:none}
  .cs-img{width:44px;height:50px}
}
`;