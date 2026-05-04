"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

const STATIC_PRODUCTS = [
  {
    id:"1", name:"Vitamin C Serum", sub:"Brightening Formula", price:45, tag:"New", rating:4.9, reviews:189, color:"#d4a574", colorRgb:"212,165,116",
    img:"https://i.pinimg.com/736x/b3/00/b1/b300b1a6ca91e0786a50cbd54d3ee129.jpg",
    description:"A potent 20% Vitamin C complex fused with Ferulic Acid and Vitamin E. Neutralises free radicals, fades dark spots, and delivers a lit-from-within luminosity.",
    ingredients:["Ascorbic Acid 20%","Ferulic Acid","Vitamin E","Hyaluronic Acid","Niacinamide"],
    skinTypes:[{type:"Oily Skin",pct:40,note:"Controls sebum while brightening"},{type:"Combination",pct:50,note:"Balances T-zone evenly"},{type:"Normal",pct:80,note:"Works beautifully with minimal adjustment"},{type:"Dry Skin",pct:90,note:"Layer over a hydrating toner"},{type:"Sensitive",pct:65,note:"Patch test first; start every other day"}],
    howToUse:"Apply 3–4 drops onto cleansed skin every morning. Allow 60 seconds to absorb before moisturiser and SPF.",
    size:"30ml", benefits:["Brightens dark spots","Boosts collagen","Antioxidant protection","Evens skin tone"],
    variants:["30ml — ₹45","60ml — ₹82","Travel 10ml — ₹18"],
  },
  {
    id:"2", name:"Aloe Vera Gel", sub:"Deep Hydration", price:20, tag:"Bestseller", rating:4.8, reviews:234, color:"#7aab8a", colorRgb:"122,171,138",
    img:"https://i.pinimg.com/736x/cb/a1/46/cba1461b68674539ca46e2c31746c071.jpg",
    description:"Pure 99% aloe vera gel cold-processed from sustainably farmed plants. A feather-light, soothing layer of hydration that calms redness and locks moisture.",
    ingredients:["Aloe Barbadensis 99%","Panthenol","Allantoin","Green Tea Extract","Glycerin"],
    skinTypes:[{type:"Oily Skin",pct:99,note:"Zero greasiness; mattifies"},{type:"Combination",pct:97,note:"Perfect for balancing"},{type:"Normal",pct:95,note:"Great everyday refresher"},{type:"Dry Skin",pct:85,note:"Layer under richer moisturiser"},{type:"Sensitive",pct:98,note:"Ultra-gentle; calms flare-ups"}],
    howToUse:"Apply a thin layer to face and neck as a serum step or light moisturiser. Morning and night.",
    size:"150ml", benefits:["Deep hydration","Calms redness","Zero residue","Soothing relief"],
    variants:["150ml — ₹20","300ml — ₹34","Mini 50ml — ₹10"],
  },
  {
    id:"3", name:"Rose Petal Toner", sub:"Balancing & Calming", price:25, tag:"Limited", rating:4.9, reviews:156, color:"#c97b7b", colorRgb:"201,123,123",
    img:"https://i.pinimg.com/736x/cc/f4/3e/ccf43e2a3d30c26f6d58ebeeb6582522.jpg",
    description:"Steam-distilled Bulgarian rose water blended with witch hazel and ceramides. Tightens pores, restores pH, and leaves a subtle floral veil all day.",
    ingredients:["Rosa Damascena Water","Witch Hazel","Ceramide NP","Glycerin","Hyaluronic Acid"],
    skinTypes:[{type:"Oily Skin",pct:94,note:"Minimises pores"},{type:"Combination",pct:96,note:"Rebalances pH"},{type:"Normal",pct:97,note:"Refreshing daily use"},{type:"Dry Skin",pct:88,note:"Add facial oil after"},{type:"Sensitive",pct:93,note:"Alcohol-free; gentle"}],
    howToUse:"After cleansing, pour onto a cotton pad or press gently into skin. Follow with serum.",
    size:"200ml", benefits:["Pore tightening","pH balance","Floral hydration","Soothing calm"],
    variants:["200ml — ₹25","400ml — ₹44","Mist Spray 100ml — ₹16"],
  },
  {
    id:"4", name:"SPF 50 Sunscreen", sub:"UV Protection", price:30, tag:"Popular", rating:4.7, reviews:312, color:"#e8c06a", colorRgb:"232,192,106",
    img:"https://i.pinimg.com/736x/a3/e5/15/a3e515f5405557d49bfa3d4216b85a45.jpg",
    description:"Broad-spectrum SPF 50+ PA++++ with mineral-chemical hybrid filters. Zero white cast on all skin tones, Blue Light Shield technology included.",
    ingredients:["Zinc Oxide 12%","Tinosorb M","Niacinamide","Vitamin E","Centella Asiatica"],
    skinTypes:[{type:"Oily Skin",pct:95,note:"Mattifying finish"},{type:"Combination",pct:93,note:"Lightweight across zones"},{type:"Normal",pct:97,note:"Great makeup base"},{type:"Dry Skin",pct:89,note:"Comfortable dewy finish"},{type:"Sensitive",pct:91,note:"Mineral-forward formula"}],
    howToUse:"Apply generously as the final morning step. Reapply every 2 hours in direct sun.",
    size:"50ml", benefits:["SPF 50+ PA++++","No white cast","Blue light shield","Antioxidant boost"],
    variants:["50ml — ₹30","100ml — ₹54","SPF 30 version — ₹22"],
  },
];

const WORDS = ["Radiance","Renewal","Clarity","Ritual","Luminance"];

interface CartItem { id:string; name:string; price:number; img:string; qty:number; }
const API = "http://localhost:5000/api";

export default function AalvoraPage() {
  const router = useRouter();
  const [wordIdx, setWordIdx] = useState(0);
  const [wordPhase, setWordPhase] = useState<"in"|"out">("in");
  const [revealed, setRevealed] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState("");
  const [email, setEmail] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [user, setUser] = useState<{firstName:string;email:string;role:string}|null>(null);
  const [detail, setDetail] = useState<any|null>(null);
  const [selVar, setSelVar] = useState(0);
  const [yr] = useState(new Date().getFullYear());

  const heroMountRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const revealRefs = useRef<HTMLElement[]>([]);
  const threeAnimId = useRef<number>(0);

  // ── Cycling word ──
  useEffect(() => {
    const id = setInterval(() => {
      setWordPhase("out");
      setTimeout(() => { setWordIdx(i=>(i+1)%WORDS.length); setWordPhase("in"); }, 500);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  // ── Three.js skincare hero ──
  useEffect(() => {
    let THREE: any, renderer: any, scene: any, camera: any, clock: any;
    let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
    let meshes: any[] = [];

    const onMouse = (e: MouseEvent) => {
      const el = heroMountRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      mouseX = ((e.clientX-r.left)/r.width - 0.5)*2;
      mouseY = -(((e.clientY-r.top)/r.height) - 0.5)*2;
    };
    window.addEventListener("mousemove", onMouse);

    const init = async () => {
      const mod = await import("three");
      THREE = mod;
      const el = heroMountRef.current;
      if (!el) return;

      renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
      renderer.setSize(el.offsetWidth, el.offsetHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.3;
      el.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x03060d, 0.038);
      camera = new THREE.PerspectiveCamera(52, el.offsetWidth/el.offsetHeight, 0.1, 200);
      camera.position.set(0,0,14);
      clock = new THREE.Clock();

      // ── LIGHTS ──
      scene.add(new THREE.AmbientLight(0xffeedd, 0.12));
      const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.2);
      sunLight.position.set(5, 8, 5);
      scene.add(sunLight);
      const gold = new THREE.PointLight(0xd4a574, 5, 28);
      gold.position.set(5, 4, 8);
      scene.add(gold);
      const rose = new THREE.PointLight(0xc97b7b, 3, 22);
      rose.position.set(-6, -2, 5);
      scene.add(rose);
      const sage = new THREE.PointLight(0x7aab8a, 2.5, 20);
      sage.position.set(0, 7, -3);
      scene.add(sage);
      const blueRim = new THREE.PointLight(0x4a7fa5, 1.8, 25);
      blueRim.position.set(-4, -8, -6);
      scene.add(blueRim);

      // ── MATERIAL HELPERS ──
      const dropMat = (color:number) => new THREE.MeshPhysicalMaterial({
        color, roughness:0.0, metalness:0.0,
        transmission:0.95, thickness:2.2, ior:1.45,
        transparent:true, opacity:0.92,
        envMapIntensity:1.5, clearcoat:1, clearcoatRoughness:0.05,
      });
      const petalMat = (color:number) => new THREE.MeshPhysicalMaterial({
        color, roughness:0.35, metalness:0.0,
        transparent:true, opacity:0.82, side:THREE.DoubleSide,
        clearcoat:0.4, clearcoatRoughness:0.2,
      });
      const goldMat = new THREE.MeshPhysicalMaterial({
        color:0xd4a574, roughness:0.08, metalness:0.92,
        clearcoat:0.8, clearcoatRoughness:0.05,
      });
      const crystalMat = (color:number) => new THREE.MeshPhysicalMaterial({
        color, roughness:0.0, metalness:0.02,
        transmission:0.98, thickness:3.0, ior:1.72,
        transparent:true, opacity:0.94, envMapIntensity:2.2,
      });

      // ─────────────────────────────────────────
      // SKINCARE-THEMED OBJECTS
      // ─────────────────────────────────────────

      // 1. LARGE SERUM DROP — centre hero (teardrop = sphere + cone merge via lathe)
      const dropPts: any[] = [];
      for (let i=0; i<=32; i++) {
        const t = i/32;
        const y = t*4.0 - 0.5;
        let r = 0;
        if (t < 0.65) { r = 1.3 * Math.sin(Math.PI * t/0.65); }
        else { r = 1.3 * Math.sin(Math.PI * 0.65/0.65) * (1-(t-0.65)/0.35); }
        dropPts.push(new THREE.Vector2(r, y));
      }
      const dropGeo = new THREE.LatheGeometry(dropPts, 64);
      const drop1 = new THREE.Mesh(dropGeo, dropMat(0xd4a574));
      drop1.position.set(-4.5, 1.2, 0);
      drop1.scale.setScalar(0.85);
      scene.add(drop1);
      meshes.push({ mesh:drop1, ry:0.006, rx:0.002, floatAmp:0.18, floatSpd:0.65, phase:0 });

      // 2. MEDIUM DROP — rose tinted, right side
      const drop2 = new THREE.Mesh(dropGeo, dropMat(0xc97b7b));
      drop2.position.set(4.8, -1.0, -1.5);
      drop2.scale.setScalar(0.62);
      scene.add(drop2);
      meshes.push({ mesh:drop2, ry:-0.007, rx:0.003, floatAmp:0.25, floatSpd:0.8, phase:1.8 });

      // 3. SMALL DROPS scattered (water droplets feel)
      [
        { pos:[-6.5, -2.2, -2], scale:0.35, color:0x7aab8a, phase:3.2 },
        { pos:[ 3.0,  3.5, -3], scale:0.28, color:0xe8c06a, phase:0.9 },
        { pos:[-2.5,  4.0, -4], scale:0.22, color:0xd4a574, phase:2.1 },
        { pos:[ 6.0,  3.0, -5], scale:0.30, color:0xc97b7b, phase:4.0 },
      ].forEach(({ pos, scale, color, phase }) => {
        const m = new THREE.Mesh(dropGeo, dropMat(color));
        m.position.set(...pos as [number,number,number]);
        m.scale.setScalar(scale);
        scene.add(m);
        meshes.push({ mesh:m, ry:0.005, rx:0.004, floatAmp:0.3, floatSpd:0.5+Math.random()*0.5, phase });
      });

      // 4. LEAF SHAPE — Aloe / Botanical feel (flat spline petal)
      const leafShape = new THREE.Shape();
      leafShape.moveTo(0,0);
      leafShape.bezierCurveTo(-0.6,0.8,-0.8,2.0,0,3.0);
      leafShape.bezierCurveTo(0.8,2.0,0.6,0.8,0,0);
      const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth:0.1, bevelEnabled:true, bevelSize:0.04, bevelThickness:0.04, bevelSegments:4 });
      const leaf1 = new THREE.Mesh(leafGeo, petalMat(0x7aab8a));
      leaf1.position.set(5.5, 2.5, -2);
      leaf1.rotation.z = -0.4;
      scene.add(leaf1);
      meshes.push({ mesh:leaf1, ry:0.004, rx:0.002, floatAmp:0.2, floatSpd:0.55, phase:1.5 });

      const leaf2 = new THREE.Mesh(leafGeo, petalMat(0x5e9470));
      leaf2.position.set(-5.8, 3.2, -3.5);
      leaf2.rotation.z = 1.1;
      leaf2.scale.setScalar(0.75);
      scene.add(leaf2);
      meshes.push({ mesh:leaf2, ry:-0.003, rx:0.003, floatAmp:0.22, floatSpd:0.6, phase:2.8 });

      const leaf3 = new THREE.Mesh(leafGeo, petalMat(0x7aab8a));
      leaf3.position.set(2.5, -4.2, -3);
      leaf3.rotation.z = 2.5;
      leaf3.scale.setScalar(0.6);
      scene.add(leaf3);
      meshes.push({ mesh:leaf3, ry:0.005, rx:-0.002, floatAmp:0.18, floatSpd:0.72, phase:0.5 });

      // 5. ROSE PETAL — soft curved petal (bezier extrude)
      const petalShape = new THREE.Shape();
      petalShape.moveTo(0,0);
      petalShape.bezierCurveTo(-1.0,0.5,-1.2,2.0,-0.3,2.8);
      petalShape.bezierCurveTo(0.2,3.2,0.8,3.0,1.0,2.5);
      petalShape.bezierCurveTo(1.4,1.8,0.9,0.4,0,0);
      const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth:0.06, bevelEnabled:true, bevelSize:0.03, bevelThickness:0.03, bevelSegments:3 });

      [ { pos:[-3.5,-3.0,-1.5], rz:0.5,  scale:0.55 },
        { pos:[ 1.5,-3.8,-2.5], rz:-0.8, scale:0.48 },
        { pos:[-1.0, 4.5,-4.0], rz:1.8,  scale:0.42 },
      ].forEach(({ pos, rz, scale }) => {
        const m = new THREE.Mesh(petalGeo, petalMat(0xc97b7b));
        m.position.set(...pos as [number,number,number]);
        m.rotation.z = rz;
        m.scale.setScalar(scale);
        scene.add(m);
        meshes.push({ mesh:m, ry:0.004, rx:0.003, floatAmp:0.28, floatSpd:0.45+Math.random()*0.4, phase:Math.random()*5 });
      });

      // 6. MOLECULAR RING — Hyaluronic acid / ingredient ring
      const ringGeo = new THREE.TorusGeometry(1.6, 0.06, 12, 90);
      const ring1 = new THREE.Mesh(ringGeo, goldMat);
      ring1.position.set(0, 0, -8);
      ring1.rotation.x = Math.PI/4;
      scene.add(ring1);
      meshes.push({ mesh:ring1, ry:0.008, rx:0.003, floatAmp:0.05, floatSpd:0.3, phase:0 });

      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.2,0.04,10,80), goldMat);
      ring2.position.set(0, 0, -8);
      ring2.rotation.x = -Math.PI/5;
      ring2.rotation.z = Math.PI/6;
      scene.add(ring2);
      meshes.push({ mesh:ring2, ry:-0.006, rx:0.004, floatAmp:0.05, floatSpd:0.3, phase:1 });

      // 7. SPHERE ORBS — serum bubbles
      const sphGeo = new THREE.SphereGeometry(1, 64, 64);
      [
        { pos:[ 7.5, 0.5, -4], scale:0.5,  color:0xd4a574 },
        { pos:[-7.0, 1.8, -5], scale:0.42, color:0xe8c06a },
        { pos:[ 0.5, 5.5, -6], scale:0.38, color:0x7aab8a },
        { pos:[-1.5,-5.0, -4], scale:0.44, color:0xc97b7b },
      ].forEach(({ pos, scale, color }) => {
        const m = new THREE.Mesh(sphGeo, crystalMat(color));
        m.position.set(...pos as [number,number,number]);
        m.scale.setScalar(scale);
        scene.add(m);
        meshes.push({ mesh:m, ry:0.005, rx:0.003, floatAmp:0.35, floatSpd:0.4+Math.random()*0.5, phase:Math.random()*6 });
      });

      // 8. GOLD ATOM NODE (small molecule node dots)
      const nodeGeo = new THREE.SphereGeometry(0.12, 16, 16);
      const nodeMat = new THREE.MeshPhysicalMaterial({ color:0xd4a574, roughness:0.05, metalness:0.95, clearcoat:1 });
      const nodePositions = [
        [0,0,-8],[1.6*Math.cos(0),1.6*Math.sin(0),-8],[1.6*Math.cos(2),1.6*Math.sin(2),-8],
        [1.6*Math.cos(4),1.6*Math.sin(4),-8],[2.2*Math.cos(1),2.2*Math.sin(1),-8],
        [2.2*Math.cos(3),2.2*Math.sin(3),-8],[2.2*Math.cos(5),2.2*Math.sin(5),-8],
      ];
      nodePositions.forEach(([x,y,z]) => {
        const n = new THREE.Mesh(nodeGeo, nodeMat);
        n.position.set(x,y,z);
        scene.add(n);
        meshes.push({ mesh:n, ry:0.008, rx:0.003, floatAmp:0.05, floatSpd:0.3, phase:0 });
      });

      // ── PARTICLES: pollen / mist ──
      const pCount = 2200;
      const pPos = new Float32Array(pCount*3);
      const pCol = new Float32Array(pCount*3);
      const palette = [
        new THREE.Color(0xd4a574), new THREE.Color(0xc97b7b),
        new THREE.Color(0x7aab8a), new THREE.Color(0xe8c06a),
        new THREE.Color(0xfff8f0),
      ];
      for (let i=0; i<pCount; i++) {
        const r = 6 + Math.random()*14;
        const th = Math.random()*Math.PI*2;
        const ph = Math.acos(2*Math.random()-1);
        pPos[i*3]   = r*Math.sin(ph)*Math.cos(th);
        pPos[i*3+1] = r*Math.sin(ph)*Math.sin(th)*0.55;
        pPos[i*3+2] = r*Math.cos(ph) - 4;
        const c = palette[Math.floor(Math.random()*palette.length)];
        pCol[i*3]=c.r; pCol[i*3+1]=c.g; pCol[i*3+2]=c.b;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos,3));
      pGeo.setAttribute("color",    new THREE.BufferAttribute(pCol,3));
      const pMat = new THREE.PointsMaterial({
        size:0.055, vertexColors:true, transparent:true, opacity:0.65,
        sizeAttenuation:true, depthWrite:false, blending:THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(pGeo, pMat);
      scene.add(pts);

      // ── RESIZE ──
      const onResize = () => {
        if (!el) return;
        camera.aspect = el.offsetWidth/el.offsetHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(el.offsetWidth, el.offsetHeight);
      };
      window.addEventListener("resize", onResize);

      // ── ANIMATE ──
      const animate = () => {
        threeAnimId.current = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        targetX += (mouseX-targetX)*0.035;
        targetY += (mouseY-targetY)*0.035;
        camera.position.x = targetX*1.6;
        camera.position.y = targetY*1.0;
        camera.lookAt(0,0,0);

        meshes.forEach(({ mesh, ry, rx, floatAmp, floatSpd, phase }) => {
          mesh.rotation.y += ry;
          mesh.rotation.x += rx * 0.3;
          mesh.position.y += Math.sin(t*floatSpd + phase) * floatAmp * 0.014;
        });

        pts.rotation.y = t*0.018;
        pts.rotation.x = Math.sin(t*0.03)*0.06;

        gold.position.x = Math.cos(t*0.25)*8;
        gold.position.z = Math.sin(t*0.25)*8 + 5;
        rose.position.x = Math.cos(t*0.18+2)*-7;
        rose.position.z = Math.sin(t*0.18+2)*5;

        renderer.render(scene, camera);
      };
      animate();
      setTimeout(() => setRevealed(true), 350);
    };

    init();
    return () => {
      cancelAnimationFrame(threeAnimId.current);
      window.removeEventListener("mousemove", onMouse);
      if (renderer && heroMountRef.current) {
        try { heroMountRef.current.removeChild(renderer.domElement); } catch {}
        renderer.dispose();
      }
    };
  }, []);

  // ── scroll, auth, cart, reveal observers ──
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => {
    const s = localStorage.getItem("aalvora_user"), t = localStorage.getItem("aalvora_token");
    if (s && t) { try { setUser(JSON.parse(s)); } catch {} }
  }, []);

  // ── Fetch & merge products: static always shown, DB products appended ──
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res  = await fetch(`${API}/products`);
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          // Map backend fields to the shape the UI expects
          const dbProducts = data.map((p: any) => ({
            ...p,
            id:          p._id,
            sub:         p.sub         || "Natural Formula",
            tag:         p.tag         || "New",
            rating:      p.rating      || 4.5,
            reviews:     p.reviews     || 0,
            color:       p.color       || "#c97b7b",
            img:         p.image,           // backend field name is 'image'
            description: p.description || "No description available.",
            ingredients: p.ingredients?.length  ? p.ingredients  : ["Natural Extracts"],
            skinTypes:   p.skinTypes?.length    ? p.skinTypes    : [{ type: "All Skin Types", pct: 95, note: "Gentle for everyone" }],
            howToUse:    p.howToUse    || "Apply to cleansed skin morning and night.",
            size:        p.size        || "30ml",
            benefits:    p.benefits?.length     ? p.benefits     : ["Nourishing", "Hydrating"],
            variants:    p.variants?.length     ? p.variants     : [`${p.size || "30ml"} — ₹${p.price}`],
          }));

          // Always show static products first, then admin-added ones
          setProducts([...STATIC_PRODUCTS, ...dbProducts]);
        } else {
          // No DB products — show only the static ones
          setProducts(STATIC_PRODUCTS);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
        // Network error — fall back to static only
        setProducts(STATIC_PRODUCTS);
      }
    };
    fetchProducts();
  }, []);
  useEffect(() => {
    const ro = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting) e.target.classList.add("is-visible"); }), {threshold:0.1});
    revealRefs.current.forEach(el => el && ro.observe(el));
    const po = new IntersectionObserver(es => {
      es.forEach(e => { if(e.isIntersecting) e.target.querySelectorAll(".pg-card").forEach((c,i) => setTimeout(() => c.classList.add("in"), i*110)); });
    }, {threshold:0.1});
    if (gridRef.current) po.observe(gridRef.current);
    return () => { ro.disconnect(); po.disconnect(); };
  }, []);

  const addToCart = async (p: any, vp?: number, vn?: string) => {
    const price = vp || p.price, name = vn ? `${p.name} - ${vn}` : p.name;
    setCart(prev => { const ex = prev.find(i => i.id===`${p.id}-${vn}`); if(ex) return prev.map(i => i.id===`${p.id}-${vn}` ? {...i,qty:i.qty+1} : i); return [...prev,{id:`${p.id}-${vn}`,name,price,img:p.img,qty:1}]; });
    setToast(`${name} added ✓`); setTimeout(() => setToast(""), 2400);
    try { await fetch(`${API}/cart`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId:p.id,name,price,img:p.img})}); } catch {}
  };
  const removeFromCart = async (id:string) => {
    setCart(p => p.filter(i => i.id!==id));
    try { await fetch(`${API}/cart/${id}`,{method:"DELETE"}); } catch {}
  };
  const logout = async () => {
    localStorage.removeItem("aalvora_user"); localStorage.removeItem("aalvora_token");
    setUser(null); setCart([]);
    try { await fetch(`${API}/cart`,{method:"DELETE"}); } catch {}
    setToast("Logged out"); setTimeout(() => setToast(""), 2400);
  };
  const addR = (el: HTMLElement|null) => { if(el && !revealRefs.current.includes(el)) revealRefs.current.push(el); };
  const openD = (p: any) => { setDetail(p); setSelVar(0); document.body.style.overflow="hidden"; };
  const closeD = () => { setDetail(null); document.body.style.overflow=""; };

  const total = cart.reduce((s,i) => s+i.price*i.qty, 0);
  const count = cart.reduce((s,i) => s+i.qty, 0);

  return (
    <>
      <style>{CSS}</style>

      {/* ── MODAL ── */}
      {detail && (
        <div className="modal-veil" onClick={closeD}>
          <div className="modal-panel" onClick={e=>e.stopPropagation()}>
            <button className="modal-close" onClick={closeD}>✕</button>
            <div className="modal-left">
              <div className="modal-img-wrap">
                <img src={detail.img} alt={detail.name} className="modal-img"/>
                <div className="modal-img-glow" style={{background:`radial-gradient(circle at 50% 80%,${detail.color}55,transparent 65%)`}}/>
                <span className="modal-tag">{detail.tag}</span>
              </div>
              <div className="modal-variants">
                {(detail.variants || []).map((v: string, i: number) => (
                  <button key={i} className={`variant-btn ${selVar===i?"var-active":""}`}
                    style={selVar===i?{borderColor:detail.color,color:detail.color}:{}} onClick={() => setSelVar(i)}>{v}</button>
                ))}
              </div>
            </div>
            <div className="modal-right">
              <div className="m-pill" style={{background:`${detail.color}20`,color:detail.color}}>{detail.sub}</div>
              <h2 className="m-name serif">{detail.name}</h2>
              <div className="m-meta">
                <span className="m-price serif" style={{color:detail.color}}>₹{detail.price}</span>
                <span className="m-stars">{"★".repeat(Math.floor(detail.rating))} <em>{detail.rating} ({detail.reviews})</em></span>
              </div>
              <p className="m-desc">{detail.description}</p>
              <div className="m-benefits">{(detail.benefits || []).map((b: string)=><span key={b} className="m-chip" style={{borderColor:`${detail.color}50`,color:detail.color}}>✦ {b}</span>)}</div>
              <div className="skin-sec">
                <h4 className="skin-ttl">Skin Compatibility</h4>
                {(detail.skinTypes || []).map((s: any)=>(
                  <div key={s.type} className="skin-row">
                    <div className="skin-lr"><span className="skin-t">{s.type}</span><span className="skin-p" style={{color:detail.color}}>{s.pct}%</span></div>
                    <div className="skin-track"><div className="skin-fill" style={{"--pct":`${s.pct}%`,"--c":detail.color} as React.CSSProperties}/></div>
                    <div className="skin-note">{s.note}</div>
                  </div>
                ))}
              </div>
              <div className="m-how"><h4 className="skin-ttl">How to Use</h4><p className="m-how-t">{detail.howToUse}</p></div>
              <div className="m-ingr"><h4 className="skin-ttl" style={{marginBottom:10}}>Key Ingredients</h4><div className="ingr-list">{(detail.ingredients || []).map((i: string)=><span key={i} className="ingr-chip">{i}</span>)}</div></div>
              <div className="m-actions">
                <button className="m-add" style={{background:detail.color}} onClick={() => {
                  const vp = parseInt(detail.variants[selVar]?.split("₹")[1]) || detail.price;
                  addToCart(detail, vp, detail.variants[selVar]); closeD();
                }}>Add to Cart — ₹{parseInt(detail.variants[selVar]?.split("₹")[1]) || detail.price}</button>
                <button className="m-wish">♡</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CART ── */}
      <div className={`cart-veil ${cartOpen?"open":""}`} onClick={() => setCartOpen(false)}/>
      <aside className={`cart-drawer ${cartOpen?"open":""}`}>
        <div className="cart-head"><span className="serif" style={{fontSize:28,fontWeight:300,color:"#0d1b2e"}}>Your Ritual</span><button className="cart-x" onClick={() => setCartOpen(false)}>✕</button></div>
        {cart.length===0 ? <div style={{textAlign:"center",padding:"60px 0"}}><p className="serif" style={{fontSize:22,color:"#8a8f9a",fontStyle:"italic"}}>Your cart is beautifully empty</p></div>
          : <><div className="cart-items">{cart.map(item=>(
              <div key={item.id} className="ci">
                <img className="ci-img" src={item.img} alt={item.name}/>
                <div className="ci-info"><div className="ci-name">{item.name}</div><div style={{fontSize:11,color:"#8a8f9a",margin:"3px 0"}}>Qty: {item.qty}</div><div className="serif" style={{fontSize:18,color:"#c97b7b"}}>₹{(item.price*item.qty).toFixed(2)}</div></div>
                <button className="ci-rm" onClick={() => removeFromCart(item.id)}>✕</button>
              </div>
            ))}</div>
            <div className="cart-foot">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:22}}>
                <span style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",color:"#8a8f9a"}}>Total</span>
                <span className="serif" style={{fontSize:34,color:"#0d1b2e"}}>₹{total.toFixed(2)}</span>
              </div>
              <button className="btn-checkout" onClick={() => router.push("/cart")}>Proceed to Checkout</button>
            </div></>}
      </aside>

      <div className={`toast ${toast?"show":""}`}>{toast}</div>

      {/* ── NAV ── */}
      <nav className={`nav ${scrolled?"nav-scrolled":""}`}>
        <div className="nav-links"><a href="#products">Shop</a><a href="#rituals">Rituals</a><a href="#about">About</a></div>
        <div className="nav-logo serif">Aalvora</div>
        <div className="nav-right">
          <button className="btn-cart" onClick={() => setCartOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            {count>0 && <span className="cart-dot">{count}</span>}
          </button>
          {user ? <div className="user-menu">
                    <span className="user-name">Hi, {user.firstName}</span>
                    {user.role === 'admin' && (
                      <button className="btn-admin" onClick={() => router.push("/adminpanel")} style={{fontSize: 10, marginRight: 10, color: '#e8a4a0', border: '1px solid #e8a4a0', padding: '4px 8px', borderRadius: 4}}>Admin</button>
                    )}
                    <button className="btn-logout" onClick={logout}>Logout</button>
                  </div>
                : <button className="btn-login" onClick={() => router.push("/login")}>Login</button>}
        </div>
      </nav>

      {/* ══════════════════════════════════════════
          HERO — 3D SKINCARE WORLD
      ══════════════════════════════════════════ */}
      <section className="hero3d">
        {/* Three.js canvas */}
        <div ref={heroMountRef} className="h3d-canvas" />

        {/* Deep vignette so text reads clearly */}
        <div className="h3d-vignette" />

        {/* Subtle scan lines */}
        <div className="h3d-scan" />

        {/* Bottom ground glow */}
        <div className="h3d-floor-glow" />

        {/* ── CENTRE TEXT ── */}
        <div className={`h3d-ui ${revealed?"h3d-ui-on":""}`}>
          <div className="h3d-eyebrow">
            <span className="h3d-rule"/>
            <span>Luxury Skincare · Est. 2024</span>
            <span className="h3d-rule"/>
          </div>

          <h1 className="h3d-h1 serif">
            <span className="h3d-h1-top">Born of</span>
            <span className="h3d-h1-mid">
              <span key={wordIdx} className={`h3d-word serif ${wordPhase==="out"?"h3d-word-out":"h3d-word-in"}`}>
                {WORDS[wordIdx]}
              </span>
            </span>
            <span className="h3d-h1-bot">& Nature</span>
          </h1>

          <p className="h3d-sub">
            Where ancient botanical wisdom meets<br/>
            the precision of modern science.
          </p>

          <div className="h3d-ctas">
            <button className="h3d-btn-p" onClick={() => document.getElementById("products")?.scrollIntoView({behavior:"smooth"})}>
              <span>Discover Collection</span>
              <span className="h3d-arr">→</span>
              <div className="h3d-btn-fill"/>
            </button>
            <button className="h3d-btn-g" onClick={() => document.getElementById("rituals")?.scrollIntoView({behavior:"smooth"})}>
              Our Rituals
            </button>
          </div>

          <div className="h3d-stats">
            {[["4.9★","Avg Rating"],["12K+","Happy Skin"],["100%","Cruelty Free"]].map(([v,l])=>(
              <div key={l} className="h3d-stat">
                <span className="h3d-stat-v serif">{v}</span>
                <span className="h3d-stat-l">{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ingredient pills */}
        {[
          {text:"Hyaluronic Acid", x:"6%",  y:"17%", d:"1.1s"},
          {text:"Vitamin C 20%",   x:"74%", y:"14%", d:"1.3s"},
          {text:"Cruelty Free",    x:"79%", y:"72%", d:"1.6s"},
          {text:"100% Vegan",      x:"4%",  y:"74%", d:"1.4s"},
        ].map((b: any, i: number)=>(
          <div key={i} className={`h3d-pill ${revealed?"h3d-pill-on":""}`}
            style={{left:b.x,top:b.y,animationDelay:b.d} as React.CSSProperties}>
            <span className={`h3d-dot h3d-dot-${i}`}/>
            {b.text}
          </div>
        ))}

        {/* Marquee */}
        <div className={`h3d-marquee ${revealed?"h3d-mq-on":""}`}>
          <div className="h3d-mq-track">
            {[...Array(4)].flatMap(()=>["Natural","✦","Luminous","✦","Botanical","✦","Pure","✦","Radiant","✦","Gentle","✦"]).map((w,i)=>(
              <span key={i} className="h3d-mq-w serif">{w}</span>
            ))}
          </div>
        </div>

        {/* Ghost brand */}
        <div className="h3d-ghost-l serif">Aal</div>
        <div className="h3d-ghost-r serif">vora</div>

        {/* Scroll hint */}
        <div className={`h3d-scroll ${revealed?"h3d-scroll-on":""}`}>
          <div className="h3d-scroll-line"/>
          <span className="h3d-scroll-t">scroll</span>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker"><div className="ticker-track">
        {[...Array(2)].flatMap(()=>["Free Shipping Over ₹999","Natural Ingredients","Cruelty Free","Dermatologist Tested","100% Vegan","Sustainable Packaging"]).map((t,i)=>(
          <span key={i} className="ticker-item">{t}<span className="tkdot">✦</span></span>
        ))}
      </div></div>

      {/* MARQUEE */}
      <div className="marquee-wrap">
        {[["Radiance","Hydration","Glow","Renewal","Clarity","Balance"],["Pure","Natural","Organic","Gentle","Nourish","Protect"]].map((row,ri)=>(
          <div key={ri} className={`mq-row mq-${ri===0?"l":"r"}`}>
            {[...row,...row].map((w,i)=><span key={i} className={`mq-word ${i%3===0?"mq-f":""}`}>{w}</span>)}
          </div>
        ))}
      </div>

      {/* PRODUCTS GRID */}
      <section id="products" className="pg-section">
        <div className="pg-header reveal" ref={addR}>
          <div className="section-pill">Our Formulas</div>
          <h2 className="section-h2 serif">Trending <em>Products</em></h2>
          <p style={{fontSize:14,color:"#8a8f9a",marginTop:12}}>Tap any product to explore its full ritual, ingredients & skin compatibility.</p>
        </div>
        <div className="pg-grid" ref={gridRef}>
          {products.map(p=>(
            <div key={p.id} className="pg-card" style={{"--accent":p.color} as React.CSSProperties} onClick={() => openD(p)}>
              <div className="pg-img-wrap">
                <img src={p.img} alt={p.name} className="pg-img"/>
                <span className="pg-tag">{p.tag}</span>
                <div className="pg-hover-ov">
                  <span style={{fontSize:11,letterSpacing:3,textTransform:"uppercase",fontWeight:500}}>View Details</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </div>
              </div>
              <div className="pg-info">
                <div className="pg-name serif">{p.name}</div>
                <div style={{fontSize:11,color:"#8a8f9a",marginTop:4}}>{p.sub}</div>
                <div style={{display:"flex",flexDirection:"column",gap:3,margin:"10px 0"}}>
                  {(p.skinTypes || []).slice(0,3).map((s: any)=>(
                    <div key={s.type} style={{height:2,background:"rgba(13,27,46,.08)",borderRadius:1,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${s.pct}%`,background:p.color,borderRadius:1}}/>
                    </div>
                  ))}
                </div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:8}}>
                  <span className="serif" style={{fontSize:22,fontWeight:600,color:"#c97b7b"}}>₹{p.price}</span>
                  <span style={{fontSize:11,color:"#8a8f9a"}}>{"★".repeat(Math.floor(p.rating || 0))} ({p.reviews || 0})</span>
                </div>
              </div>
              <div className="pg-bar" style={{background:p.color}}/>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">
        <div className="about-left reveal" ref={addR}>
          <div className="section-pill" style={{color:"#e8a4a0"}}>Our Story</div>
          <h2 className="section-h2 serif light" style={{marginBottom:24}}>Born from the<br/><em>wisdom of nature</em></h2>
          <p style={{fontSize:15,color:"rgba(255,255,255,.5)",lineHeight:1.95,fontWeight:300,marginBottom:18}}>Aalvora was founded on the belief that the most powerful skincare ingredients have existed for thousands of years — we simply help you access them.</p>
          <p style={{fontSize:15,color:"rgba(255,255,255,.5)",lineHeight:1.95,fontWeight:300,marginBottom:18}}>Every formula is crafted with intention, tested rigorously, and designed to work in harmony with your skin's natural rhythms.</p>
          <div style={{display:"flex",gap:44,marginTop:52}}>
            {[["50+","Ingredients"],["12K+","Customers"],["4.9","Avg Rating"]].map(([n,l])=>(
              <div key={l}><div className="serif" style={{fontSize:46,fontWeight:300,color:"#e8a4a0",lineHeight:1}}>{n}</div><div style={{fontSize:10,letterSpacing:2,textTransform:"uppercase",color:"rgba(255,255,255,.3)",marginTop:6}}>{l}</div></div>
            ))}
          </div>
        </div>
        <div className="about-imgs reveal" ref={addR}>
          <img src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&q=80" alt="ritual"/>
          <img src="https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&q=80" alt="ingredients"/>
        </div>
      </section>

      {/* RITUAL */}
      <section className="ritual-section" id="rituals">
        <div className="reveal" ref={addR} style={{textAlign:"center",marginBottom:64}}>
          <div className="section-pill">How It Works</div>
          <h2 className="section-h2 serif">Your Daily <em>Ritual</em></h2>
        </div>
        <div className="ritual-grid">
          {[{n:"01",icon:"🌅",t:"Cleanse",d:"Begin with a gentle cleanse to awaken your skin and clear the path for everything that follows."},{n:"02",icon:"💧",t:"Hydrate",d:"Layer in moisture with our serums and toners. Feed your skin the nutrients it craves."},{n:"03",icon:"✨",t:"Protect",d:"Seal in the goodness and shield your skin from the world. Look radiant all day long."}].map((r,i)=>(
            <div key={r.n} className="ritual-card reveal" ref={addR} style={{transitionDelay:`${i*0.14}s`}}>
              <div className="ritual-num serif">{r.n}</div>
              <div style={{fontSize:30,marginBottom:14}}>{r.icon}</div>
              <div className="ritual-title serif">{r.t}</div>
              <div className="ritual-text">{r.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{padding:"120px 52px",background:"#faf8f5",overflow:"hidden"}}>
        <div className="reveal" ref={addR} style={{textAlign:"center",marginBottom:60}}>
          <div className="section-pill">Skin Stories</div>
          <h2 className="section-h2 serif">Loved by <em>Thousands</em></h2>
        </div>
        <div style={{overflow:"hidden"}}><div className="testi-track">
          {[...[...Array(2)].flatMap(()=>[
            {q:"My skin has never felt more alive. The Vitamin C serum completely transformed my morning routine.",name:"Priya M.",e:"🌸"},
            {q:"I've tried countless skincare brands. Aalvora is genuinely different — quality in every drop.",name:"Sofia R.",e:"✨"},
            {q:"The rose toner smells divine and has visibly evened out my complexion in just two weeks.",name:"Anika T.",e:"🌹"},
            {q:"Finally a sunscreen that doesn't leave a white cast! The SPF 50 is my holy grail.",name:"Meera K.",e:"☀️"},
            {q:"Pure luxury at an honest price. The packaging alone makes me feel special.",name:"Layla H.",e:"💫"},
            {q:"Completely clean, incredibly effective. My dermatologist was impressed.",name:"Nadia S.",e:"🌿"},
          ])].map((t,i)=>(
            <div key={i} className="testi-card">
              <div className="testi-quote serif">"{t.q}"</div>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:42,height:42,borderRadius:"50%",background:"linear-gradient(135deg,#e8a4a0,#f5d5d3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{t.e}</div>
                <div><div style={{fontSize:13,fontWeight:500,color:"#0d1b2e"}}>{t.name}</div><div style={{fontSize:11,color:"#e8a4a0",marginTop:2}}>★★★★★</div></div>
              </div>
              <div className="testi-bg-q serif">"</div>
            </div>
          ))}
        </div></div>
      </section>

      {/* NEWSLETTER */}
      <section style={{padding:"100px 52px",background:"#162440",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,background:"radial-gradient(circle,rgba(232,164,160,.07) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <h2 className="serif" style={{fontSize:"clamp(34px,5vw,62px)",fontWeight:300,color:"#fff",marginBottom:16,position:"relative"}}>Join the <em style={{fontStyle:"italic",color:"#e8a4a0"}}>Ritual</em></h2>
        <p style={{color:"rgba(255,255,255,.43)",fontSize:15,marginBottom:42,position:"relative"}}>Exclusive offers, skincare tips, and new launches — delivered with love.</p>
        <div style={{display:"flex",maxWidth:460,margin:"0 auto",position:"relative"}}>
          <input type="email" style={{flex:1,background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.12)",color:"#fff",padding:"16px 20px",fontSize:14,outline:"none",fontFamily:"'DM Sans',sans-serif"}} placeholder="your@email.com" value={email} onChange={e=>setEmail(e.target.value)}/>
          <button style={{background:"#e8a4a0",color:"#0d1b2e",border:"none",padding:"16px 28px",cursor:"pointer",fontSize:10,letterSpacing:2,textTransform:"uppercase",fontFamily:"'DM Sans',sans-serif",fontWeight:500,transition:"background .3s"}}
            onClick={() => { if(email){setEmail("");setToast("Welcome to the ritual 🌸");setTimeout(()=>setToast(""),2400);} }}>Subscribe</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{background:"#0d1b2e",padding:"80px 52px 40px"}}>
        <div className="footer-grid">
          <div>
            <div className="serif" style={{fontSize:26,letterSpacing:7,color:"#fff",textTransform:"uppercase",marginBottom:16}}>Aalvora</div>
            <p style={{fontSize:13,color:"rgba(255,255,255,.33)",lineHeight:1.85,maxWidth:220,marginBottom:24}}>Luxury skincare rooted in nature's wisdom. For every skin, every story.</p>
            <div style={{display:"flex",gap:10}}>
              {["📘","📸","🐦","▶️"].map((ic,i)=>(
                <a key={i} href="#" style={{width:36,height:36,border:"1px solid rgba(255,255,255,.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,textDecoration:"none",transition:"all .3s"}}>{ic}</a>
              ))}
            </div>
          </div>
          {[{h:"Shop",links:[["All Products","#products"],["Serums","#"],["Moisturisers","#"],["Suncare","#"],["Gift Sets","#"]]},{h:"Info",links:[["About Us","#about"],["Our Mission","#"],["Ingredients","#"],["Sustainability","#"],["Press","#"]]},{h:"Support",links:[["Contact Us","/"],["Shipping","/"],["Returns","/cart"],["Track Order","/cart"],["FAQ","/"]]}].map(col=>(
            <div key={col.h}>
              <h4 style={{fontSize:10,letterSpacing:3,textTransform:"uppercase",color:"#e8a4a0",marginBottom:24}}>{col.h}</h4>
              <ul style={{listStyle:"none"}}>{col.links.map(l=><li key={l[0]} style={{marginBottom:12}}><a href={l[1]} style={{fontSize:13,color:"rgba(255,255,255,.36)",textDecoration:"none"}}>{l[0]}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <div style={{borderTop:"1px solid rgba(255,255,255,.07)",paddingTop:32,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <p style={{fontSize:11,color:"rgba(255,255,255,.18)"}}>© {yr} Aalvora — All Rights Reserved</p>
          <p style={{fontSize:11,color:"rgba(255,255,255,.18)"}}>Privacy Policy · Terms of Service</p>
        </div>
      </footer>
    </>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=DM+Sans:wght@300;400;500&display=swap');
:root{
  --navy:#060d18;--navy-mid:#162440;
  --blush:#e8a4a0;--blush-lt:#f5d5d3;--blush-pale:#fdf0ef;
  --ivory:#faf8f5;--muted:#8a8f9a;--accent:#c97b7b;
  --spring:cubic-bezier(0.16,1,0.3,1);
  --out:cubic-bezier(0.22,1,0.36,1);
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:'DM Sans',sans-serif;background:var(--ivory);color:#0d1b2e;overflow-x:hidden}
.serif{font-family:'Cormorant Garamond',serif}

/* ═══════════════════════════════════
   3D HERO
═══════════════════════════════════ */
.hero3d{
  position:relative;width:100%;height:100vh;min-height:700px;
  overflow:hidden;background:#03060c;
}

/* WebGL canvas mount */
.h3d-canvas{
  position:absolute;inset:0;width:100%;height:100%;z-index:1;
}
.h3d-canvas canvas{
  display:block;width:100%!important;height:100%!important;
}

/* Vignette — keeps centre readable */
.h3d-vignette{
  position:absolute;inset:0;z-index:2;pointer-events:none;
  background:
    radial-gradient(ellipse 90% 75% at 50% 50%, transparent 28%, rgba(3,6,12,0.72) 100%),
    linear-gradient(to bottom, rgba(3,6,12,0.42) 0%, transparent 20%, transparent 72%, rgba(3,6,12,0.75) 100%);
}

/* Scanlines */
.h3d-scan{
  position:absolute;inset:0;z-index:3;pointer-events:none;opacity:.016;
  background:repeating-linear-gradient(to bottom,transparent,transparent 3px,rgba(255,255,255,.5) 3px,rgba(255,255,255,.5) 4px);
}

/* Floor glow — botanical amber warmth */
.h3d-floor-glow{
  position:absolute;bottom:0;left:0;right:0;height:35vh;z-index:2;pointer-events:none;
  background:radial-gradient(ellipse 70% 60% at 50% 100%, rgba(212,165,116,0.09) 0%, transparent 70%);
}

/* ── UI LAYER ── */
.h3d-ui{
  position:absolute;inset:0;z-index:10;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  text-align:center;padding-bottom:100px;
  pointer-events:none;
  opacity:0;transform:translateY(30px);
}
.h3d-ui.h3d-ui-on{animation:uiUp 1.1s cubic-bezier(0.16,1,0.3,1) 0.5s forwards}
@keyframes uiUp{to{opacity:1;transform:translateY(0)}}

/* Eyebrow */
.h3d-eyebrow{
  display:flex;align-items:center;gap:16px;
  font-size:9px;letter-spacing:5px;text-transform:uppercase;
  color:rgba(212,165,116,0.65);margin-bottom:20px;
}
.h3d-rule{display:block;width:34px;height:1px;background:rgba(212,165,116,0.4)}

/* Headline */
.h3d-h1{
  font-family:'Cormorant Garamond',serif;
  font-size:clamp(50px,7.5vw,112px);
  font-weight:300;color:#fff;line-height:.92;
  letter-spacing:-1px;margin-bottom:24px;
  pointer-events:auto;
  text-shadow:0 0 90px rgba(212,165,116,0.14);
}
.h3d-h1-top{
  display:block;color:rgba(255,255,255,0.36);
  font-size:.47em;letter-spacing:7px;text-transform:uppercase;margin-bottom:6px;
}
.h3d-h1-mid{
  display:block;font-style:italic;color:#d4a574;
  min-height:1.05em;overflow:hidden;
  text-shadow:0 0 70px rgba(212,165,116,0.45);
}
.h3d-h1-bot{display:block;font-weight:300;color:rgba(255,255,255,.9)}

/* Cycling word */
.h3d-word{display:inline-block}
.h3d-word-in {animation:wdIn  0.65s cubic-bezier(0.16,1,0.3,1) forwards}
.h3d-word-out{animation:wdOut 0.42s ease forwards}
@keyframes wdIn {from{opacity:0;transform:translateY(70%) skewY(5deg)}to{opacity:1;transform:translateY(0) skewY(0)}}
@keyframes wdOut{from{opacity:1;transform:translateY(0) skewY(0)}to{opacity:0;transform:translateY(-70%) skewY(-5deg)}}

/* Sub */
.h3d-sub{
  font-size:13.5px;color:rgba(255,255,255,.27);
  line-height:2;font-weight:300;max-width:440px;margin-bottom:36px;
  pointer-events:auto;
}

/* CTAs */
.h3d-ctas{display:flex;gap:16px;align-items:center;margin-bottom:52px;pointer-events:auto}

.h3d-btn-p{
  position:relative;overflow:hidden;
  background:none;border:1px solid rgba(212,165,116,0.65);
  color:#d4a574;padding:15px 36px;
  font-size:10px;letter-spacing:2.5px;text-transform:uppercase;
  cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;
  display:inline-flex;align-items:center;gap:12px;
  transition:color .35s,border-color .35s;
}
.h3d-btn-p:hover{color:#05080f;border-color:#d4a574}
.h3d-btn-fill{
  position:absolute;inset:0;background:#d4a574;
  transform:scaleX(0);transform-origin:left;z-index:0;
  transition:transform .42s cubic-bezier(0.16,1,0.3,1);
}
.h3d-btn-p:hover .h3d-btn-fill{transform:scaleX(1)}
.h3d-btn-p span,.h3d-arr{position:relative;z-index:1}
.h3d-arr{transition:transform .3s;display:inline-block}
.h3d-btn-p:hover .h3d-arr{transform:translateX(5px)}

.h3d-btn-g{
  background:none;border:1px solid rgba(255,255,255,.14);
  color:rgba(255,255,255,.45);padding:14px 28px;
  font-size:10px;letter-spacing:2.5px;text-transform:uppercase;
  cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .35s;
}
.h3d-btn-g:hover{border-color:rgba(212,165,116,.4);color:#d4a574;background:rgba(212,165,116,.05)}

/* Stats */
.h3d-stats{display:flex;gap:44px;pointer-events:auto}
.h3d-stat{display:flex;flex-direction:column;align-items:center;gap:4px}
.h3d-stat-v{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:300;color:#d4a574;line-height:1}
.h3d-stat-l{font-size:8.5px;letter-spacing:2.5px;text-transform:uppercase;color:rgba(255,255,255,.2)}

/* Ingredient pills */
.h3d-pill{
  position:absolute;z-index:11;display:flex;align-items:center;gap:8px;
  padding:7px 16px;
  background:rgba(3,6,12,0.72);
  border:1px solid rgba(255,255,255,.09);
  backdrop-filter:blur(20px) saturate(180%);
  font-size:10px;letter-spacing:1.5px;text-transform:uppercase;
  color:rgba(255,255,255,.42);font-family:'DM Sans',sans-serif;
  opacity:0;white-space:nowrap;
}
.h3d-pill.h3d-pill-on{
  animation:pillIn 0.8s cubic-bezier(0.16,1,0.3,1) forwards, pillFloat 6s ease-in-out 2s infinite;
}
@keyframes pillIn{from{opacity:0;transform:scale(.75) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes pillFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}

.h3d-dot{width:5px;height:5px;border-radius:50%;flex-shrink:0;animation:dotP 2s ease-in-out infinite}
.h3d-dot-0{background:#d4a574;box-shadow:0 0 7px rgba(212,165,116,.9)}
.h3d-dot-1{background:#c97b7b;box-shadow:0 0 7px rgba(201,123,123,.9);animation-delay:.7s}
.h3d-dot-2{background:#7aab8a;box-shadow:0 0 7px rgba(122,171,138,.9);animation-delay:1.3s}
.h3d-dot-3{background:#e8c06a;box-shadow:0 0 7px rgba(232,192,106,.9);animation-delay:.4s}
@keyframes dotP{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.65)}}

/* Marquee */
.h3d-marquee{
  position:absolute;bottom:36px;left:0;right:0;overflow:hidden;z-index:12;
  opacity:0;transform:translateY(14px);
}
.h3d-marquee.h3d-mq-on{animation:mqR 0.8s ease 1.6s forwards}
@keyframes mqR{to{opacity:1;transform:translateY(0)}}
.h3d-mq-track{display:flex;white-space:nowrap;animation:mqD 32s linear infinite}
@keyframes mqD{to{transform:translateX(-25%)}}
.h3d-mq-w{
  font-family:'Cormorant Garamond',serif;
  font-size:12px;font-style:italic;color:rgba(255,255,255,.13);
  letter-spacing:4px;padding:0 24px;
}

/* Ghost brand */
.h3d-ghost-l,.h3d-ghost-r{
  position:absolute;top:50%;z-index:4;pointer-events:none;
  font-family:'Cormorant Garamond',serif;
  font-size:clamp(100px,13vw,190px);font-weight:300;font-style:italic;
  color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.028);
  line-height:1;animation:gD 9s ease-in-out infinite;
}
.h3d-ghost-l{left:1.5vw;transform:translateY(-50%)}
.h3d-ghost-r{right:1.5vw;transform:translateY(-50%);animation-direction:reverse;animation-delay:-4.5s}
@keyframes gD{0%,100%{transform:translateY(-50%)}50%{transform:translateY(calc(-50% - 14px))}}

/* Scroll hint */
.h3d-scroll{
  position:absolute;right:30px;bottom:42px;z-index:13;
  display:flex;flex-direction:column;align-items:center;gap:10px;opacity:0;
}
.h3d-scroll.h3d-scroll-on{animation:sR 0.7s ease 2s forwards}
@keyframes sR{to{opacity:1}}
.h3d-scroll-line{
  width:1px;height:46px;
  background:linear-gradient(to bottom,rgba(212,165,116,.6),transparent);
  animation:sL 2s ease-in-out infinite;
}
@keyframes sL{0%,100%{transform:scaleY(1);transform-origin:top}50%{transform:scaleY(.35);transform-origin:top}}
.h3d-scroll-t{font-size:8px;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,.18);writing-mode:vertical-rl}

/* NAV */
.nav{position:fixed;top:0;left:0;right:0;z-index:200;padding:22px 52px;display:flex;align-items:center;justify-content:space-between;transition:all .4s}
.nav-scrolled{background:rgba(6,13,24,.96);backdrop-filter:blur(20px);padding:14px 52px;box-shadow:0 1px 0 rgba(255,255,255,.05)}
.nav-logo{font-size:26px;font-weight:600;letter-spacing:7px;color:#fff;text-transform:uppercase}
.nav-links{display:flex;gap:36px}
.nav-links a{font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:rgba(255,255,255,.55);text-decoration:none;font-weight:500;transition:color .3s;position:relative}
.nav-links a::after{content:'';position:absolute;bottom:-4px;left:0;width:0;height:1px;background:var(--blush);transition:width .3s}
.nav-links a:hover{color:#fff}.nav-links a:hover::after{width:100%}
.nav-right{display:flex;gap:18px;align-items:center}
.btn-cart{position:relative;background:none;border:none;color:#fff;cursor:pointer;padding:4px;line-height:0}
.cart-dot{position:absolute;top:-5px;right:-5px;background:var(--blush);color:#0d1b2e;font-size:9px;width:17px;height:17px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700}
.btn-login{background:var(--blush);color:#0d1b2e;border:none;padding:10px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;transition:all .3s}
.btn-login:hover{background:var(--blush-lt)}
.user-menu{display:flex;align-items:center;gap:12px}
.user-name{font-size:12px;color:#fff;font-weight:500}
.btn-logout{background:none;border:1px solid rgba(255,255,255,.2);color:rgba(255,255,255,.6);padding:8px 16px;font-size:10px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .3s}
.btn-logout:hover{background:var(--blush);color:#0d1b2e;border-color:var(--blush)}

/* MODAL */
.modal-veil{position:fixed;inset:0;z-index:500;background:rgba(5,10,20,.78);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:20px;animation:veilIn .35s ease forwards}
@keyframes veilIn{from{opacity:0}to{opacity:1}}
.modal-panel{position:relative;background:var(--ivory);max-width:960px;width:100%;max-height:92vh;display:grid;grid-template-columns:360px 1fr;overflow:hidden;overflow-y:auto;animation:panelUp .5s var(--spring) forwards;box-shadow:0 60px 120px rgba(0,0,0,.5)}
@keyframes panelUp{from{opacity:0;transform:translateY(40px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
.modal-close{position:absolute;top:18px;right:18px;z-index:10;background:rgba(13,27,46,.08);border:none;width:38px;height:38px;border-radius:50%;font-size:16px;cursor:pointer;color:#0d1b2e;transition:all .3s;display:flex;align-items:center;justify-content:center}
.modal-close:hover{background:#0d1b2e;color:#fff}
.modal-left{background:var(--blush-pale);padding:36px 28px;display:flex;flex-direction:column;align-items:center;gap:20px}
.modal-img-wrap{position:relative;border-radius:4px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.15);transition:transform .6s var(--spring);cursor:pointer}
.modal-img-wrap:hover{transform:rotateY(-4deg) rotateX(3deg) scale(1.02)}
.modal-img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
.modal-img-glow{position:absolute;inset:0;pointer-events:none}
.modal-tag{position:absolute;top:14px;left:14px;font-size:9px;letter-spacing:2px;text-transform:uppercase;background:#0d1b2e;color:#fff;padding:5px 12px}
.modal-variants{display:flex;flex-direction:column;gap:8px;width:100%}
.variant-btn{background:#fff;border:1px solid rgba(13,27,46,.12);padding:10px 16px;font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;text-align:left;transition:all .3s;color:#0d1b2e}
.var-active{font-weight:500}
.modal-right{padding:40px 36px;overflow-y:auto}
.m-pill{display:inline-flex;align-items:center;gap:8px;font-size:10px;letter-spacing:3px;text-transform:uppercase;padding:6px 14px;border-radius:20px;margin-bottom:14px;font-weight:500}
.m-name{font-family:'Cormorant Garamond',serif;font-size:36px;font-weight:300;color:#0d1b2e;line-height:1.05;margin-bottom:14px}
.m-meta{display:flex;align-items:baseline;gap:18px;margin-bottom:20px}
.m-price{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:300}
.m-stars{font-size:13px;color:var(--blush)}
.m-stars em{font-style:normal;font-size:11px;color:var(--muted);margin-left:4px}
.m-desc{font-size:14px;color:rgba(13,27,46,.6);line-height:1.95;font-weight:300;margin-bottom:22px}
.m-benefits{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:28px}
.m-chip{font-size:11px;border:1px solid;padding:5px 12px;letter-spacing:.5px}
.skin-sec{margin-bottom:28px}
.skin-ttl{font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--muted);margin-bottom:16px;font-weight:500}
.skin-row{margin-bottom:12px}
.skin-lr{display:flex;justify-content:space-between;align-items:center;margin-bottom:5px}
.skin-t{font-size:12px;font-weight:500;color:#0d1b2e}
.skin-p{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:300}
.skin-track{height:4px;background:rgba(13,27,46,.08);border-radius:2px;overflow:hidden;margin-bottom:4px}
.skin-fill{height:100%;border-radius:2px;background:var(--c,var(--blush));width:0;animation:barGrow .9s var(--spring) .3s forwards}
@keyframes barGrow{from{width:0}to{width:var(--pct,50%)}}
.skin-note{font-size:11px;color:var(--muted);line-height:1.5}
.m-how{margin-bottom:22px;padding:18px 20px;background:rgba(13,27,46,.03);border-left:3px solid var(--blush)}
.m-how-t{font-size:13px;color:rgba(13,27,46,.6);line-height:1.85}
.m-ingr{margin-bottom:28px}
.ingr-list{display:flex;flex-wrap:wrap;gap:8px}
.ingr-chip{font-size:11px;background:rgba(13,27,46,.05);padding:5px 12px;color:#0d1b2e}
.m-actions{display:flex;gap:12px;position:sticky;bottom:0;background:var(--ivory);padding-top:16px}
.m-add{flex:1;color:#fff;border:none;padding:16px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;transition:opacity .3s}
.m-add:hover{opacity:.85}
.m-wish{width:52px;background:none;border:1px solid rgba(13,27,46,.2);font-size:20px;cursor:pointer;transition:all .3s;color:#0d1b2e}
.m-wish:hover{background:var(--blush-lt)}

/* CART */
.cart-veil{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:300;opacity:0;pointer-events:none;transition:opacity .35s;backdrop-filter:blur(6px)}
.cart-veil.open{opacity:1;pointer-events:all}
.cart-drawer{position:fixed;top:0;right:-480px;width:440px;height:100vh;background:var(--ivory);z-index:301;padding:40px;transition:right .45s var(--spring);display:flex;flex-direction:column;overflow-y:auto}
.cart-drawer.open{right:0}
.cart-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:36px}
.cart-x{background:none;border:none;font-size:22px;cursor:pointer;color:var(--muted);transition:color .3s}
.cart-x:hover{color:#0d1b2e}
.cart-items{flex:1;overflow-y:auto}
.ci{display:flex;gap:16px;padding:18px 0;border-bottom:1px solid rgba(13,27,46,.07)}
.ci-img{width:70px;height:70px;object-fit:cover;background:var(--blush-pale);flex-shrink:0}
.ci-info{flex:1}
.ci-name{font-size:14px;font-weight:500;color:#0d1b2e;margin-bottom:4px}
.ci-rm{background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;transition:color .3s;align-self:flex-start}
.ci-rm:hover{color:var(--accent)}
.cart-foot{padding-top:28px}
.btn-checkout{width:100%;background:#0d1b2e;color:#fff;border:none;padding:17px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background .3s}
.btn-checkout:hover{background:var(--accent)}

/* TICKER */
.ticker{background:var(--blush);overflow:hidden;padding:13px 0}
.ticker-track{display:flex;white-space:nowrap;animation:ticker 22s linear infinite}
@keyframes ticker{to{transform:translateX(-50%)}}
.ticker-item{font-size:10px;letter-spacing:3px;text-transform:uppercase;padding:0 40px;color:#0d1b2e;font-weight:500}
.tkdot{margin:0 10px;opacity:.4}

/* MARQUEE */
.marquee-wrap{padding:80px 0;overflow:hidden;background:var(--navy-mid)}
.mq-row{display:flex;white-space:nowrap;margin-bottom:14px}
.mq-l{animation:mqL 28s linear infinite}
.mq-r{animation:mqR 22s linear infinite}
@keyframes mqL{to{transform:translateX(-50%)}}
@keyframes mqR{from{transform:translateX(-50%)}to{transform:translateX(0)}}
.mq-word{font-family:'Cormorant Garamond',serif;font-size:52px;font-weight:300;font-style:italic;color:transparent;-webkit-text-stroke:1px rgba(232,164,160,.28);padding:0 36px}
.mq-f{color:rgba(255,255,255,.1);-webkit-text-stroke:none}

/* SECTIONS */
.section-pill{display:inline-flex;align-items:center;gap:14px;font-size:10px;letter-spacing:4px;text-transform:uppercase;color:var(--blush);margin-bottom:18px}
.section-pill::before,.section-pill::after{content:'';display:block;width:30px;height:1px;background:var(--blush);opacity:.5}
.section-h2{font-family:'Cormorant Garamond',serif;font-size:clamp(34px,5vw,58px);font-weight:300;color:#0d1b2e;line-height:1.1}
.section-h2 em{font-style:italic;color:var(--accent)}
.section-h2.light{color:#fff}
.section-h2.light em{color:var(--blush)}

/* PRODUCTS GRID */
.pg-section{padding:120px 52px;background:var(--ivory)}
.pg-header{text-align:center;margin-bottom:72px}
.pg-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.pg-card{background:#fff;position:relative;overflow:hidden;cursor:pointer;opacity:0;transform:translateY(60px) scale(.95);transition:opacity .75s ease,transform .8s var(--spring),box-shadow .4s}
.pg-card.in{opacity:1;transform:translateY(0) scale(1)}
.pg-card.in:hover{transform:translateY(-12px) scale(1.01) !important;box-shadow:0 36px 72px rgba(13,27,46,.12)}
.pg-card:nth-child(2){transition-delay:.11s}.pg-card:nth-child(3){transition-delay:.22s}.pg-card:nth-child(4){transition-delay:.33s}
.pg-img-wrap{height:290px;overflow:hidden;position:relative;background:var(--blush-pale)}
.pg-img{width:100%;height:100%;object-fit:cover;transition:transform .6s}
.pg-card:hover .pg-img{transform:scale(1.06)}
.pg-tag{position:absolute;top:14px;left:14px;background:#0d1b2e;color:#fff;font-size:9px;letter-spacing:2px;padding:5px 12px;text-transform:uppercase;z-index:2}
.pg-hover-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(13,27,46,.42);backdrop-filter:blur(2px);opacity:0;transition:opacity .35s;z-index:4;color:#fff}
.pg-card:hover .pg-hover-ov{opacity:1}
.pg-info{padding:20px 22px 22px}
.pg-name{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:400;color:#0d1b2e}
.pg-bar{position:absolute;bottom:0;left:0;right:0;height:3px;transform:scaleX(0);transform-origin:left;transition:transform .4s ease}
.pg-card:hover .pg-bar{transform:scaleX(1)}

/* ABOUT */
.about-section{padding:120px 52px;background:#0d1b2e;display:grid;grid-template-columns:1fr 1fr;gap:100px;align-items:center}
.about-imgs{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.about-imgs img{width:100%;aspect-ratio:3/4;object-fit:cover}
.about-imgs img:first-child{margin-top:44px}
.about-imgs img:last-child{margin-bottom:44px}

/* RITUAL */
.ritual-section{padding:120px 52px;background:var(--blush-pale)}
.ritual-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.ritual-card{background:#fff;padding:52px 40px;transition:background .4s,transform .4s var(--spring)}
.ritual-card:hover{background:#0d1b2e;transform:translateY(-8px)}
.ritual-num{font-family:'Cormorant Garamond',serif;font-size:80px;font-weight:300;color:rgba(232,164,160,.18);line-height:1;margin-bottom:22px}
.ritual-title{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:400;margin-bottom:14px;transition:color .4s}
.ritual-card:hover .ritual-title{color:#fff}
.ritual-text{font-size:14px;color:var(--muted);line-height:1.85;transition:color .4s}
.ritual-card:hover .ritual-text{color:rgba(255,255,255,.5)}

/* TESTIMONIALS */
.testi-track{display:flex;gap:24px;animation:testiSlide 28s linear infinite}
@keyframes testiSlide{to{transform:translateX(-50%)}}
.testi-card{flex-shrink:0;width:380px;background:#fff;padding:40px;position:relative;border-top:2px solid var(--blush-lt)}
.testi-quote{font-family:'Cormorant Garamond',serif;font-size:17px;font-style:italic;line-height:1.85;color:#0d1b2e;margin-bottom:28px}
.testi-bg-q{position:absolute;top:14px;right:26px;font-family:'Cormorant Garamond',serif;font-size:110px;line-height:1;color:rgba(232,164,160,.08);font-style:italic}

/* TOAST */
.toast{position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(100px);background:#0d1b2e;color:#fff;padding:13px 28px;font-size:11px;letter-spacing:2px;text-transform:uppercase;z-index:600;transition:transform .4s var(--spring);pointer-events:none;border-left:3px solid var(--blush)}
.toast.show{transform:translateX(-50%) translateY(0)}

/* REVEAL */
.reveal{opacity:0;transform:translateY(44px);transition:opacity .8s ease,transform .8s var(--spring)}
.reveal.is-visible{opacity:1;transform:translateY(0)}

/* FOOTER */
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:60px;margin-bottom:60px}

/* RESPONSIVE */
@media(max-width:1100px){
  .h3d-ghost-l,.h3d-ghost-r{opacity:.4}
}
@media(max-width:768px){
  .h3d-ghost-l,.h3d-ghost-r{display:none}
  .h3d-pill,.h3d-scroll{display:none}
  .h3d-h1{font-size:52px}
  .h3d-ctas{flex-direction:column;gap:12px}
  .h3d-stats{gap:24px}
  .pg-grid{grid-template-columns:1fr 1fr}
  .about-section{padding:80px 24px;grid-template-columns:1fr}
  .ritual-grid{grid-template-columns:1fr}
  .footer-grid{grid-template-columns:1fr 1fr}
  .nav,.nav-scrolled{padding:16px 24px}
  .modal-panel{grid-template-columns:1fr}
}
`;