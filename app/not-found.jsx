import Link from 'next/link'
export const metadata={title:'Page not found | Taleem Ul Quraan'}
export default function NotFound(){
 return <section className="banner center"><div className="wrap">
  <h1>Page not found</h1>
  <p className="lead">Check the address or return to your lessons.</p>
  <div className="actions"><Link className="btn primary" href="/">Home</Link><Link className="text-link" href="/courses">Browse courses →</Link></div>
 </div></section>
}
