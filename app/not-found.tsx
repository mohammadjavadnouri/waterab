import Link from "next/link";
export default function NotFound(){return <div className="container inner-page empty"><h1>صفحه پیدا نشد</h1><p>ممکن است نشانی صفحه تغییر کرده یا اشتباه وارد شده باشد.</p><Link prefetch={false} href="/محصولات/" className="button primary">رفتن به کاتالوگ محصولات</Link></div>}
