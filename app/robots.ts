import type {MetadataRoute} from "next";
import {domain,preview} from "@/lib/catalog";
export const dynamic="force-static";
export default function robots():MetadataRoute.Robots{return preview?{rules:{userAgent:"*",allow:"/"}}:{rules:{userAgent:"*",allow:"/",disallow:["/my-account/","/checkout/","/cart/","/تتتتتت/"]},sitemap:domain+"/sitemap.xml",host:domain}}
