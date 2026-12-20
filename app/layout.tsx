import type {Metadata} from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import {asset,domain,preview} from "@/lib/catalog";
export const metadata:Metadata={metadataBase:new URL(domain),title:{default:"واترآب | لوله کاروگیت و اتصالات فاضلابی",template:"%s | واترآب"},description:"تأمین و عرضه لوله‌های کاروگیت دوجداره، اتصالات، زانو، سیفون، تبدیل، واشر و کوپلر فاضلابی. مشاهده محصولات و استعلام قیمت از واترآب.",robots:{index:!preview,follow:!preview},icons:{icon:asset("/images/original/logo.webp")}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fa" dir="rtl"><body><a className="skip" href="#main">رفتن به محتوای اصلی</a><Header/><main id="main">{children}</main><Footer/><JsonLd data={{"@context":"https://schema.org","@type":"Organization",name:"واترآب",url:domain,logo:domain+"/images/original/logo.webp",telephone:"+988642342781",email:"info@waterab.ir",address:{"@type":"PostalAddress",addressLocality:"ساوه",addressCountry:"IR",streetAddress:"شهر صنعتی کاوه، خیابان یکم، شماره ۱۵"}}}/></body></html>}
