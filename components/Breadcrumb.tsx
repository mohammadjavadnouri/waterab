import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import JsonLd from "./JsonLd";
import {domain} from "@/lib/catalog";
export default function Breadcrumb({items}:{items:{label:string,href?:string}[]}){
 const list=[{label:"خانه",href:"/"},...items];
 return <><nav className="breadcrumbs" aria-label="مسیر صفحه">{list.map((i,n)=><span key={n}>{n>0&&<ChevronLeft size={14}/>} {i.href?<Link prefetch={false} href={i.href}>{i.label}</Link>:<span aria-current="page">{i.label}</span>}</span>)}</nav><JsonLd data={{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:list.filter(i=>i.href).map((i,n)=>({"@type":"ListItem",position:n+1,name:i.label,item:domain+encodeURI(i.href!)}))}}/></>
}
