import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, Plus, Trash2, Truck, ShieldCheck, CreditCard, ChevronRight, Heart, UserRound, ArrowRight, Sparkles, Tag, PackageCheck, Headphones, SlidersHorizontal, Minus, Instagram, Facebook } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const money = n => new Intl.NumberFormat('en-BD', { style:'currency', currency:'BDT', maximumFractionDigits:0 }).format(Number(n || 0));
const demoProducts = [
 {id:'demo-1',name:'Premium Trendy Denim Shirt',category:'Men',price:899,old_price:1199,stock:18,image_url:'',description:'Everyday denim shirt with a comfortable fit.',featured:true},
 {id:'demo-2',name:'Stylish Ladies Overcoat',category:'Women',price:749,old_price:999,stock:12,image_url:'',description:'Soft velvet suede finish with a clean silhouette.',featured:true},
 {id:'demo-3',name:'Premium Kids Sherpa Padding Jacket',category:'Kids',price:699,old_price:899,stock:20,image_url:'',description:'Warm sherpa-lined jacket for everyday use.',featured:true}
];
const categoryMeta = [
 {id:'All',label:'সব পণ্য',emoji:'✦'},
 {id:'Men',label:'পুরুষ',emoji:'◈'},
 {id:'Women',label:'নারী',emoji:'◇'},
 {id:'Kids',label:'শিশু',emoji:'✿'}
];
const categoryLabel = c => ({Men:'পুরুষদের পোশাক',Women:'নারীদের পোশাক',Kids:'শিশুদের পোশাক'}[c] || c || 'অন্যান্য');

function Header({count,search,setSearch,wishlistCount,onCategory}) {
 const [open,setOpen]=useState(false);
 return <header className="site-header">
  <div className="topline"><span>বাংলাদেশজুড়ে ডেলিভারি</span><i/> <span>নিরাপদ কেনাকাটা • সহজ অর্ডার</span><span className="topline-right">সাপোর্ট: প্রতিদিন সকাল ১০টা – রাত ১০টা</span></div>
  <div className="nav wrap">
   <button className="icon-btn mobile-menu" onClick={()=>setOpen(!open)} aria-label="মেনু">{open?<X/>:<Menu/>}</button>
   <Link to="/" className="brand"><span className="brand-mark">FAS</span><span className="brand-copy"><b>FAS Mini Store</b><small>FASHION • EVERYDAY • YOU</small></span></Link>
   <label className="search"><Search size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="আপনার পছন্দের পণ্য খুঁজুন..."/>{search&&<button onClick={()=>setSearch('')} aria-label="সার্চ মুছুন"><X size={16}/></button>}<kbd>SEARCH</kbd></label>
   <div className="nav-actions"><Link to="/wishlist" aria-label="উইশলিস্ট"><Heart/><span>পছন্দ</span>{wishlistCount>0&&<i>{wishlistCount}</i>}</Link><Link to="/cart" aria-label="কার্ট"><ShoppingBag/><span>কার্ট</span><i>{count}</i></Link></div>
  </div>
  <nav className="category-nav"><div className="wrap category-nav-inner"><Link to="/" className="nav-home">হোম</Link>{categoryMeta.slice(1).map(c=><button key={c.id} onClick={()=>onCategory(c.id)}>{c.label}</button>)}<a href="#all-products">সব কালেকশন <ChevronRight size={14}/></a></div></nav>
  {open&&<div className="mobile-drawer"><Link to="/" onClick={()=>setOpen(false)}>হোম</Link><Link to="/wishlist" onClick={()=>setOpen(false)}>উইশলিস্ট ({wishlistCount})</Link><Link to="/cart" onClick={()=>setOpen(false)}>শপিং কার্ট ({count})</Link>{categoryMeta.slice(1).map(c=><button key={c.id} onClick={()=>{onCategory(c.id);setOpen(false)}}>{c.label}</button>)}</div>}
 </header>;
}

function ProductCard({p,add,liked,toggleLike}) {
 const discount=p.old_price>p.price?Math.round((1-p.price/p.old_price)*100):0;
 return <article className="product-card">
  <Link to={'/product/'+p.id} className="product-image">
   {p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="image-placeholder"><ShoppingBag size={34}/><span>FAS MINI STORE</span></div>}
   {discount>0&&<b className="discount">{discount}% ছাড়</b>}
   {p.stock<=0&&<b className="sold-out">স্টক শেষ</b>}
  </Link>
  <button className={'wish-btn '+(liked?'liked':'')} onClick={()=>toggleLike(p)} aria-label="উইশলিস্টে যোগ করুন"><Heart size={17} fill={liked?'currentColor':'none'}/></button>
  <div className="product-info"><small>{categoryLabel(p.category)}</small><Link to={'/product/'+p.id} className="product-name">{p.name}</Link><div className="price-row"><b>{money(p.price)}</b>{discount>0&&<del>{money(p.old_price)}</del>}</div><button disabled={p.stock<=0} className="add-btn" onClick={()=>add(p)}><Plus size={16}/> কার্টে যোগ করুন</button></div>
 </article>;
}

function Store({products,add,search,setSearch,wishlist,toggleLike,initialCategory}) {
 const [category,setCategory]=useState(initialCategory||'All');
 const [sort,setSort]=useState('new');
 useEffect(()=>{setCategory(initialCategory||'All')},[initialCategory]);
 const categories=useMemo(()=>['All',...new Set(products.map(p=>p.category).filter(Boolean))], [products]);
 const shown=useMemo(()=>{
  let a=products.filter(p=>(p.name+' '+(p.category||'')+' '+(p.description||'')).toLowerCase().includes(search.toLowerCase()));
  if(category!=='All')a=a.filter(p=>String(p.category).toLowerCase()===category.toLowerCase());
  if(sort==='low')a.sort((x,y)=>x.price-y.price);if(sort==='high')a.sort((x,y)=>y.price-x.price);
  if(sort==='discount')a.sort((x,y)=>(y.old_price-y.price)-(x.old_price-x.price));
  return a;
 },[products,search,category,sort]);
 const deals=products.filter(p=>p.old_price>p.price);
 const featured=products.filter(p=>p.featured);
 return <main>
  <section className="hero wrap"><div className="hero-content"><span className="hero-kicker"><Sparkles size={14}/> FAS MINI STORE COLLECTION</span><h1>স্টাইলে থাকুন,<br/><em>নিজের মতো করে।</em></h1><p>আপনার প্রতিদিনের ফ্যাশন পছন্দের নির্ভরযোগ্য ঠিকানা। পছন্দের পোশাক বেছে নিন, অর্ডার করুন সহজে।</p><a className="primary-btn" href="#all-products">এখনই শপিং করুন <ArrowRight size={17}/></a><div className="hero-note"><span/> নতুন কালেকশন নিয়মিত যুক্ত হচ্ছে</div></div><div className="hero-visual"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-fashion-card"><span>FAS</span><b>YOUR<br/>STYLE<br/>YOUR WAY</b><small>NEW SEASON EDIT</small></div><div className="hero-sticker">FIND<br/>YOUR<br/>LOOK</div></div><div className="hero-pagination"><b/> <i/> <i/></div></section>
  <section className="quick-links wrap"><a href="#all-products"><span className="quick-icon"><Tag/></span><span><b>সেরা ডিল</b><small>বিশেষ ছাড়</small></span><ChevronRight/></a><a href="#new-arrivals"><span className="quick-icon"><Sparkles/></span><span><b>নতুন কালেকশন</b><small>নতুন পছন্দ</small></span><ChevronRight/></a><a href="#categories"><span className="quick-icon"><ShoppingBag/></span><span><b>ক্যাটাগরি</b><small>পছন্দমতো খুঁজুন</small></span><ChevronRight/></a><a href="#why-fas"><span className="quick-icon"><ShieldCheck/></span><span><b>বিশ্বস্ত কেনাকাটা</b><small>সহজ অর্ডার</small></span><ChevronRight/></a></section>
  <section className="wrap category-section" id="categories"><div className="section-heading"><div><span className="section-kicker">EXPLORE COLLECTIONS</span><h2>ক্যাটাগরি অনুযায়ী কিনুন</h2></div></div><div className="category-tiles">{categoryMeta.slice(1).map((c,i)=><button key={c.id} className={'category-tile tile-'+c.id.toLowerCase()} onClick={()=>{setCategory(c.id);document.getElementById('all-products')?.scrollIntoView({behavior:'smooth'})}}><span className="tile-symbol">{['M','W','K'][i]}</span><span><b>{c.label}</b><small>{products.filter(p=>p.category===c.id).length} টি পণ্য</small></span><ArrowRight size={18}/></button>)}</div></section>
  {deals.length>0&&<section className="deals-section"><div className="wrap"><div className="section-heading"><div><span className="section-kicker">LIMITED TIME OFFERS</span><h2>দারুণ দামে পছন্দের পণ্য</h2></div><a href="#all-products">সব ডিল দেখুন <ArrowRight size={15}/></a></div><div className="deal-grid">{deals.slice(0,4).map(p=><div className="deal-card" key={p.id}><Link to={'/product/'+p.id} className="deal-thumb">{p.image_url?<img src={p.image_url} alt={p.name}/>:<ShoppingBag/>}<b>{Math.round((1-p.price/p.old_price)*100)}% OFF</b></Link><div><small>{categoryLabel(p.category)}</small><Link to={'/product/'+p.id}>{p.name}</Link><strong>{money(p.price)}</strong></div></div>)}</div></div></section>}
  <section className="wrap products" id="all-products"><div className="section-heading"><div><span className="section-kicker">THE FAS EDIT</span><h2>{search?'সার্চের ফলাফল':category==='All'?'আমাদের কালেকশন':categoryLabel(category)}</h2><p>আপনার পছন্দের স্টাইলটি খুঁজে নিন</p></div><div className="product-controls"><span>{shown.length} টি পণ্য</span><label><SlidersHorizontal size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="new">সর্বশেষ</option><option value="low">দাম: কম থেকে বেশি</option><option value="high">দাম: বেশি থেকে কম</option><option value="discount">সর্বোচ্চ ছাড়</option></select></label></div></div><div className="filter-chips">{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c==='All'?'সব পণ্য':categoryLabel(c)}</button>)}</div>{shown.length?<div className="product-grid">{shown.map(p=><ProductCard key={p.id} p={p} add={add} liked={wishlist.some(x=>x.id===p.id)} toggleLike={toggleLike}/>)}</div>:<div className="empty"><Search size={28}/><b>কোনো পণ্য পাওয়া যায়নি</b><span>অন্য নামে সার্চ করুন অথবা ক্যাটাগরি পরিবর্তন করুন।</span><button className="outline-btn" onClick={()=>{setSearch('');setCategory('All')}}>সব পণ্য দেখুন</button></div>}</section>
  {featured.length>0&&<section className="featured-band" id="new-arrivals"><div className="wrap featured-inner"><div><span className="section-kicker">HANDPICKED FOR YOU</span><h2>বিশেষভাবে নির্বাচিত</h2><p>FAS Mini Store-এর নির্বাচিত কিছু পণ্য এক জায়গায়।</p></div><div className="featured-items">{featured.slice(0,3).map(p=><Link to={'/product/'+p.id} key={p.id}>{p.image_url?<img src={p.image_url} alt={p.name}/>:<span className="featured-placeholder"><ShoppingBag/></span>}<b>{p.name}</b><small>{money(p.price)}</small></Link>)}</div></div></section>}
  <section className="wrap trust-strip" id="why-fas"><div><Truck/><span><b>দেশজুড়ে ডেলিভারি</b><small>আপনার ঠিকানায় পণ্য পৌঁছে যাবে</small></span></div><div><CreditCard/><span><b>সহজ পেমেন্ট</b><small>ক্যাশ অন ডেলিভারি সুবিধা</small></span></div><div><PackageCheck/><span><b>সহজ অর্ডার</b><small>দ্রুত অর্ডার প্রক্রিয়া</small></span></div><div><Headphones/><span><b>কাস্টমার সাপোর্ট</b><small>প্রয়োজনে যোগাযোগ করুন</small></span></div></section>
 </main>;
}

function ProductDetail({products,add,wishlist,toggleLike}) {
 const id=window.location.pathname.split('/').pop();const p=products.find(x=>String(x.id)===id);
 if(!p)return <main className="wrap page"><h2>পণ্য পাওয়া যায়নি</h2><Link to="/">হোমে ফিরুন</Link></main>;
 const liked=wishlist.some(x=>x.id===p.id);
 return <main className="wrap detail"><div className="detail-image">{p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="image-placeholder"><ShoppingBag size={52}/><span>FAS MINI STORE</span></div>}{p.old_price>p.price&&<b className="discount">{Math.round((1-p.price/p.old_price)*100)}% ছাড়</b>}</div><div className="detail-copy"><div className="breadcrumbs"><Link to="/">হোম</Link> / {categoryLabel(p.category)}</div><span className="section-kicker">{categoryLabel(p.category)}</span><h1>{p.name}</h1><div className="price-row detail-price"><b>{money(p.price)}</b>{p.old_price>p.price&&<del>{money(p.old_price)}</del>}</div>{p.old_price>p.price&&<span className="save-note">আপনি সাশ্রয় করছেন {money(p.old_price-p.price)}</span>}<p>{p.description||'এই পণ্যটি সম্পর্কে বিস্তারিত জানতে আমাদের সঙ্গে যোগাযোগ করুন।'}</p><p className={p.stock>0?'stock':'out-stock'}>{p.stock>0?'● স্টকে আছে':'● স্টক শেষ'}</p><div className="detail-actions"><button disabled={!p.stock} className="primary-btn" onClick={()=>add(p)}><ShoppingBag size={17}/> কার্টে যোগ করুন</button><button className={'outline-btn '+(liked?'liked':'')} onClick={()=>toggleLike(p)}><Heart size={17} fill={liked?'currentColor':'none'}/> পছন্দের তালিকা</button></div><div className="detail-perks"><span><Truck/> ডেলিভারি সুবিধা</span><span><ShieldCheck/> নিরাপদ অর্ডার</span></div></div></main>;
}

function Cart({cart,setCart}) {
 const nav=useNavigate();const total=cart.reduce((s,x)=>s+x.price*x.qty,0);
 return <main className="wrap page"><div className="page-heading"><span className="section-kicker">YOUR SHOPPING BAG</span><h1>আপনার শপিং কার্ট</h1></div>{!cart.length?<div className="empty"><ShoppingBag size={32}/><b>আপনার কার্ট এখনো খালি</b><span>পছন্দের পণ্য যোগ করে কেনাকাটা শুরু করুন।</span><Link className="primary-btn" to="/">শপিং শুরু করুন</Link></div>:<div className="cart-layout"><div className="cart-list">{cart.map(x=><div className="cart-item" key={x.id}><div className="cart-thumb">{x.image_url?<img src={x.image_url} alt={x.name}/>:<ShoppingBag/>}</div><div className="cart-item-info"><b>{x.name}</b><small>{categoryLabel(x.category)}</small><strong>{money(x.price)}</strong></div><div className="qty"><button onClick={()=>setCart(c=>c.map(y=>y.id===x.id?{...y,qty:Math.max(1,y.qty-1)}:y))}><Minus size={14}/></button><b>{x.qty}</b><button onClick={()=>setCart(c=>c.map(y=>y.id===x.id?{...y,qty:y.qty+1}:y))}><Plus size={14}/></button></div><button className="remove" onClick={()=>setCart(c=>c.filter(y=>y.id!==x.id))}><Trash2 size={17}/></button></div>)}</div><aside className="cart-summary"><h3>অর্ডার সারাংশ</h3><div><span>পণ্যের মূল্য</span><b>{money(total)}</b></div><div><span>ডেলিভারি চার্জ</span><small>ঠিকানা অনুযায়ী</small></div><hr/><div className="summary-total"><b>সর্বমোট</b><strong>{money(total)}</strong></div><button className="primary-btn" onClick={()=>nav('/checkout')}>চেকআউট করুন <ArrowRight size={16}/></button><small>চেকআউটে ডেলিভারি তথ্য যোগ করুন</small></aside></div>}</main>;
}

function Wishlist({wishlist,toggleLike,add}) {
 return <main className="wrap page"><div className="page-heading"><span className="section-kicker">YOUR FAVOURITES</span><h1>পছন্দের তালিকা</h1></div>{!wishlist.length?<div className="empty"><Heart size={30}/><b>এখনো কোনো পণ্য সংরক্ষণ করেননি</b><span>পণ্যের হার্ট আইকনে চাপ দিয়ে পছন্দের তালিকায় রাখুন।</span><Link className="primary-btn" to="/">পণ্য দেখুন</Link></div>:<div className="product-grid">{wishlist.map(p=><ProductCard key={p.id} p={p} add={add} liked toggleLike={toggleLike}/>)}</div>}</main>;
}

function Checkout({cart,clearCart}) {
 const [form,setForm]=useState({name:'',phone:'',address:'',payment:'cod',transaction_id:''});const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
 const total=cart.reduce((s,x)=>s+x.price*x.qty,0);const update=e=>setForm({...form,[e.target.name]:e.target.value});
 async function submit(e){e.preventDefault();if(!cart.length)return setMessage('কার্টে কোনো পণ্য নেই।');setBusy(true);setMessage('');
  if(!isSupabaseConfigured){setMessage('অর্ডার জমা দিতে Supabase সংযোগ প্রয়োজন।');setBusy(false);return;}
  const {error}=await supabase.from('orders').insert({customer_name:form.name,phone:form.phone,address:form.address,payment_method:form.payment,transaction_id:form.transaction_id||null,total,status:'pending',items:cart.map(x=>({product_id:x.id,name:x.name,price:x.price,quantity:x.qty}))});
  if(error)setMessage(error.message);else{clearCart();setMessage('আপনার অর্ডার গ্রহণ করা হয়েছে।');}
  setBusy(false);
 }
 return <main className="wrap page checkout"><div className="page-heading"><span className="section-kicker">COMPLETE YOUR ORDER</span><h1>চেকআউট</h1></div><div className="checkout-layout"><form className="form-card" onSubmit={submit}><h3>ডেলিভারি তথ্য</h3><label>আপনার নাম<input required name="name" value={form.name} onChange={update}/></label><label>মোবাইল নম্বর<input required name="phone" inputMode="tel" value={form.phone} onChange={update} placeholder="01XXXXXXXXX"/></label><label>সম্পূর্ণ ঠিকানা<textarea required name="address" value={form.address} onChange={update} placeholder="বাড়ি, রোড, এলাকা, জেলা"/></label><label>পেমেন্ট পদ্ধতি<select name="payment" value={form.payment} onChange={update}><option value="cod">Cash on Delivery</option><option value="bkash">bKash (ম্যানুয়াল যাচাই)</option></select></label>{form.payment==='bkash'&&<label>bKash Transaction ID<input name="transaction_id" value={form.transaction_id} onChange={update} placeholder="TrxID লিখুন"/></label>}<button className="primary-btn" disabled={busy||!cart.length}>{busy?'অর্ডার হচ্ছে...':'অর্ডার নিশ্চিত করুন'}</button>{message&&<p className="notice">{message}</p>}</form><aside className="cart-summary"><h3>আপনার অর্ডার</h3>{cart.map(x=><div key={x.id}><span>{x.name} × {x.qty}</span><b>{money(x.price*x.qty)}</b></div>)}<hr/><div className="summary-total"><b>সর্বমোট</b><strong>{money(total)}</strong></div></aside></div></main>;
}

function Footer(){return <footer className="site-footer"><div className="wrap footer-main"><div className="footer-about"><Link to="/" className="brand footer-brand"><span className="brand-mark">FAS</span><span className="brand-copy"><b>FAS Mini Store</b><small>FASHION • EVERYDAY • YOU</small></span></Link><p>আপনার প্রতিদিনের ফ্যাশন পছন্দের সহজ ঠিকানা।</p><div className="social-links"><a href="#" aria-label="Facebook"><Facebook/></a><a href="#" aria-label="Instagram"><Instagram/></a></div></div><div><h4>কেনাকাটা</h4><Link to="/">সব পণ্য</Link><a href="/#categories">ক্যাটাগরি</a><a href="/#new-arrivals">নতুন কালেকশন</a></div><div><h4>কাস্টমার সাপোর্ট</h4><a href="mailto:support@fasministore.com">যোগাযোগ করুন</a><Link to="/cart">শপিং কার্ট</Link><Link to="/wishlist">পছন্দের তালিকা</Link></div><div><h4>আমাদের প্রতিশ্রুতি</h4><span>দেশজুড়ে ডেলিভারি</span><span>সহজ অর্ডার প্রক্রিয়া</span><span>নিরাপদ কেনাকাটা</span></div></div><div className="footer-bottom"><div className="wrap"><span>© {new Date().getFullYear()} FAS Mini Store. All rights reserved.</span><span>SHOP • STYLE • EVERYDAY</span></div></div></footer>}

export default function App(){
 const [products,setProducts]=useState(demoProducts);
 const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('fas-cart')||'[]')}catch{return []}});
 const [wishlist,setWishlist]=useState(()=>{try{return JSON.parse(localStorage.getItem('fas-wishlist')||'[]')}catch{return []}});
 const [search,setSearch]=useState('');const [initialCategory,setInitialCategory]=useState('All');
 useEffect(()=>{localStorage.setItem('fas-cart',JSON.stringify(cart))},[cart]);
 useEffect(()=>{localStorage.setItem('fas-wishlist',JSON.stringify(wishlist))},[wishlist]);
 useEffect(()=>{if(!isSupabaseConfigured)return;supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false}).then(({data,error})=>{if(!error&&data)setProducts(data)})},[]);
 const count=cart.reduce((s,x)=>s+x.qty,0);
 function add(p){setCart(c=>{const old=c.find(x=>x.id===p.id);return old?c.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...c,{...p,qty:1}]})}
 function toggleLike(p){setWishlist(w=>w.some(x=>x.id===p.id)?w.filter(x=>x.id!==p.id):[...w,p])}
 function chooseCategory(c){setInitialCategory(c);window.location.href='/#all-products'}
 return <><Header count={count} search={search} setSearch={setSearch} wishlistCount={wishlist.length} onCategory={chooseCategory}/><Routes><Route path="/" element={<Store products={products} add={add} search={search} setSearch={setSearch} wishlist={wishlist} toggleLike={toggleLike} initialCategory={initialCategory}/>}/><Route path="/product/:id" element={<ProductDetail products={products} add={add} wishlist={wishlist} toggleLike={toggleLike}/>}/><Route path="/cart" element={<Cart cart={cart} setCart={setCart}/>}/><Route path="/wishlist" element={<Wishlist wishlist={wishlist} toggleLike={toggleLike} add={add}/>}/><Route path="/checkout" element={<Checkout cart={cart} clearCart={()=>setCart([])}/>}/><Route path="*" element={<main className="wrap page"><h1>পৃষ্ঠা পাওয়া যায়নি</h1><Link to="/">হোমে ফিরুন</Link></main>}/></Routes><Footer/><nav className="mobile-bottom"><Link to="/"><ShoppingBag/><span>হোম</span></Link><Link to="/wishlist"><Heart/><span>পছন্দ</span></Link><Link to="/cart"><ShoppingBag/><span>কার্ট ({count})</span></Link></nav></>;
}
