"use client";
import Link from "next/link";
import {useState} from "react";
import {ShoppingBag, Check, Plus, Minus, ArrowLeft} from "lucide-react";
import {fa} from "@/lib/catalog";
export default function QuoteButton({id}:{id:number}){
 const [qty,setQty]=useState(1),[added,setAdded]=useState(false);
 const add=()=>{try{const cart=JSON.parse(localStorage.getItem("waterab-quote")||"{}");cart[id]=(Number(cart[id])||0)+qty;localStorage.setItem("waterab-quote",JSON.stringify(cart));window.dispatchEvent(new Event("waterab-quote"));setAdded(true)}catch{setAdded(false)}};
 return <div className="quote-action"><div className="quantity"><button aria-label="افزایش تعداد" onClick={()=>setQty(q=>Math.min(999,q+1))}><Plus size={18}/></button><span>{fa(qty)}</span><button aria-label="کاهش تعداد" disabled={qty===1} onClick={()=>setQty(q=>Math.max(1,q-1))}><Minus size={18}/></button></div><button className="button primary quote-add" onClick={add}>{added?<Check size={20}/>:<ShoppingBag size={20}/>} {added?"به سبد استعلام اضافه شد":"افزودن به سبد استعلام"}</button>{added&&<Link prefetch={false} className="quote-view" href="/تتتتتت/">مشاهده سبد استعلام <ArrowLeft size={17}/></Link>}</div>
}
