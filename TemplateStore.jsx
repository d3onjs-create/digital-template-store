import { useState, useEffect, useRef } from "react";

const PRODUCTS = [
  {
    id: 1,
    name: "Notion OS Pro",
    category: "Notion",
    price: 29,
    originalPrice: 49,
    badge: "Bestseller",
    emoji: "🗂",
    color: "#C9A96E",
    bg: "#1A1208",
    description: "Full life operating system with goals, habits, projects, finance tracker, and weekly reviews.",
    features: ["12 linked databases", "Goal tracking system", "Weekly review template", "Finance dashboard"],
    downloads: 2341,
  },
  {
    id: 2,
    name: "Figma Design System",
    category: "Figma",
    price: 49,
    originalPrice: 79,
    badge: "New",
    emoji: "✦",
    color: "#9B8FFF",
    bg: "#0E0C1A",
    description: "Production-ready design system with 400+ components, 8-point grid, and dark/light tokens.",
    features: ["400+ components", "8pt grid system", "Dark & light modes", "Auto layout variants"],
    downloads: 891,
  },
  {
    id: 3,
    name: "Startup Pitch Deck",
    category: "PowerPoint",
    price: 39,
    originalPrice: 59,
    badge: null,
    emoji: "◈",
    color: "#FF7A5C",
    bg: "#1A0C09",
    description: "Investor-ready pitch deck used by 500+ funded startups. 20 slides, fully editable.",
    features: ["20 slide templates", "Financial model included", "Investor FAQ slide", "2 color themes"],
    downloads: 1204,
  },
  {
    id: 4,
    name: "SaaS Dashboard UI",
    category: "Webflow",
    price: 69,
    originalPrice: 99,
    badge: "Pro",
    emoji: "⬡",
    color: "#4ECDC4",
    bg: "#081A19",
    description: "Complete SaaS dashboard with 30+ pages, CMS collections, and responsive breakpoints.",
    features: ["30+ pages", "CMS-ready", "5 color schemes", "Interactions library"],
    downloads: 567,
  },
  {
    id: 5,
    name: "Content Creator Kit",
    category: "Notion",
    price: 19,
    originalPrice: 35,
    badge: null,
    emoji: "◉",
    color: "#F7B731",
    bg: "#1A1400",
    description: "YouTube, newsletter, and social content planning hub with analytics tracker.",
    features: ["Content calendar", "YouTube script template", "Newsletter system", "Brand guidelines"],
    downloads: 3102,
  },
  {
    id: 6,
    name: "Agency Proposal Pack",
    category: "Canva",
    price: 34,
    originalPrice: 54,
    badge: "Hot",
    emoji: "◇",
    color: "#FF6B9D",
    bg: "#1A0813",
    description: "Win more clients with stunning proposals. 15 slide templates + contract template.",
    features: ["15 proposal slides", "Contract template", "Pricing calculator", "Case study layout"],
    downloads: 788,
  },
];

const EMAIL_SEQUENCES = [
  { id: 1, name: "Welcome + Delivery", delay: "Instant", opens: "94%", status: "active" },
  { id: 2, name: "Day 3: Tips & Tricks", delay: "3 days", opens: "61%", status: "active" },
  { id: 3, name: "Day 7: Upsell", delay: "7 days", opens: "38%", status: "active" },
  { id: 4, name: "Day 14: Review Request", delay: "14 days", opens: "29%", status: "paused" },
];

const FONT = "'Playfair Display', Georgia, serif";
const SANS = "'DM Sans', system-ui, sans-serif";

export default function TemplateStore() {
  const [view, setView] = useState("store"); // store | checkout | dashboard | delivery
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filter, setFilter] = useState("All");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [aiEmail, setAiEmail] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [generatedSequence, setGeneratedSequence] = useState(null);
  const [toast, setToast] = useState(null);
  const [dashboardMetric] = useState({ revenue: 14820, orders: 312, opens: 63, conversions: 4.7 });

  const categories = ["All", ...new Set(PRODUCTS.map(p => p.category))];
  const filtered = filter === "All" ? PRODUCTS : PRODUCTS.filter(p => p.category === filter);
  const cartTotal = cart.reduce((s, item) => s + item.price, 0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const addToCart = (product) => {
    if (!cart.find(c => c.id === product.id)) {
      setCart(prev => [...prev, product]);
      showToast(`Added "${product.name}" to cart`);
    } else {
      showToast("Already in cart");
    }
    setSelectedProduct(null);
  };

  const generateEmailSequence = async (customerName, product) => {
    setAiLoading(true);
    setAiEmail("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Write a warm, conversational post-purchase delivery email for a digital template store. 

Customer name: ${customerName || "there"}
Product purchased: ${product.name} (${product.category} template, $${product.price})
Product description: ${product.description}

Write a short, friendly email with:
1. Subject line (prefix with "Subject: ")
2. Greeting  
3. Delivery confirmation (say their download link is ready, format it as: https://templates.store/download/[fake-token])
4. 2-3 quick tips to get started with this specific template
5. Brief upsell mention for a related bundle (invent a plausible one)
6. Warm sign-off from "The Templates.Store Team"

Keep it under 200 words. Conversational, not corporate.`
          }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Error generating email.";
      setAiEmail(text);
    } catch (e) {
      setAiEmail("Could not connect to AI. Check your API access.");
    }
    setAiLoading(false);
  };

  const handleCheckout = async () => {
    if (!email || !name) return;
    setAiLoading(true);
    const primary = cart[0];
    await generateEmailSequence(name, primary);
    setGeneratedSequence(EMAIL_SEQUENCES);
    setOrderComplete(true);
    setAiLoading(false);
    setView("delivery");
  };

  const s = {
    root: {
      fontFamily: SANS,
      background: "#0A0906",
      minHeight: "100vh",
      color: "#E8E0D0",
      position: "relative",
    },
    nav: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "20px 32px",
      borderBottom: "1px solid rgba(201,169,110,0.15)",
      position: "sticky",
      top: 0,
      background: "#0A0906",
      zIndex: 10,
    },
    logo: {
      fontFamily: FONT,
      fontSize: 20,
      fontWeight: 700,
      color: "#C9A96E",
      letterSpacing: "-0.5px",
    },
    navLinks: {
      display: "flex",
      gap: 4,
      alignItems: "center",
    },
    navBtn: (active) => ({
      background: active ? "rgba(201,169,110,0.12)" : "transparent",
      border: active ? "1px solid rgba(201,169,110,0.3)" : "1px solid transparent",
      color: active ? "#C9A96E" : "#888880",
      padding: "7px 16px",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: SANS,
      transition: "all 0.2s",
    }),
    cartBtn: {
      background: cart.length ? "#C9A96E" : "rgba(201,169,110,0.12)",
      border: "1px solid rgba(201,169,110,0.3)",
      color: cart.length ? "#0A0906" : "#C9A96E",
      padding: "7px 16px",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: SANS,
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      gap: 6,
    },
    hero: {
      padding: "80px 32px 60px",
      maxWidth: 900,
      margin: "0 auto",
      textAlign: "center",
    },
    heroTag: {
      display: "inline-block",
      background: "rgba(201,169,110,0.1)",
      border: "1px solid rgba(201,169,110,0.25)",
      color: "#C9A96E",
      fontSize: 11,
      letterSpacing: 3,
      textTransform: "uppercase",
      padding: "5px 14px",
      borderRadius: 20,
      marginBottom: 24,
    },
    heroTitle: {
      fontFamily: FONT,
      fontSize: "clamp(36px, 5vw, 64px)",
      fontWeight: 700,
      lineHeight: 1.1,
      color: "#F0E8D8",
      margin: "0 0 20px",
    },
    heroSub: {
      fontSize: 17,
      color: "#888880",
      lineHeight: 1.6,
      margin: "0 0 40px",
      maxWidth: 540,
      marginLeft: "auto",
      marginRight: "auto",
    },
    filters: {
      display: "flex",
      gap: 8,
      justifyContent: "center",
      flexWrap: "wrap",
      marginBottom: 48,
    },
    filterBtn: (active) => ({
      background: active ? "#C9A96E" : "rgba(255,255,255,0.04)",
      border: `1px solid ${active ? "#C9A96E" : "rgba(255,255,255,0.08)"}`,
      color: active ? "#0A0906" : "#888880",
      padding: "8px 18px",
      borderRadius: 20,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: SANS,
      fontWeight: active ? 600 : 400,
      transition: "all 0.2s",
    }),
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
      gap: 20,
      padding: "0 32px 80px",
      maxWidth: 1200,
      margin: "0 auto",
    },
    card: (p) => ({
      background: "#111009",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 16,
      overflow: "hidden",
      cursor: "pointer",
      transition: "transform 0.2s, border-color 0.2s",
    }),
    cardHeader: (p) => ({
      background: p.bg,
      padding: "32px 28px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: `1px solid ${p.color}22`,
    }),
    cardEmoji: (p) => ({
      fontSize: 36,
      color: p.color,
      fontFamily: "monospace",
      lineHeight: 1,
    }),
    cardBody: {
      padding: "20px 24px 24px",
    },
    badge: (p) => ({
      background: `${p.color}20`,
      border: `1px solid ${p.color}40`,
      color: p.color,
      fontSize: 10,
      letterSpacing: 2,
      textTransform: "uppercase",
      padding: "3px 10px",
      borderRadius: 20,
    }),
    cardName: {
      fontFamily: FONT,
      fontSize: 19,
      fontWeight: 700,
      color: "#F0E8D8",
      margin: "10px 0 6px",
    },
    cardDesc: {
      fontSize: 13,
      color: "#666660",
      lineHeight: 1.5,
      marginBottom: 16,
    },
    priceRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    },
    price: {
      fontSize: 22,
      fontWeight: 700,
      color: "#C9A96E",
    },
    originalPrice: {
      fontSize: 14,
      color: "#444440",
      textDecoration: "line-through",
      marginLeft: 8,
    },
    downloads: {
      fontSize: 11,
      color: "#555550",
    },

    // Modal
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.85)",
      zIndex: 100,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    },
    modal: {
      background: "#111009",
      border: "1px solid rgba(201,169,110,0.2)",
      borderRadius: 20,
      width: "100%",
      maxWidth: 480,
      overflow: "hidden",
    },
    modalHeader: (p) => ({
      background: p.bg,
      padding: "32px",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 16,
    }),
    closeBtn: {
      background: "rgba(255,255,255,0.07)",
      border: "none",
      color: "#888",
      width: 32,
      height: 32,
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 18,
      lineHeight: "32px",
      textAlign: "center",
      flexShrink: 0,
      fontFamily: SANS,
    },
    modalBody: {
      padding: 28,
    },
    featureList: {
      listStyle: "none",
      padding: 0,
      margin: "16px 0 24px",
      display: "flex",
      flexDirection: "column",
      gap: 8,
    },
    featureItem: (p) => ({
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontSize: 14,
      color: "#A0988A",
    }),
    checkmark: (p) => ({
      width: 18,
      height: 18,
      borderRadius: "50%",
      background: `${p.color}20`,
      border: `1px solid ${p.color}50`,
      color: p.color,
      fontSize: 11,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }),
    addBtn: (p) => ({
      width: "100%",
      padding: "14px",
      background: p.color,
      border: "none",
      borderRadius: 12,
      color: "#0A0906",
      fontSize: 15,
      fontWeight: 700,
      fontFamily: SANS,
      cursor: "pointer",
    }),

    // Cart / Checkout
    page: {
      maxWidth: 560,
      margin: "0 auto",
      padding: "48px 32px 80px",
    },
    pageTitle: {
      fontFamily: FONT,
      fontSize: 32,
      fontWeight: 700,
      color: "#F0E8D8",
      marginBottom: 8,
    },
    pageSub: {
      fontSize: 14,
      color: "#666660",
      marginBottom: 32,
    },
    cartItem: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "14px 0",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
    },
    cartIcon: (p) => ({
      width: 44,
      height: 44,
      borderRadius: 10,
      background: p.bg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: p.color,
      fontSize: 20,
      fontFamily: "monospace",
      border: `1px solid ${p.color}20`,
      flexShrink: 0,
    }),
    label: {
      fontSize: 12,
      color: "#555550",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 6,
      display: "block",
    },
    input: {
      width: "100%",
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 10,
      padding: "12px 14px",
      color: "#E8E0D0",
      fontSize: 15,
      fontFamily: SANS,
      outline: "none",
      boxSizing: "border-box",
    },
    totalRow: {
      display: "flex",
      justifyContent: "space-between",
      padding: "20px 0",
      borderTop: "1px solid rgba(201,169,110,0.15)",
      marginTop: 8,
    },
    checkoutBtn: {
      width: "100%",
      padding: "16px",
      background: "linear-gradient(135deg, #C9A96E, #E8C87A)",
      border: "none",
      borderRadius: 12,
      color: "#0A0906",
      fontSize: 16,
      fontWeight: 700,
      fontFamily: SANS,
      cursor: "pointer",
      marginTop: 12,
    },

    // Delivery
    deliveryCard: {
      background: "rgba(201,169,110,0.06)",
      border: "1px solid rgba(201,169,110,0.2)",
      borderRadius: 16,
      padding: 24,
      marginBottom: 20,
    },
    emailBox: {
      background: "#0D0B07",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12,
      padding: 20,
      fontSize: 13,
      color: "#A0988A",
      lineHeight: 1.8,
      fontFamily: "monospace",
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      maxHeight: 320,
      overflowY: "auto",
    },
    sequenceRow: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "12px 0",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
    },
    dot: (active) => ({
      width: 8,
      height: 8,
      borderRadius: "50%",
      background: active ? "#C9A96E" : "#333330",
      flexShrink: 0,
    }),

    // Dashboard
    dashGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: 12,
      marginBottom: 24,
    },
    metricCard: {
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 12,
      padding: "16px 20px",
    },
    metricLabel: {
      fontSize: 11,
      color: "#555550",
      textTransform: "uppercase",
      letterSpacing: 1.5,
      marginBottom: 8,
    },
    metricValue: {
      fontSize: 26,
      fontWeight: 700,
      color: "#C9A96E",
      fontFamily: FONT,
    },
    metricSub: {
      fontSize: 11,
      color: "#444440",
      marginTop: 2,
    },

    toast: {
      position: "fixed",
      bottom: 24,
      left: "50%",
      transform: "translateX(-50%)",
      background: "#1A1710",
      border: "1px solid rgba(201,169,110,0.3)",
      color: "#C9A96E",
      padding: "10px 20px",
      borderRadius: 30,
      fontSize: 13,
      zIndex: 9999,
      whiteSpace: "nowrap",
    },
  };

  return (
    <div style={s.root}>
      {/* Nav */}
      <nav style={s.nav}>
        <span style={s.logo}>Templates.Store</span>
        <div style={s.navLinks}>
          <button style={s.navBtn(view === "store")} onClick={() => setView("store")}>Shop</button>
          <button style={s.navBtn(view === "dashboard")} onClick={() => setView("dashboard")}>Dashboard</button>
          {cart.length > 0 && (
            <button style={s.cartBtn} onClick={() => setView("checkout")}>
              <span>Cart</span>
              <span style={{ background: "#0A0906", borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{cart.length}</span>
            </button>
          )}
        </div>
      </nav>

      {/* Store view */}
      {view === "store" && (
        <>
          <div style={s.hero}>
            <div style={s.heroTag}>Premium Digital Templates</div>
            <h1 style={s.heroTitle}>Build faster.<br />Ship smarter.</h1>
            <p style={s.heroSub}>Professional templates for Notion, Figma, Webflow, and more. Instant delivery, lifetime access.</p>
            <div style={s.filters}>
              {categories.map(c => (
                <button key={c} style={s.filterBtn(filter === c)} onClick={() => setFilter(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div style={s.grid}>
            {filtered.map(p => (
              <div key={p.id} style={s.card(p)} onClick={() => setSelectedProduct(p)}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.borderColor = `${p.color}30`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}>
                <div style={s.cardHeader(p)}>
                  <div>
                    {p.badge && <span style={s.badge(p)}>{p.badge}</span>}
                    <div style={{ ...s.cardEmoji(p), marginTop: p.badge ? 10 : 0 }}>{p.emoji}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: p.color, opacity: 0.6, marginBottom: 4 }}>{p.category}</div>
                    <div style={{ fontSize: 12, color: "#555550" }}>{p.downloads.toLocaleString()} sold</div>
                  </div>
                </div>
                <div style={s.cardBody}>
                  <div style={s.cardName}>{p.name}</div>
                  <div style={s.cardDesc}>{p.description}</div>
                  <div style={s.priceRow}>
                    <div>
                      <span style={s.price}>${p.price}</span>
                      <span style={s.originalPrice}>${p.originalPrice}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "#444440" }}>
                      Save {Math.round((1 - p.price / p.originalPrice) * 100)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Dashboard view */}
      {view === "dashboard" && (
        <div style={s.page}>
          <h1 style={s.pageTitle}>Store Dashboard</h1>
          <p style={s.pageSub}>Revenue, automation, and email performance</p>
          <div style={s.dashGrid}>
            <div style={s.metricCard}>
              <div style={s.metricLabel}>Revenue (30d)</div>
              <div style={s.metricValue}>${dashboardMetric.revenue.toLocaleString()}</div>
              <div style={s.metricSub}>↑ 18% vs last month</div>
            </div>
            <div style={s.metricCard}>
              <div style={s.metricLabel}>Orders</div>
              <div style={s.metricValue}>{dashboardMetric.orders}</div>
              <div style={s.metricSub}>Avg. $47.50 / order</div>
            </div>
            <div style={s.metricCard}>
              <div style={s.metricLabel}>Email open rate</div>
              <div style={s.metricValue}>{dashboardMetric.opens}%</div>
              <div style={s.metricSub}>Industry avg: 21%</div>
            </div>
            <div style={s.metricCard}>
              <div style={s.metricLabel}>Conversion</div>
              <div style={s.metricValue}>{dashboardMetric.conversions}%</div>
              <div style={s.metricSub}>From email clicks</div>
            </div>
          </div>

          <div style={{ marginBottom: 8, fontSize: 13, color: "#C9A96E", letterSpacing: 1, textTransform: "uppercase" }}>Email Automation Sequences</div>
          <div style={{ background: "#0D0B07", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "4px 20px", marginBottom: 24 }}>
            {EMAIL_SEQUENCES.map(seq => (
              <div key={seq.id} style={s.sequenceRow}>
                <div style={s.dot(seq.status === "active")} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, color: "#D0C8B8" }}>{seq.name}</div>
                  <div style={{ fontSize: 12, color: "#555550" }}>Sends {seq.delay} after purchase</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, color: "#C9A96E", fontWeight: 600 }}>{seq.opens}</div>
                  <div style={{ fontSize: 11, color: "#555550" }}>open rate</div>
                </div>
                <div style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: seq.status === "active" ? "rgba(201,169,110,0.1)" : "rgba(255,255,255,0.04)", color: seq.status === "active" ? "#C9A96E" : "#555550", border: `1px solid ${seq.status === "active" ? "rgba(201,169,110,0.25)" : "rgba(255,255,255,0.06)"}` }}>
                  {seq.status}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginBottom: 8, fontSize: 13, color: "#C9A96E", letterSpacing: 1, textTransform: "uppercase" }}>Top Products (30 days)</div>
          <div style={{ background: "#0D0B07", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "4px 20px" }}>
            {PRODUCTS.slice(0, 4).map((p, i) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: p.bg, display: "flex", alignItems: "center", justifyContent: "center", color: p.color, fontSize: 16, fontFamily: "monospace", border: `1px solid ${p.color}20`, flexShrink: 0 }}>{p.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#D0C8B8" }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: "#555550" }}>{p.downloads.toLocaleString()} downloads</div>
                </div>
                <div style={{ fontSize: 14, color: "#C9A96E", fontWeight: 600 }}>${(p.price * Math.floor(p.downloads * 0.03)).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Checkout view */}
      {view === "checkout" && !orderComplete && (
        <div style={s.page}>
          <h1 style={s.pageTitle}>Checkout</h1>
          <p style={s.pageSub}>Your templates will be delivered instantly</p>

          <div>
            {cart.map(p => (
              <div key={p.id} style={s.cartItem}>
                <div style={s.cartIcon(p)}>{p.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, color: "#D0C8B8", fontWeight: 500 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: "#555550" }}>{p.category} Template</div>
                </div>
                <div style={{ fontSize: 16, color: "#C9A96E", fontWeight: 700 }}>${p.price}</div>
                <button onClick={() => setCart(c => c.filter(x => x.id !== p.id))} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 18 }}>×</button>
              </div>
            ))}
          </div>

          <div style={s.totalRow}>
            <div style={{ fontSize: 14, color: "#888880" }}>Total</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#C9A96E" }}>${cartTotal}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 24 }}>
            <div>
              <label style={s.label}>Your Name</label>
              <input style={s.input} placeholder="Alex Johnson" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label style={s.label}>Email Address</label>
              <input style={s.input} type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          <button
            style={{ ...s.checkoutBtn, opacity: (!name || !email || aiLoading) ? 0.5 : 1 }}
            disabled={!name || !email || aiLoading}
            onClick={handleCheckout}
          >
            {aiLoading ? "Processing & Generating Email…" : `Complete Purchase · $${cartTotal}`}
          </button>
          <p style={{ fontSize: 12, color: "#444440", textAlign: "center", marginTop: 12 }}>
            Instant delivery via email · Lifetime access
          </p>
        </div>
      )}

      {/* Delivery / Post-purchase */}
      {view === "delivery" && (
        <div style={s.page}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✓</div>
            <h1 style={{ ...s.pageTitle, textAlign: "center" }}>Order Complete!</h1>
            <p style={{ ...s.pageSub, textAlign: "center" }}>AI-generated delivery email sent to {email}</p>
          </div>

          <div style={{ marginBottom: 8, fontSize: 13, color: "#C9A96E", letterSpacing: 1, textTransform: "uppercase" }}>
            AI-Generated Delivery Email
          </div>
          {aiLoading && (
            <div style={{ padding: 20, textAlign: "center", color: "#555550", fontSize: 13 }}>
              Generating personalized email with Claude…
            </div>
          )}
          {aiEmail && (
            <div style={{ ...s.deliveryCard, marginBottom: 24 }}>
              <div style={s.emailBox}>{aiEmail}</div>
            </div>
          )}

          <div style={{ marginBottom: 8, fontSize: 13, color: "#C9A96E", letterSpacing: 1, textTransform: "uppercase" }}>
            Automated Follow-up Sequences
          </div>
          <div style={{ background: "#0D0B07", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "4px 20px", marginBottom: 32 }}>
            {EMAIL_SEQUENCES.map((seq, i) => (
              <div key={seq.id} style={{ ...s.sequenceRow, borderBottom: i < EMAIL_SEQUENCES.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                <div style={{ ...s.dot(true), background: i === 0 ? "#4CAF50" : "#C9A96E" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, color: "#D0C8B8" }}>{seq.name}</div>
                  <div style={{ fontSize: 12, color: "#555550" }}>Queued · {seq.delay} after purchase</div>
                </div>
                <div style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: i === 0 ? "rgba(76,175,80,0.1)" : "rgba(201,169,110,0.1)", color: i === 0 ? "#4CAF50" : "#C9A96E", border: `1px solid ${i === 0 ? "rgba(76,175,80,0.25)" : "rgba(201,169,110,0.25)"}` }}>
                  {i === 0 ? "sent" : "queued"}
                </div>
              </div>
            ))}
          </div>

          <button style={{ ...s.checkoutBtn, background: "rgba(201,169,110,0.1)", border: "1px solid rgba(201,169,110,0.3)", color: "#C9A96E" }}
            onClick={() => { setCart([]); setView("store"); setOrderComplete(false); setAiEmail(""); setEmail(""); setName(""); }}>
            Continue Shopping
          </button>
        </div>
      )}

      {/* Product Modal */}
      {selectedProduct && (
        <div style={s.overlay} onClick={() => setSelectedProduct(null)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <div style={s.modalHeader(selectedProduct)}>
              <div>
                {selectedProduct.badge && (
                  <span style={{ ...s.badge(selectedProduct), fontSize: 10 }}>{selectedProduct.badge}</span>
                )}
                <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: "#F0E8D8", marginTop: 10 }}>
                  {selectedProduct.name}
                </div>
                <div style={{ fontSize: 13, color: "#666660", marginTop: 4 }}>{selectedProduct.category} Template</div>
              </div>
              <button style={s.closeBtn} onClick={() => setSelectedProduct(null)}>×</button>
            </div>
            <div style={s.modalBody}>
              <p style={{ fontSize: 14, color: "#888880", lineHeight: 1.6, margin: "0 0 4px" }}>{selectedProduct.description}</p>
              <ul style={s.featureList}>
                {selectedProduct.features.map(f => (
                  <li key={f} style={s.featureItem(selectedProduct)}>
                    <div style={s.checkmark(selectedProduct)}>✓</div>
                    {f}
                  </li>
                ))}
              </ul>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <span style={{ fontSize: 28, fontWeight: 700, color: "#C9A96E" }}>${selectedProduct.price}</span>
                  <span style={{ fontSize: 14, color: "#444440", textDecoration: "line-through", marginLeft: 8 }}>${selectedProduct.originalPrice}</span>
                </div>
                <div style={{ fontSize: 12, color: "#555550" }}>{selectedProduct.downloads.toLocaleString()} downloads</div>
              </div>
              <button style={s.addBtn(selectedProduct)} onClick={() => addToCart(selectedProduct)}>
                Add to Cart — ${selectedProduct.price}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={s.toast}>{toast}</div>}
    </div>
  );
}
