import {site,allowIndex,base} from './site.mjs'
export function metadataFor(page){
 if(!page)return {}
 const title=page.title+' | Taleem Ul Quraan'
 const {url,description,guide,indexable}=page
 const images=page.slug==='index'
  ? [{url:base+'assets/online-quran-lesson-1536.jpg',width:1536,height:1024,alt:'A child in an online Quran lesson'}]
  : [{url:base+'assets/reading-1200.jpg',width:1200,height:800,alt:'A young reader studying the Quran in a mosque'}]
 return {
   title,description,alternates:{canonical:url},
   robots:allowIndex&&indexable?{index:true,follow:true,'max-image-preview':'large'}:{index:false,follow:true},
   openGraph:{title,description,url,siteName:site.name,type:guide?'article':'website',images},
   twitter:{card:'summary_large_image',title,description,images:[images[0].url]}
 }
}
