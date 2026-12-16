'use client'
import {usePathname} from 'next/navigation'

export default function SiteFrame({top,bottom,children}){
 const admin=usePathname()==='/admin'
 return <>{!admin&&top}{children}{!admin&&bottom}</>
}
