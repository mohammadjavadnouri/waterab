"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {ShoppingBag,Trash2,Plus,Minus,Mail,Phone,Copy,Check,ArrowLeft} from "lucide-react";
import {products,fa,productUrl,renderImage,priceText,primaryPhone} from "@/lib/catalog";
type Cart=Record<string,number>;
export default function QuoteCart(){
 const [cart,setCart]=useState<Cart>({}),[ready,setReady]=useState(false),[copied,setCopied]=useState(false);
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem("waterab-quote")||"{}"))}catch{}setReady(true)},[]);
 const change=(id:number,qty:number)=>{const updated={...cart};if(qty<=0)delete updated[id];else updated[id]=qty;setCart(updated);localStorage.setItem("waterab-quote",JSON.stringify(updated));window.dispatchEvent(new Event("waterab-quote"))};
 const items=products.filter(p=>cart[p.id]>0);
 const total=items.reduce((a,p)=>a+(p.price??0)*cart[p.id],0);
 const text="سلام، برای محصولات زیر درخواست استعلام قیمت دارم:\n"+items.map(p=>p.name+" — تعداد: "+fa(cart[p.id])).join("\n");
 if(!ready)return <div className="empty">در حال بارگذاری سبد استعلام…</div>;
 if(!items.length)return <div className="empty"><ShoppingBag size={40}/><h2>سبد استعلام شما خالی است</h2><p>محصولات مورد نظرتان را از کاتالوگ انتخاب کنید.</p><Link prefetch={false} className="button primary" href="/محصولات/">انتخاب محصولات <ArrowLeft size={18}/></Link></div>;
 return <div className="quote-layout"><div className="quote-list">{items.map(p=><div key={p.id} className="quote-line"><Link prefetch={false} href={productUrl(p)} className="quote-image"><img src={renderImage(p.render)} width={640} height={500} alt={p.name}/></Link><div><Link prefetch={false} href={productUrl(p)}>{p.name}</Link><small>{priceText(p.price)}</small></div><div className="quantity"><button onClick={()=>change(p.id,cart[p.id]+1)} aria-label="افزایش تعداد"><Plus size={16}/></button><span>{fa(cart[p.id])}</span><button onClick={()=>change(p.id,cart[p.id]-1)} aria-label="کاهش تعداد"><Minus size={16}/></button></div><button className="icon-btn delete" aria-label="حذف محصول" onClick={()=>change(p.id,0)}><Trash2 size={19}/></button></div>)}</div><aside className="quote-summary"><h2>خلاصه درخواست</h2><p>جمع قیمت‌های ثبت‌شده</p><strong>{priceText(total||null)}</strong><small>قیمت‌ها قطعی نیستند. نهایی‌کردن سفارش پس از بررسی کارشناسان واترآب انجام می‌شود.</small><a className="button primary" href={"mailto:info@waterab.ir?subject="+encodeURIComponent("استعلام قیمت محصولات واترآب")+"&body="+encodeURIComponent(text)}><Mail size={18}/> ارسال درخواست با ایمیل</a><a href={"tel:"+primaryPhone} className="button secondary"><Phone size={18}/> تماس با فروش</a><button className="button secondary" onClick={async()=>{try{await navigator.clipboard.writeText(text);setCopied(true)}catch{setCopied(false)}}}>{copied?<Check size={18}/>:<Copy size={18}/>} {copied?"کپی شد":"کپی لیست محصولات"}</button></aside></div>
}
