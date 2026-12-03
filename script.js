const ORDER_EMAIL = "your-email@example.com"; // Replace with your procurement mailbox.
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN", {maximumFractionDigits:2});
const defaultCategories = ["Laptop", "Desktop & Workstation", "Monitor", "RAM", "SSD / HDD", "Processor / CPU", "Motherboard", "Graphics Card", "Keyboard & Mouse", "Docking Station", "Laptop Battery", "Laptop Charger / Adapter", "Networking", "Printer & Scanner", "Cables & Accessories", "Other Hardware"];
let data = {version:1,currency:"INR",vendors:[{id:"vendor-1",name:"Vendor 1"},{id:"vendor-2",name:"Vendor 2"},{id:"vendor-3",name:"Vendor 3"}],categories:defaultCategories,products:[]};
let requestCart = [];
async function loadVendorData(){try{const res=await fetch(`vendors.json?v=${Date.now()}`,{cache:"no-store"});if(!res.ok)throw Error("vendors.json not found");const incoming=await res.json();if(Array.isArray(incoming.vendors)&&Array.isArray(incoming.products)){data={...data,...incoming};data.categories=Array.isArray(data.categories)?data.categories:defaultCategories;}}catch(e){console.warn("Using default vendor data:",e.message)}renderAll()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function validPrice(p,v){const n=Number(p.prices?.[v.id]);return p.prices?.[v.id]!==""&&p.prices?.[v.id]!=null&&Number.isFinite(n)&&n>=0}
function renderVendors(){const root=document.getElementById("vendorGrid");document.getElementById("vendorCount").textContent=String(data.vendors.length).padStart(2,"0");root.innerHTML=data.vendors.map(v=>{const items=data.products.filter(p=>validPrice(p,v));return `<article class="vendor-card"><div class="vendor-head"><small>HARDWARE SUPPLIER</small><h3>${esc(v.name)}</h3></div><div class="vendor-body">${items.length?items.map(p=>`<div class="vendor-product"><strong>${esc(p.name)}</strong><small>${esc(p.category)}${p.specs?" · "+esc(p.specs):""}</small><div class="vendor-price"><b>${money(p.prices[v.id])}</b><span>PER UNIT</span></div></div>`).join(""):`<div class="empty-vendor">No product prices published yet.<br>Update this vendor in Vendor Manager.</div>`}</div></article>`}).join("")||"<div class='no-data'>No vendors configured.</div>"}
function renderComparison(){
 const root=document.getElementById("comparisonTable");
 const search=document.getElementById("comparisonSearch");
 const query=(search?.value||"").trim().toLocaleLowerCase();
 const status=document.getElementById("searchStatus");
 const clear=document.getElementById("clearSearch");
 if(!data.products.length){
  root.innerHTML="<div class='no-data'>No hardware products have been published yet.</div>";
  if(status)status.textContent="No products available to search yet.";
  if(clear)clear.hidden=true;
  return;
 }
 const matches=data.products.filter(p=>[p.name,p.category,p.specs].join(" ").toLocaleLowerCase().includes(query));
 if(status)status.textContent=query?`${matches.length} matching product${matches.length===1?"":"s"} found · vendor prices shown side by side.`:`${data.products.length} products available · Search by product name, category, model or specification.`;
 if(clear)clear.hidden=!query;
 if(!matches.length){
  root.innerHTML=`<div class="no-data search-empty"><strong>No matching products found</strong><br>Try another product name, model number, category or specification.</div>`;
  return;
 }
 const heads=data.vendors.map(v=>`<th>${esc(v.name)}</th>`).join("");
 const rows=matches.map(p=>{
  const vals=data.vendors.filter(v=>validPrice(p,v)).map(v=>Number(p.prices[v.id]));
  const min=vals.length?Math.min(...vals):null;
  return `<tr><td><strong>${esc(p.name)}</strong><br><span class="price-label">${esc(p.category)}${p.specs?" · "+esc(p.specs):""}</span></td>${data.vendors.map(v=>validPrice(p,v)?`<td class="${Number(p.prices[v.id])===min?"best-price":""}">${money(p.prices[v.id])}${Number(p.prices[v.id])===min?" ★":""}<br><button type="button" class="add-btn" style="margin-top:7px;padding:7px 9px" data-request-product="${esc(p.id)}" data-request-vendor="${esc(v.id)}">Add to request +</button></td>`:`<td class="price-missing">—</td>`).join("")}</tr>`;
 }).join("");
 root.innerHTML=`<div class="table-scroll"><table class="compare-table"><thead><tr><th>PRODUCT / SPECIFICATION</th>${heads}</tr></thead><tbody>${rows}</tbody></table></div><p class="form-hint">★ Lowest listed price for that product. Prices are entered by the administrator; confirm GST, shipping, warranty and quotation validity with the vendor.</p>`;
}
function renderCategories(){document.getElementById("categoryList").innerHTML=data.categories.map(c=>`<span class="category-chip">${esc(c)}</span>`).join("")}
function renderAll(){renderVendors();renderComparison();renderCategories()}
document.getElementById("comparisonTable").addEventListener("click",e=>{const b=e.target.closest("[data-request-product]");if(!b)return;const p=data.products.find(x=>x.id===b.dataset.requestProduct),v=data.vendors.find(x=>x.id===b.dataset.requestVendor);if(!p||!v||!validPrice(p,v))return;const existing=requestCart.find(x=>x.productId===p.id&&x.vendorId===v.id);if(existing)existing.qty++;else requestCart.push({productId:p.id,vendorId:v.id,product:p.name,category:p.category,specs:p.specs||"",vendor:v.name,price:Number(p.prices[v.id]),qty:1});renderRequest();document.getElementById("requestItems").scrollIntoView({behavior:"smooth",block:"nearest"});});
function renderRequest(){const root=document.getElementById("requestItems");const count=requestCart.reduce((s,x)=>s+x.qty,0);const total=requestCart.reduce((s,x)=>s+x.price*x.qty,0);document.getElementById("requestSummary").textContent=count+" item"+(count===1?"":"s");document.getElementById("requestTotal").textContent=money(total);if(!requestCart.length){root.innerHTML='<div class="empty-cart">No hardware selected yet.<br><a href="#comparison">Compare vendors ↗</a></div>';return}root.innerHTML=requestCart.map((x,i)=>`<div class="cart-row"><div><strong>${esc(x.product)} — ${esc(x.vendor)}</strong><small>${esc(x.category)}${x.specs?" · "+esc(x.specs):""} · ${money(x.price)} each</small></div><div class="cart-row-right"><b>${money(x.price*x.qty)}</b><div class="cart-controls"><button type="button" data-dec="${i}">−</button><span>${x.qty}</span><button type="button" data-inc="${i}">+</button><button type="button" class="remove" data-del="${i}">Remove</button></div></div></div>`).join("")}
document.getElementById("requestItems").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=Number(b.dataset.inc??b.dataset.dec??b.dataset.del);if(b.dataset.inc!==undefined)requestCart[i].qty++;else if(b.dataset.dec!==undefined){requestCart[i].qty--;if(requestCart[i].qty<=0)requestCart.splice(i,1)}else if(b.dataset.del!==undefined)requestCart.splice(i,1);renderRequest()});
document.getElementById("orderForm").addEventListener("submit",e=>{e.preventDefault();const err=document.getElementById("formError");err.textContent="";if(!requestCart.length){err.textContent="Please add at least one hardware product to the request.";return}const v=Object.fromEntries(new FormData(e.currentTarget).entries());const lines=requestCart.map((x,i)=>`${i+1}. ${x.product}\n   Category: ${x.category}\n   Specifications: ${x.specs||"Not specified"}\n   Vendor: ${x.vendor}\n   Unit price: ${money(x.price)}\n   Quantity: ${x.qty}\n   Line total: ${money(x.price*x.qty)}`);const total=requestCart.reduce((s,x)=>s+x.price*x.qty,0);const subject=`IT Hardware Procurement Request - ${v.requester}`;const body=["IT HARDWARE PROCUREMENT REQUEST","================================",`Requester: ${v.requester}`,`Department / Team: ${v.department||"Not specified"}`,`Contact: ${v.phone||"Not provided"}`,`Delivery location: ${v.location}`,`Required by: ${v.requiredBy||"Not specified"}`,"","PRODUCT DETAILS",...lines,"",`Estimated total (listed prices): ${money(total)}`,"",`Business justification / notes: ${v.notes||"None"}`,"","Please confirm quotation validity, GST, delivery, warranty, availability and final commercial terms before purchase approval."].join("\n");const mailto=`mailto:${encodeURIComponent(ORDER_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;window.location.href=mailto;if(ORDER_EMAIL==="your-email@example.com")document.getElementById("toast").textContent="Update ORDER_EMAIL in script.js before using the order email.";});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));document.getElementById("year").textContent=new Date().getFullYear();
const comparisonSearch=document.getElementById("comparisonSearch");
const clearSearch=document.getElementById("clearSearch");
if(comparisonSearch)comparisonSearch.addEventListener("input",renderComparison);
if(clearSearch)clearSearch.addEventListener("click",()=>{comparisonSearch.value="";renderComparison();comparisonSearch.focus()});
loadVendorData();renderRequest();
