import data from "./data.json";
export type Product = {id:number;name:string;slug:string;category:string;price:number|null;sizes:number[];angle:number|null;description:string;specs:{label:string;value:string}[];photos:string[];render:string;source:string;inStock:boolean};
export type Post = {slug:string;title:string;body:string;modified:string};
export const products:Product[]=data.products;
export const posts:Post[]=data.posts;
export const {about,logo,imported}=data;
export const categories=[
 {slug:"لوله",title:"لوله کاروگیت",desc:"لوله‌های دوجداره فاضلابی",render:"pipe"},
 {slug:"سیفون",title:"سیفون",desc:"سیفون‌های انشعاب فاضلابی",render:"trap"},
 {slug:"زانو",title:"زانو",desc:"تغییر مسیر خط لوله",render:"elbow-90"},
 {slug:"تبدیل",title:"تبدیل",desc:"اتصال قطرهای مختلف",render:"reducer"},
 {slug:"سه-راهی",title:"سه‌راهی",desc:"انشعابات خطوط فاضلاب",render:"tee-45"},
 {slug:"چهارراه",title:"چهارراه",desc:"اتصال چند شاخه",render:"cross-90"},
 {slug:"واشر",title:"واشر",desc:"آب‌بندی اتصالات",render:"gasket"},
 {slug:"کوپلر",title:"کوپلر",desc:"اتصال دو سر لوله",render:"coupler"},
 {slug:"دریچه-بازدید",title:"دریچه بازدید",desc:"دسترسی به خطوط فاضلاب",render:"access"},
 {slug:"اتصال",title:"اتصالات",desc:"انواع اتصالات پلی‌اتیلن",render:"tee-90"},
];
export const catBySlug=(slug:string)=>categories.find(c=>c.slug===slug);
export const basePath=process.env.NEXT_PUBLIC_BASE_PATH||"";
export const asset=(path:string)=>basePath+path;
export const renderImage=(key:string)=>asset("/images/render/"+(key==="tee"?"tee-90":key)+".webp");
export const productUrl=(p:Product)=>"/product/"+p.slug+"/";
export const categoryUrl=(slug:string)=>"/product-category/"+slug+"/";
export const fa=(n:number)=>n.toLocaleString("fa-IR");
export const priceText=(n:number|null)=>n?fa(n)+" تومان":"استعلام قیمت";
export const primaryPhone="08642342781";
export const commercialPhone="09109104907";
export const domain="https://waterab.ir";
export const preview=process.env.NEXT_PUBLIC_PREVIEW_MODE==="1";
export const pageUrl=(path:string)=>domain+encodeURI(path);
export const categoryProducts=(slug:string)=>slug==="اتصال"?products.filter(p=>p.category!=="لوله"):products.filter(p=>p.category===slug);
export const countProducts=(slug:string)=>categoryProducts(slug).length;
export const normalize=(s:string)=>s.toLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[۰-۹]/g,c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c))).replace(/[٠-٩]/g,c=>String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[\s\u200c-]+/g," ").trim();
