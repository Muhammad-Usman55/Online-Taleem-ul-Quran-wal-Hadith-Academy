'use client'
import {useEffect,useLayoutEffect,useRef} from 'react'
import {preload} from 'react-dom'
import {usePathname,useRouter} from 'next/navigation'

function destination(event){
 const link=event.target.closest('a[href^="/"]')
 if(!link||link.target||link.hasAttribute('download')||link.origin!==location.origin)return
 if(link.pathname===location.pathname||!/^\/[a-z0-9-]*$/.test(link.pathname))return
 return link
}

export default function SiteFrame({top,bottom,children,imageHints}){
 const pathname=usePathname()
 const admin=pathname==='/admin'
 const content=useRef(null)
 const previousPath=useRef(pathname)
 const router=useRouter()
 const lead=imageHints[pathname]
 if(lead)preload(lead.src,{as:'image',imageSrcSet:lead.srcSet,imageSizes:lead.sizes,fetchPriority:'high'})
 useLayoutEffect(()=>{
  if(previousPath.current===pathname)return
  previousPath.current=pathname
  if(admin||!content.current?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  // Start on commit so the old page stays readable while the next one loads.
  // Keep deep links in place while the browser positions the target verse or section.
  const start=location.hash?{opacity:.4}:{opacity:.4,transform:'translateY(8px)'}
  // The homepage artwork extends behind the transparent header. Keep it still.
  const target=pathname==='/'?content.current.querySelector('.opening-text'):content.current
  const animation=(target??content.current).animate([start,{opacity:1,transform:'none'}],{
   duration:240,easing:'cubic-bezier(.2,.7,.25,1)'
  })
  return ()=>animation.cancel()
 },[pathname,admin])
 useEffect(()=>{document.documentElement.classList.add('enhanced')},[])
 useEffect(()=>{
  if(admin)return
  const controller=new AbortController()
  const {signal}=controller
  let timer,lastURL,lastTime=0
  function warm(link){
   const {pathname,search}=link
   if(navigator.connection?.saveData||pathname==='/admin'||pathname==='/dashboard')return
   const url=pathname+search
   const now=performance.now()
   if(lastURL===url&&now-lastTime<1500)return
   lastURL=url
   lastTime=now
   router.prefetch(url)
   const photo=imageHints[pathname]
   if(photo){
    const img=new Image()
    img.sizes=photo.sizes
    img.srcset=photo.srcSet
   }
  }
  function prepare(event){
   const link=destination(event)
   if(!link)return
   if(event.type==='pointerover'&&(event.pointerType!=='mouse'||link.contains(event.relatedTarget)))return
   clearTimeout(timer)
   if(event.type==='pointerover'){
    timer=setTimeout(()=>{if(link.matches(':hover'))warm(link)},65)
   }else warm(link)
  }
  // Catalog HTML has real anchors for search engines and no-JS navigation.
  // Keep hash jumps, external destinations and modified clicks native.
  function navigate(event){
   if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
   const link=destination(event)
   if(!link?.closest('.page-sections'))return
   event.preventDefault()
   router.push(link.pathname+link.search+link.hash)
  }
  document.addEventListener('pointerover',prepare,{signal})
  document.addEventListener('pointerdown',prepare,{signal,passive:true})
  document.addEventListener('focusin',prepare,{signal})
  document.addEventListener('click',navigate,{signal})
  return ()=>{clearTimeout(timer);controller.abort()}
 },[admin,router,imageHints])
 return <>{!admin&&top}<main id="main" ref={content}>{children}</main>{!admin&&bottom}</>
}
