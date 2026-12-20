import Link from "next/link";
import {ArrowLeft} from "lucide-react";
import {type Product,productUrl,categoryUrl,catBySlug,priceText,fa,renderImage} from "@/lib/catalog";
export default function ProductCard({product:p}:{product:Product}){return <article className="product-card">
 <Link prefetch={false} href={productUrl(p)} className="product-image" aria-label={p.name}><img src={renderImage(p.render)} width={640} height={500} loading="lazy" alt={"رندر سه‌بعدی نمونه "+(catBySlug(p.category)?.title||p.name)}/>{p.sizes.length>0&&<span className="size-chip">سایز {p.sizes.map(fa).join(" / ")}</span>}</Link>
 <div className="product-info"><Link prefetch={false} className="product-category" href={categoryUrl(p.category)}>{catBySlug(p.category)?.title}</Link><Link prefetch={false} className="product-name" href={productUrl(p)}>{p.name}</Link>
 <div className="product-bottom"><div><small>قیمت ثبت‌شده</small><strong>{priceText(p.price)}</strong></div><Link prefetch={false} className="product-arrow" href={productUrl(p)} aria-label={"مشاهده "+p.name}><ArrowLeft size={20}/></Link></div></div>
 </article>}
