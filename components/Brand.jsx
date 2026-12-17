import Link from 'next/link'

export function Icon({name}){
 return <svg className={'icon '+name} aria-hidden="true"><use href={'#'+name}/></svg>
}
export function Brand({brand,admin=false}){
 return <Link className={admin?'o-brand':'brand'} href="/" prefetch={false} aria-label={brand.name+' home'}>
   <img src="/assets/mark.svg" alt="" width={admin?46:60} height={admin?46:58}/>
   <span>{brand.shortName}{' '}<small>{brand.subtitle}</small></span>
 </Link>
}
export function MenuLinks({items}){
 return items.map(([id,name])=><Link key={id} href={'/'+id} prefetch={false}>{name}</Link>)
}
