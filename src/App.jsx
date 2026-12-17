import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, Package, LayoutDashboard, Plus, Pencil, Trash2, LogOut, ShoppingCart, ShieldCheck, Truck, CreditCard, ChevronRight } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const money = n => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(Number(n || 0));
const demoProducts = [
  { id:'demo-1', name:'Premium Trendy Denim Shirt', category:'Men', price:899, old_price:1199, stock:18, image_url:'', description:'Everyday denim shirt with a comfortable fit.', featured:true },
  { id:'demo-2', name:'Stylish Ladies Overcoat', category:'Women', price:749, old_price:999, stock:12, image_url:'', description:'Soft velvet suede finish with a clean silhouette.', featured:true },
  { id:'demo-3', name:'Premium Kids Sherpa Padding Jacket', category:'Kids', price:699, old_price:899, stock:20, image_url:'', description:'Warm sherpa-lined jacket for everyday use.', featured:true }
];

function Header({ count, search, setSearch }) {
  const [open,setOpen] = useState(false);
  return <header className="header"><div className="topline">দেশজুড়ে ক্যাশ অন ডেলিভারি • সহজ অর্ডার</div><div className="nav wrap">
    <button className="icon-btn mobile-menu" onClick={()=>setOpen(!open)} aria-label="Menu">{open?<X/>:<Menu/>}</button>
    <Link to="/" className="brand"><span className="brand-mark">FAS</span><span>FAS <b>Mini Store</b><small>SHOP • STYLE • EVERYDAY</small></span></Link>
    <div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="পণ্য খুঁজুন..."/></div>
    <div className="nav-actions"><Link to="/cart"><ShoppingBag size={19}/><span>কার্ট</span><i>{count}</i></Link></div>
  </div>{open&&<div className="mobile-links"><Link to="/">হোম</Link><a href="#products" onClick={()=>setOpen(false)}>সব পণ্য</a></div>}</header>;
}

function ProductCard({p, add}) {
  return <article className="product-card"><Link to={'/product/'+p.id} className="product-image">
    {p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="image-placeholder"><ShoppingBag size={38}/><span>FAS MINI STORE</span></div>}
    {p.old_price>p.price&&<b className="discount">-{Math.round((1-p.price/p.old_price)*100)}%</b>}
  </Link><div className="product-info"><small>{p.category||'Featured'}</small><Link to={'/product/'+p.id} className="product-name">{p.name}</Link><div className="price-row"><b>{money(p.price)}</b>{p.old_price>p.price&&<del>{money(p.old_price)}</del>}</div><button className="add-btn" onClick={()=>add(p)}><Plus size={16}/> কার্টে যোগ করুন</button></div></article>;
}

function Store({products, add, search, setSearch}) {
  const shown=products.filter(p=>(p.name+' '+(p.category||'')).toLowerCase().includes(search.toLowerCase()));
  const categories=[...new Set(products.map(p=>p.category).filter(Boolean))];
  return <><section className="hero wrap"><div className="hero-copy"><span className="eyebrow">WELCOME TO FAS MINI STORE</span><h1>প্রতিদিনের পছন্দ,<br/><em>এখন এক জায়গায়।</em></h1><p>আপনার পছন্দের পণ্য অর্ডার করুন সহজেই। নির্ভরযোগ্য সার্ভিস, সহজ পেমেন্ট এবং দেশজুড়ে ডেলিভারি।</p><a className="primary-btn" href="#products">শপিং শুরু করুন <ChevronRight size={18}/></a></div><div className="hero-art"><div className="hero-circle"><ShoppingBag size={92} strokeWidth={1}/><span>FAS<br/>MINI STORE</span></div><div className="float-tag">YOUR DAILY FINDS</div></div></section>
  <section className="category-strip wrap"><div className="category-intro"><span className="eyebrow">SHOP BY CATEGORY</span><b>আপনার পছন্দের বিভাগ</b></div><div className="category-pills">{categories.length?categories.map(c=><a key={c} href="#products">{c==='Men'?'পুরুষদের পোশাক':c==='Women'?'নারীদের পোশাক':c==='Kids'?'শিশুদের পোশাক':c}</a>):<a href="#products">সব পণ্য</a>}</div></section>
  <section className="benefits wrap"><div><Truck/><span><b>দেশজুড়ে ডেলিভারি</b><small>সুবিধাজনক ডেলিভারি</small></span></div><div><CreditCard/><span><b>সহজ পেমেন্ট</b><small>COD ও bKash</small></span></div><div><ShieldCheck/><span><b>নিরাপদ অর্ডার</b><small>সহজ অর্ডার প্রক্রিয়া</small></span></div></section>
  <section className="products wrap" id="products"><div className="section-heading"><div><span className="eyebrow">OUR COLLECTION</span><h2>জনপ্রিয় পণ্য</h2></div><span>{shown.length} টি পণ্য</span></div>{shown.length?<div className="product-grid">{shown.map(p=><ProductCard key={p.id} p={p} add={add}/>)}</div>:<div className="empty">কোনো পণ্য পাওয়া যায়নি।</div>}</section></>;
}

function ProductDetail({products,add}) {
 const id=window.location.pathname.split('/').pop(); const p=products.find(x=>String(x.id)===id);
 if(!p)return <main className="wrap page"><h2>পণ্য পাওয়া যায়নি</h2><Link to="/">হোমে ফিরুন</Link></main>;
 return <main className="wrap detail"><div className="detail-image">{p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="image-placeholder"><ShoppingBag size={52}/></div>}</div><div><span className="eyebrow">{p.category}</span><h1>{p.name}</h1><div className="price-row detail-price"><b>{money(p.price)}</b>{p.old_price>p.price&&<del>{money(p.old_price)}</del>}</div><p>{p.description}</p><p className="stock">{p.stock>0?'স্টকে আছে':'স্টক শেষ'}</p><button disabled={!p.stock} className="primary-btn" onClick={()=>add(p)}>কার্টে যোগ করুন</button></div></main>;
}

function Cart({cart, setCart}) {
 const nav=useNavigate(); const total=cart.reduce((s,x)=>s+x.price*x.qty,0);
 return <main className="wrap page"><h1>আপনার শপিং কার্ট</h1>{!cart.length?<div className="empty">আপনার কার্ট খালি। <Link to="/">পণ্য দেখুন</Link></div>:<><div className="cart-list">{cart.map(x=><div className="cart-item" key={x.id}><div><b>{x.name}</b><small>{money(x.price)} × {x.qty}</small></div><div className="qty"><button onClick={()=>setCart(c=>c.map(y=>y.id===x.id?{...y,qty:Math.max(1,y.qty-1)}:y))}>−</button>{x.qty}<button onClick={()=>setCart(c=>c.map(y=>y.id===x.id?{...y,qty:y.qty+1}:y))}>+</button><button className="remove" onClick={()=>setCart(c=>c.filter(y=>y.id!==x.id))}><Trash2 size={16}/></button></div></div>)}</div><div className="cart-total"><b>সর্বমোট: {money(total)}</b><button className="primary-btn" onClick={()=>nav('/checkout')}>চেকআউট করুন</button></div></>}</main>;
}

function Checkout({cart,clearCart}) {
 const [form,setForm]=useState({name:'',phone:'',address:'',payment:'cod',transaction_id:''}); const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
 const total=cart.reduce((s,x)=>s+x.price*x.qty,0);
 const update=e=>setForm({...form,[e.target.name]:e.target.value});
 async function submit(e){e.preventDefault();if(!cart.length)return setMessage('কার্টে কোনো পণ্য নেই।');setBusy(true);setMessage('');
  if(!isSupabaseConfigured){setMessage('অর্ডার জমা দিতে Supabase সংযোগ প্রয়োজন। সেটআপ নির্দেশনা README-তে আছে।');setBusy(false);return;}
  const {error}=await supabase.from('orders').insert({customer_name:form.name,phone:form.phone,address:form.address,payment_method:form.payment,transaction_id:form.transaction_id||null,total,status:'pending',items:cart.map(x=>({product_id:x.id,name:x.name,price:x.price,quantity:x.qty}))});
  if(error)setMessage(error.message);else{clearCart();setMessage('আপনার অর্ডার গ্রহণ করা হয়েছে।');}
  setBusy(false);
 }
 return <main className="wrap page checkout"><h1>চেকআউট</h1><form className="form-card" onSubmit={submit}><label>আপনার নাম<input required name="name" value={form.name} onChange={update}/></label><label>মোবাইল নম্বর<input required name="phone" inputMode="tel" value={form.phone} onChange={update}/></label><label>সম্পূর্ণ ঠিকানা<textarea required name="address" value={form.address} onChange={update}/></label><label>পেমেন্ট পদ্ধতি<select name="payment" value={form.payment} onChange={update}><option value="cod">Cash on Delivery</option><option value="bkash">bKash (ম্যানুয়াল যাচাই)</option></select></label>{form.payment==='bkash'&&<label>bKash Transaction ID<input name="transaction_id" value={form.transaction_id} onChange={update} placeholder="TrxID লিখুন"/></label>}<div className="total-line">মোট: <b>{money(total)}</b></div><button className="primary-btn" disabled={busy||!cart.length}>{busy?'অর্ডার হচ্ছে...':'অর্ডার নিশ্চিত করুন'}</button>{message&&<p className="notice">{message}</p>}</form></main>;
}

function Footer(){return <footer><div className="wrap footer-inner"><div className="brand footer-brand"><span className="brand-mark">FAS</span><span>FAS <b>Mini Store</b><small>SHOP • STYLE • EVERYDAY</small></span></div><p>আপনার দৈনন্দিন কেনাকাটার সহজ ঠিকানা।</p><small>© {new Date().getFullYear()} FAS Mini Store. All rights reserved.</small></div></footer>}

export default function App(){
 const [products,setProducts]=useState(demoProducts);const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('fas-cart')||'[]')}catch{return []}});const [search,setSearch]=useState('');
 useEffect(()=>{localStorage.setItem('fas-cart',JSON.stringify(cart));},[cart]);
 useEffect(()=>{if(!isSupabaseConfigured)return;supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false}).then(({data,error})=>{if(!error&&data)setProducts(data);});},[]);
 const count=cart.reduce((s,x)=>s+x.qty,0);
 function add(p){setCart(c=>{const old=c.find(x=>x.id===p.id);return old?c.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...c,{...p,qty:1}]});}
 return <><Header count={count} search={search} setSearch={setSearch}/><Routes><Route path="/" element={<Store products={products} add={add} search={search} setSearch={setSearch}/>}/><Route path="/product/:id" element={<ProductDetail products={products} add={add}/>}/><Route path="/cart" element={<Cart cart={cart} setCart={setCart}/>}/><Route path="/checkout" element={<Checkout cart={cart} clearCart={()=>setCart([])}/>}/><Route path="*" element={<main className="wrap page"><h1>পৃষ্ঠা পাওয়া যায়নি</h1><Link to="/">হোমে ফিরুন</Link></main>}/></Routes><Footer/></>;
}