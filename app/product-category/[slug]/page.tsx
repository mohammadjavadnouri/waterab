import {notFound} from "next/navigation";
import {categories,catBySlug,categoryProducts,categoryUrl,fa} from "@/lib/catalog";
import Breadcrumb from "@/components/Breadcrumb";
import Catalog from "@/components/Catalog";
import {seo} from "@/lib/seo";
export const dynamicParams=false;
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
type Params={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Params){const slug=decodeURIComponent((await params).slug);const c=catBySlug(slug);return c?seo("خرید و قیمت "+c.title,"مشاهده انواع "+c.title+" و استعلام قیمت از واترآب.",categoryUrl(c.slug),"/images/render/"+c.render+".webp"):{}}
export default async function CategoryPage({params}:Params){const slug=decodeURIComponent((await params).slug);const c=catBySlug(slug);if(!c)notFound();return <div className="container inner-page"><Breadcrumb items={[{label:"محصولات",href:"/محصولات/"},{label:c.title}]}/><div className="page-heading"><h1>{c.title}</h1><p>{c.desc} | {fa(categoryProducts(c.slug).length)} محصول، مشاهده مشخصات و استعلام قیمت.</p></div><Catalog items={categoryProducts(c.slug)} selected={c.slug}/></div>}
