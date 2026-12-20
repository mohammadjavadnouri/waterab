import type {MetadataRoute} from "next";
import {products,posts,categories,pageUrl,productUrl,categoryUrl,preview} from "@/lib/catalog";
export const dynamic="force-static";
export default function sitemap():MetadataRoute.Sitemap{
 if(preview)return [];
 const staticPaths=["/","/محصولات/","/درباره-ما/","/تماس-با-ما/","/مقالات/","/category/blog/","/category/loleh/"];
 return [...staticPaths.map(path=>({url:pageUrl(path)})),...categories.map(c=>({url:pageUrl(categoryUrl(c.slug))})),...products.map(p=>({url:pageUrl(productUrl(p))})),...posts.map(p=>({url:pageUrl("/"+p.slug+"/"),lastModified:p.modified}))];
}
