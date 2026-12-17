import {cache} from 'react'
import {pages} from './catalog.mjs'
import {connect,storageAvailable} from './database.mjs'
import {site} from './site.mjs'

const homeIntro='Live online Quran classes for kids and adults. From your first Arabic letters to reciting with Tajweed, learn at your own pace with a dedicated teacher.'
const lead=/<p class="lead">([^<]+)<\/p>/
const courses=new Map(site.courses.map(c=>[c.slug,c.name]))
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function originalIntro(p){
 if(p.slug==='index')return homeIntro
 if(p.slug==='free-trial'||(site.demo&&['terms','refunds','cookies','disclaimer'].includes(p.slug)))return
 return p.html.match(lead)?.[1].replaceAll('&amp;','&').replaceAll('&quot;','"')
}
const editable=p=>p&&!['404','dashboard','student-login','teacher-login','sitemap'].includes(p.slug)&&!p.slug.startsWith('juz-')

export function editorialPages(edits){
 const map=new Map(edits.map(item=>[item.slug,item]))
 return [...pages.values()].filter(editable).map(p=>{
  const edit=map.get(p.slug),intro=originalIntro(p)
  return {slug:p.slug,name:courses.get(p.slug)||p.title,course:courses.has(p.slug),
   group:courses.has(p.slug)?'Courses':p.slug.startsWith('study-')?'Study notes':p.slug.startsWith('topic-')?'Topics':'Main pages',
   title:p.title,description:p.description,body:'',intro:intro||'',hasIntro:!!intro,...edit}
 })
}

export const pricingPaths=['index','admissions','free-trial','contact']
function withTuition(p,row){
 if(!row)return p
 const rates=JSON.parse(row.rates)
 const currencies=Object.keys(rates)
 const options=currencies.map(c=>'<option>'+c+'</option>').join('')
 let html=p.html
 for(const f of site.fees){
  const encode=r=>JSON.stringify(r).replaceAll('"','&quot;')
  const current=Object.fromEntries(currencies.map(c=>[c,rates[c][f.classes]]))
  html=html.replaceAll(encode(f.rates),encode(current))
  html=html.replace('<strong>USD '+f.rates.USD+'</strong>','<strong>'+currencies[0]+' '+current[currencies[0]]+'</strong>')
 }
 html=html.replace(/(<select id="(?:currency|unit)">).*?(<\/select>)/g,'$1'+options+'$2')
  .replace(/<p class="demo"[^>]*>.*?<\/p>/g,'')
  .replace('Demo trial','Trial class')
  .replace('Sample fees for one learner. Confirm the current rate with the academy.','For one learner in a private online class.')
  .replace(escape(site.trial),()=>escape(row.trial))
 return {...p,html}
}

export const publicPage=cache(async slug=>{
 let p=pages.get(slug)
 if(!editable(p))return p
 if(!storageAvailable)return slug==='index'?{...p,intro:homeIntro}:p
 let edit
 try{
  const query=await connect()
  if(pricingPaths.includes(slug))p=withTuition(p,(await query('SELECT rates,trial FROM tuition WHERE id=1'))[0])
  edit=(await query('SELECT title,description,intro,body FROM page_edits WHERE slug=$1',[slug]))[0]
 }catch{
  console.warn('Website editor storage unavailable. Serving the original page.')
 }
 const intro=edit?.intro||originalIntro(p)
 if(!edit)return slug==='index'?{...p,intro}:p
 const {title,description,body}=edit
 let html=edit.intro?p.html.replace(lead,()=>'<p class="lead">'+escape(edit.intro)+'</p>'):p.html
 if(body){
  const section='<div class="wrap published-note">'+escape(body).split(/\n+/).map(t=>'<p>'+t+'</p>').join('')+'</div>'
  if(slug==='index')html=section+html
  else if(html.includes('class="banner '))html=html.replace('</section>',()=>'</section>'+section)
  else if(lead.test(html))html=html.replace(lead,m=>m+section)
  else html+=section
 }
 const update=s=>{
  if(s['@type']==='BreadcrumbList'){
   return {...s,itemListElement:s.itemListElement.map(item=>item.item===p.url?{...item,name:title}:item)}
  }
  return {...s,name:courses.get(slug)||title,description,...(s.headline?{headline:title}:{})}
 }
 const schema=Array.isArray(p.schema)?p.schema.map(update):update(p.schema)
 return {...p,title,description,html,intro,schema}
})
