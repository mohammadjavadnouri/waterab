"use client";
import Link from "next/link";
import { Search, Menu, X, Phone, ShoppingBag, ChevronDown, ChevronLeft, ArrowLeft, Factory, MapPin } from "lucide-react";
import { asset,logo,categories,categoryUrl,primaryPhone,fa } from "@/lib/catalog";
import {useEffect,useState} from "react";
export default function Header(){
 const [open,setOpen]=useState(false),[search,setSearch]=useState(false),[query,setQuery]=useState(""),[count,setCount]=useState(0);
 useEffect(()=>{const update=()=>{try{setCount(Object.values(JSON.parse(localStorage.getItem("waterab-quote")||"{}")).reduce<number>((a,b)=>a+(Number(b)||0),0))}catch{setCount(0)} };update();window.addEventListener("waterab-quote",update);window.addEventListener("storage",update);return()=>{window.removeEventListener("waterab-quote",update);window.removeEventListener("storage",update)}},[]);
 return <header className="site-header">
   <div className="topline"><div className="container topline-inner"><span><Factory size={15}/> تأمین و تجهیز اتصالات فاضلابی</span><span className="top-location"><MapPin size={14}/> ساوه، شهر صنعتی کاوه</span><a href={"tel:"+primaryPhone}><Phone size={14}/><b dir="ltr">۰۸۶ - ۴۲۳۴۲۷۸۱</b></a></div></div>
   <div className="container header-main">
    <Link prefetch={false} href="/" className="brand" aria-label="واترآب، صفحه اصلی">{logo&&<img src={asset(logo)} width="52" height="52" alt="لوگوی واترآب"/>}<div><strong>واترآب<span>.</span></strong><small>WATERAB</small></div></Link>
    <nav className="desktop-nav" aria-label="ناوبری اصلی">
     <Link prefetch={false} href="/">صفحه اصلی</Link><div className="nav-dropdown"><Link prefetch={false} href="/محصولات/">محصولات <ChevronDown size={15}/></Link><div className="dropdown-panel">{categories.map(c=><Link prefetch={false} key={c.slug} href={categoryUrl(c.slug)}>{c.title}<ChevronLeft size={14}/></Link>)}</div></div>
     <Link prefetch={false} href="/مقالات/">مقالات</Link><Link prefetch={false} href="/درباره-ما/">درباره ما</Link><Link prefetch={false} href="/تماس-با-ما/">تماس با ما</Link>
    </nav>
    <div className="header-actions"><button className="icon-btn" onClick={()=>setSearch(v=>!v)} aria-label="جستجوی محصولات" aria-expanded={search}>{search?<X size={21}/>:<Search size={21}/>}</button><Link prefetch={false} className="icon-btn cart-button" href="/تتتتتت/" aria-label="سبد استعلام"><ShoppingBag size={21}/>{count>0&&<span>{fa(count)}</span>}</Link><Link prefetch={false} className="button primary header-cta" href="/تماس-با-ما/">استعلام قیمت<ArrowLeft size={16}/></Link><button className="icon-btn mobile-toggle" aria-label={open?"بستن منو":"باز کردن منو"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={26}/>:<Menu size={26}/>}</button></div>
   </div>
   {search&&<form className="container search-panel" action={asset("/محصولات/")}><input name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجوی نام محصول، سایز یا نوع اتصال..." aria-label="جستجو" autoFocus/><button type="submit" className="button primary"><Search size={18}/> جستجو</button></form>}
   {open&&<nav className="mobile-nav container" aria-label="منوی موبایل" onClick={()=>setOpen(false)}><Link prefetch={false} href="/">صفحه اصلی</Link><Link prefetch={false} href="/محصولات/">همه محصولات</Link>{categories.map(c=><Link prefetch={false} className="mobile-sub" key={c.slug} href={categoryUrl(c.slug)}>{c.title}<ChevronLeft size={16}/></Link>)}<Link prefetch={false} href="/مقالات/">مقالات</Link><Link prefetch={false} href="/درباره-ما/">درباره ما</Link><Link prefetch={false} href="/تماس-با-ما/">تماس با ما</Link></nav>}
 </header>
}
