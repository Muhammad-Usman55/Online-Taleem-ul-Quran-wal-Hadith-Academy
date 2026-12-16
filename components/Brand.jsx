import Link from 'next/link'

export function Icon({name}){
 return <svg className={'icon '+name} aria-hidden="true"><use href={'#'+name}/></svg>
}
export function Brand(){
 return <Link className="brand" href="/" prefetch={false} aria-label="Taleem Ul Quraan wl Hadees Academy home">
   <img src="/assets/mark.svg" alt="" width="60" height="58"/>
   <span>Taleem Ul Quraan<small>WL HADEES ACADEMY</small></span>
 </Link>
}
export function MenuLinks({items}){
 return items.map(([id,name])=><Link key={id} href={'/'+id} prefetch={false}>{name}</Link>)
}
