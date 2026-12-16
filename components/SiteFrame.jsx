'use client'
import {useEffect} from 'react'
import {usePathname} from 'next/navigation'

export default function SiteFrame({top,bottom,children}){
 const admin=usePathname()==='/admin'
 useEffect(()=>{document.documentElement.classList.add('enhanced')},[])
 return <>{!admin&&top}{children}{!admin&&bottom}</>
}
