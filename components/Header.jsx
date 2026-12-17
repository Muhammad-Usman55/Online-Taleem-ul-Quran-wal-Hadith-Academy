'use client'
import {useEffect,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {Brand,Icon,MenuLinks} from './Brand'
import MenuGrid from './MenuGrid'

function NavLink(props){
 return <Link {...props} prefetch={false}/>
}

export default function Header({brand,courses,resources,accounts}){
 const pathname=usePathname()
 const home=pathname==='/'
 const [expanded,expand]=useState(false)
 const [menu,show]=useState('')
 const root=useRef(null)
 const burger=useRef(null)
 const [signedIn,setSignedIn]=useState(false)
 const closeTimer=useRef(null)
 const preview=useRef(false)
 const cancelClose=()=>clearTimeout(closeTimer.current)
 const hide=()=>{
   cancelClose()
   preview.current=false
   show('')
 }
 const close=()=>{expand(false);hide()}
 useEffect(()=>{
   close()
   try{setSignedIn(Boolean(sessionStorage.getItem('classroom')))}catch{}
 },[pathname])
 useEffect(()=>()=>clearTimeout(closeTimer.current),[])
 useEffect(()=>{
   const update=e=>setSignedIn(e.detail)
   window.addEventListener('classroom-access',update)
   return ()=>window.removeEventListener('classroom-access',update)
 },[])
 useEffect(()=>{
   const media=matchMedia('(max-width:980px)')
   const outside=e=>{
     // Touch focus precedes the click. Keep the tapped item in place until it fires.
     if(e.type==='focusin'&&!e.target.matches(':focus-visible'))return
     if(!root.current.contains(e.target)) close()
     else {
       const section=e.target.closest('[data-section]')
       if(!section||(e.type==='focusin'&&section.dataset.section!==menu))hide()
     }
   }
   const escape=e=>{
     if(e.key!=='Escape')return
     if(menu){
       root.current.querySelector('[data-menu="'+menu+'"]').focus()
       hide()
     }else if(expanded){close();burger.current.focus()}
   }
   media.addEventListener('change',close)
   document.addEventListener('keydown',escape)
   document.addEventListener('click',outside)
   document.addEventListener('focusin',outside)
   return ()=>{
     media.removeEventListener('change',close)
     document.removeEventListener('keydown',escape)
     document.removeEventListener('click',outside)
     document.removeEventListener('focusin',outside)
   }
 },[menu,expanded])
 useEffect(()=>{
   // Only touch the header when the scroll position crosses its threshold.
   const header=root.current
   let scrolled=false
   const onScroll=()=>{
     const next=window.scrollY>8
     if(next===scrolled)return
     scrolled=next
     header.classList.toggle('scrolled',next)
   }
   onScroll()
   window.addEventListener('scroll',onScroll,{passive:true})
   return ()=>window.removeEventListener('scroll',onScroll)
 },[])
 const active=href=>pathname===href?'page':undefined
 const toggle=id=>{
   cancelClose()
   // A first click after hover confirms the open panel rather than hiding it.
   show(menu===id&&!preview.current?'':id)
   preview.current=false
 }
 const gridMenu=(id,label,items)=>{
   const open=menu===id
   const panelId=id==='courses'?'course-menu':'resource-menu'
   const isCurrent=items.some(([slug])=>pathname==='/'+slug)||(id==='courses'&&pathname==='/courses')
   const hover=e=>{
     if(e.pointerType!=='mouse'||!matchMedia('(min-width:981px)').matches)return
     cancelClose()
     if(!open){
       preview.current=true
       show(id)
     }
   }
   const leave=e=>{
     if(e.pointerType!=='mouse'||!matchMedia('(min-width:981px)').matches)return
     cancelClose()
     closeTimer.current=setTimeout(hide,180)
   }
   const onKeyDown=e=>{
     if(e.key!=='ArrowDown')return
     e.preventDefault()
     cancelClose()
     preview.current=false
     show(id)
     requestAnimationFrame(()=>document.getElementById(panelId)?.querySelector('a')?.focus())
   }
   return <div className="nav-section" data-section={id} onPointerEnter={hover} onPointerLeave={leave}>
     <button className="nav-trigger" type="button" data-menu={id} aria-controls={panelId}
       aria-expanded={open} aria-current={isCurrent?'location':undefined}
       onClick={()=>toggle(id)} onKeyDown={onKeyDown}>
       {label} <Icon name="chevron"/>
     </button>
     <MenuGrid id={panelId} courses={id==='courses'} items={items} open={open}/>
   </div>
 }
 const dropdown=(label,items)=><details data-section={label} className="dropdown" open={menu===label}>
   <summary data-menu={label} onClick={e=>{e.preventDefault();toggle(label)}}>{label} <Icon name="chevron"/></summary>
   <div><MenuLinks items={items}/></div>
 </details>
 return <header ref={root} onClick={e=>{if(e.target.closest('a'))close()}}>
 <div className="wrap header-inner">
   <Brand brand={brand}/>
   <nav id="nav" className={expanded?'open':''} aria-label="Main">
     <NavLink href="/" aria-current={active('/')}>Home</NavLink>
     {gridMenu('courses','Courses',courses)}
     <NavLink href="/teachers" aria-current={active('/teachers')}>Teachers</NavLink>
     <NavLink href="/admissions" aria-current={active('/admissions')}>Pricing</NavLink>
     {gridMenu('resources','Resources',resources)}
     {dropdown('Login',signedIn?[['dashboard','My classroom'],...accounts]:accounts)}
     <NavLink href="/contact" className={'mobile-contact'+(home?' mobile-trial':'')}>Contact us</NavLink>
     <NavLink href="/free-trial" className="mobile-contact mobile-trial">Free trial</NavLink>
   </nav>
   <NavLink className={'btn primary contact'+(home?' home-contact':'')} href={home?'/contact':'/free-trial'}>
     <span aria-hidden={!home}><Icon name="chat"/>Contact us</span>
     <span aria-hidden={home}>Free trial <Icon name="arrow"/></span>
   </NavLink>
   <button className="toggle" type="button" ref={burger} aria-label="Navigation menu" aria-expanded={expanded} aria-controls="nav"
     onClick={()=>expand(!expanded)} onKeyDown={e=>{if(e.key==='Tab'&&!e.shiftKey&&expanded){e.preventDefault();root.current.querySelector('nav a').focus()}}}>
     <span/><span/><span/>
   </button>
 </div></header>
}
