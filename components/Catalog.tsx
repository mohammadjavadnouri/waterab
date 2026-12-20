"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {Search,SlidersHorizontal,X} from "lucide-react";
import {categories, categoryUrl, categoryProducts, type Product, fa, normalize} from "@/lib/catalog";
import ProductCard from "./ProductCard";
export default function Catalog({items,selected}:{items:Product[],selected?:string}){
 const [query,setQuery]=useState(""),[size,setSize]=useState(""),[sort,setSort]=useState("default");
 useEffect(()=>{const q=new URLSearchParams(location.search).get("q");if(q)setQuery(q)},[]);
 const sizes=Array.from(new Set(items.flatMap(p=>p.sizes))).sort((a,b)=>a-b);
 const filtered=useMemo(()=>{let result=items.filter(p=>(!query||normalize(p.name+" "+p.category+" "+p.sizes.join(" ")).includes(normalize(query)))&&(!size||p.sizes.includes(Number(size))));
 if(sort==="low")result=[...result].sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));if(sort==="high")result=[...result].sort((a,b)=>(b.price??0)-(a.price??0));if(sort==="name")result=[...result].sort((a,b)=>a.name.localeCompare(b.name,"fa"));return result},[items,query,size,sort]);
 return <>
 <div className="catalog-layout">
 <aside className="filter-side"><h2><SlidersHorizontal size={19}/> دسته‌بندی محصولات</h2><Link prefetch={false} className={!selected?"selected":""} href="/محصولات/">همه محصولات</Link>{categories.map(c=><Link prefetch={false} className={selected===c.slug?"selected":""} key={c.slug} href={categoryUrl(c.slug)}>{c.title}<span>{fa(categoryProducts(c.slug).length)}</span></Link>)}</aside>
 <div className="catalog-main"><div className="mobile-categories"><Link prefetch={false} className={!selected?"selected":""} href="/محصولات/">همه محصولات</Link>{categories.map(c=><Link prefetch={false} className={selected===c.slug?"selected":""} key={c.slug} href={categoryUrl(c.slug)}>{c.title}</Link>)}</div>
 <div className="catalog-tools"><label className="catalog-search"><Search size={20}/><input aria-label="جستجوی کاتالوگ" value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجوی نام یا سایز محصول"/>{query&&<button className="clear-search" onClick={()=>setQuery("")} aria-label="پاک کردن جستجو"><X size={15}/></button>}</label><select aria-label="فیلتر سایز" value={size} onChange={e=>setSize(e.target.value)}><option value="">همه سایزها</option>{sizes.map(s=><option value={s} key={s}>{fa(s)} میلی‌متر</option>)}</select><select value={sort} aria-label="مرتب‌سازی" onChange={e=>setSort(e.target.value)}><option value="default">مرتب‌سازی پیش‌فرض</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option><option value="name">نام محصول</option></select></div>
 <div className="catalog-count">{fa(filtered.length)} محصول {size||query?<button onClick={()=>{setSize("");setQuery("")}}>حذف فیلترها</button>:null}</div>
 {filtered.length>0?<div className="product-grid catalog-grid">{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty"><Search size={35}/><h3>محصولی یافت نشد</h3><p>عبارت جستجو یا فیلتر سایز را تغییر دهید.</p><button className="button primary" onClick={()=>{setQuery("");setSize("")}}>نمایش همه</button></div>}</div></div></>
}
