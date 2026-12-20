import Link from "next/link";
import {posts} from "@/lib/catalog";
import Breadcrumb from "@/components/Breadcrumb";
import {seo} from "@/lib/seo";
export const dynamicParams=false;
export function generateStaticParams(){return [{slug:"blog"},{slug:"loleh"}]}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const slug=decodeURIComponent((await params).slug);return seo("مقالات فاضلاب","مطالب آموزشی واترآب درباره لوله و اتصالات فاضلابی.","/category/"+slug+"/")}
export default async function Archive({params}:{params:Promise<{slug:string}>}){const slug=decodeURIComponent((await params).slug);const items=slug==="loleh"?posts.filter(p=>p.title.includes("لوله")):posts;return <div className="container inner-page"><Breadcrumb items={[{label:"مقالات"}]}/><div className="page-heading"><h1>مقالات</h1></div><div className="article-list">{items.map(p=><Link prefetch={false} href={"/"+p.slug+"/"} key={p.slug}><h2>{p.title}</h2><p>{p.body}</p></Link>)}</div></div>}
