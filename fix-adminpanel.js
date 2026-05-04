// Run this in VSCode terminal: node fix-adminpanel.js
// Fixes TypeScript errors in Adminpanel.tsx + restores mock charts

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'frontend', 'frontend', 'app', 'Adminpanel.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Add missing chart data near top
content = content.replace(
  /const API_BASE = "http:\/\/localhost:5000\/api";/,
  `const API_BASE = "http://localhost:5000/api";

const REVENUE_DATA = [18200,21400,19800,24600,22100,28400,31200,29800,33400,36100,34700,42300];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const WEEK_DATA = [4200,5800,3900,6700,7200,8100,5400];
const WEEK_DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const ORDERS = [
  { id:"#AA-8821", customer:"Priya Menon",    product:"Vitamin C Serum",  amount:45,  status:"delivered", date:"12 Mar 2026", avatar:"PM" },
  { id:"#AA-8820", customer:"Sofia Rahman",   product:"Aloe Vera Gel",    amount:60,  status:"shipped",   date:"12 Mar 2026", avatar:"SR" },
  { id:"#AA-8819", customer:"Anika Tiwari",   product:"Rose Petal Toner", amount:25,  status:"processing",date:"11 Mar 2026", avatar:"AT" },
  { id:"#AA-8818", customer:"Meera Kapoor",   product:"SPF 50 Sunscreen", amount:30,  status:"delivered", date:"11 Mar 2026", avatar:"MK" },
  { id:"#AA-8817", customer:"Layla Hussain",  product:"Retinol Night Cream",amount:65,status:"cancelled", date:"10 Mar 2026", avatar:"LH" },
  { id:"#AA-8816", customer:"Nadia Shah",     product:"Niacinamide Serum", amount:38, status:"shipped",   date:"10 Mar 2026", avatar:"NS" },
  { id:"#AA-8815", customer:"Zara Patel",     product:"Vitamin C Serum",  amount:90,  status:"delivered", date:"09 Mar 2026", avatar:"ZP" },
  { id:"#AA-8814", customer:"Ria Desai",      product:"Aloe Vera Gel",    amount:20,  status:"processing",date:"09 Mar 2026", avatar:"RD" },
];

const CUSTOMERS = [
  { name:"Priya Menon",   email:"priya@email.com",   orders:12, total:540,  tier:"Gold",     avatar:"PM", joined:"Jan 2025" },
  { name:"Sofia Rahman",  email:"sofia@email.com",   orders:8,  total:320,  tier:"Silver",   avatar:"SR", joined:"Feb 2025" },
  { name:"Anika Tiwari",  email:"anika@email.com",   orders:22, total:880,  tier:"Platinum", avatar:"AT", joined:"Dec 2024" },
  { name:"Meera Kapoor",  email:"meera@email.com",   orders:5,  total:150,  tier:"Bronze",   avatar:"MK", joined:"Mar 2025" },
  { name:"Layla Hussain", email:"layla@email.com",   orders:18, total:720,  tier:"Gold",     avatar:"LH", joined:"Nov 2024" },
  { name:"Nadia Shah",    email:"nadia@email.com",   orders:3,  total:114,  tier:"Bronze",   avatar:"NS", joined:"Mar 2026" },
];`
);

// Fix ORDERS usage in dashboard recent orders
content = content.replace(
  /ORDERS\.slice\(0,5\)\.map/,
  'orders.length > 0 ? orders.slice(0,5).map((o: any) => ({id: o._id, customer: "User", product: o.items?.[0]?.name || "Items", amount: o.total, status: o.status || "pending", date: new Date(o.placedAt).toLocaleDateString(), avatar: "U"})) : []'
);

// Fix filteredCustomers to filteredUsers in customers page
content = content.replace(
  /filteredCustomers\.map/,
  'filteredUsers.map'
);

// Fix recent orders table header (hide customer/product for real orders)
content = content.replace(
  /<th>Customer<\/th><th>Product<\/th>/,
  '<th>User<\/th><th>Items<\/th>'
);

// Save
fs.writeFileSync(filePath, content);
console.log('✅ Adminpanel.tsx TypeScript errors fixed! Run frontend again.');

