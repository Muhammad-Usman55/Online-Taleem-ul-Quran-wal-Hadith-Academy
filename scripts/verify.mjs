import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {brand,phone,site} from '../lib/site.mjs'
import {pages} from '../lib/catalog.mjs'
import {lessons} from '../source/course-lessons.mjs'
import {worship} from '../source/worship.mjs'
import {learningGuides} from '../source/learning-guides.mjs'

const dir=join(process.cwd(),'.next','server','app')
if(!existsSync(dir))throw Error('Run npm run build first.')
const read=file=>readFileSync(join(dir,file),'utf8')
const blog=read('blog.html')
for(const guide of learningGuides){
 const {id,title,targetKeyword,course,sections}=guide
 const item=pages.get(id),html=read(id+'.html')
 const keyword=targetKeyword.toLowerCase()
 assert(item.guide&&item.indexable&&item.schema[0]['@type']==='BlogPosting','Article metadata for '+id)
 assert.equal(item.schema[0].keywords,targetKeyword)
 assert.equal(item.title,title)
 assert(guide.intro.toLowerCase().includes(keyword)&&guide.description.toLowerCase().includes(keyword),'Keyword coverage on '+id)
 assert(blog.includes('href="/'+id+'" data-keywords="'+targetKeyword+'"'),'Search entry for '+id)
 assert(read(site.courses[course].slug+'.html').includes('href="/'+id+'"'),'Course link to '+id)
 assert.equal((html.match(/<h2 id="step-\d+">/g)||[]).length,sections.length,'Article headings on '+id)
 assert(html.includes('id="reflection"'),'Study notes for '+id)
}
const prayers=worship.filter(g=>g.prayer)
assert.deepEqual(prayers.map(g=>[g.prayer,g.units]),[['Fajr',2],['Dhuhr',4],['Asr',4],['Maghrib',3],['Isha',4]])
for(const guide of worship){
 const html=read(guide.id+'.html')
 const item=pages.get(guide.id)
 assert(item.guide&&item.indexable&&item.schema[0]['@type']==='BlogPosting','Article metadata for '+guide.id)
 assert(blog.includes('href="/'+guide.id+'"')&&html.includes('id="reflection"'),'Blog navigation for '+guide.id)
 assert.equal((html.match(/<h2 id="step-\d+">/g)||[]).length,guide.sections.length,guide.id+' headings')
 for(const [url] of guide.sources){
  assert(html.includes('href="'+url.replace(/^([a-z0-9-]+)\.html/,'/$1')+'"'),'Missing source on '+guide.id)
 }
 if(guide.prayer||guide.short==='Namaz'){
  for(const p of prayers)assert(html.includes('href="/'+p.id+'"'),'Missing prayer link on '+guide.id)
 }
}
const office=read('admin.html')
assert.equal(brand.shortName+' '+brand.subtitle,brand.name,'Check the two lines of the academy name')
const academyName=brand.name.replaceAll('&','&amp;')
assert(office.includes(' | '+academyName+'</title>'),'Check admin title')
assert(office.includes('noindex')&&!office.includes('academy-office=')&&!office.includes('example.test'),'Check admin shell')
for(const role of ['student','teacher']){
 assert(!read(role+'-login.html').includes('Use demo account'),'Sample login must be disabled')
}
const titles=new Set(),descriptions=new Set(),urls=new Set()
const targetIds=new Map(),links=[]
const checkedAssets=new Set()
assert.deepEqual(Object.keys(lessons).sort(),site.courses.map(c=>c.slug).sort(),'Course lesson coverage')
const prompts=new Set(),courseQuestions=new Set()
for(const [slug,page] of pages){
 if(slug==='404')continue
 const html=read(slug+'.html')
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size,'Duplicate id on '+slug)
 targetIds.set(slug,new Set(ids))
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1]
 const desc=html.match(/name="description" content="([^"]+)"/)?.[1]
 const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1]
 assert(title&&desc&&canonical&&!titles.has(title),'Metadata on '+slug)
 assert(title.endsWith(' | '+academyName)&&html.includes('property="og:site_name" content="'+academyName+'"'),'Academy name on '+slug)
 titles.add(title)
 assert.equal(new URL(canonical).pathname,slug==='index'?'/':'/'+slug)
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'Check H1 on '+slug)
 const schema=JSON.parse(html.match(/application\/ld\+json">([^<]+)<\/script>/)[1])
 assert([schema].flat().every(s=>s['@type']),'Check schema on '+slug)
 if(Object.hasOwn(lessons,slug)){
   const example=lessons[slug]
   const course=site.courses.find(c=>c.slug===slug)
   assert.deepEqual(schema[0].teaches,course.steps.map(([skill])=>skill),slug+' outline')
   assert(example.related!==slug&&Object.hasOwn(lessons,example.related),'Related course on '+slug)
   assert(!prompts.has(example.prompt),'Repeated lesson prompt on '+slug)
   prompts.add(example.prompt)
   const includes=text=>html.includes(text.replaceAll('&','&amp;').replaceAll('"','&quot;'))
   assert(page.description.endsWith(example.preview),'Check default description on '+slug)
   for(const text of [example.prepare,example.prompt,example.answer])assert(includes(text),'Missing lesson content on '+slug)
   assert.equal(example.questions.length,3,slug+' questions')
   for(const [question,answer] of example.questions){
     assert(!courseQuestions.has(question)&&includes(question)&&includes(answer),'Check course question on '+slug)
     courseQuestions.add(question)
   }
 }
 if(page.indexable){
   assert(!descriptions.has(desc),'Repeated description on '+slug)
   descriptions.add(desc)
   urls.add(new URL(canonical).href)
 }else assert(html.includes('content="noindex'),'Expected noindex for '+slug)
 // Check every responsive candidate, including sizes the local browser won't use.
 for(const [img] of html.matchAll(/<img\s[^>]*>/gi)){
   const src=img.match(/\ssrc="([^"]+)"/i)?.[1]
   assert(src&&/\salt="/i.test(img),'Image missing src or alt on '+slug)
   assert(/\swidth="\d+"/i.test(img)&&/\sheight="\d+"/i.test(img),'Image dimensions on '+slug)
   if(src.endsWith('.svg'))continue
   const set=img.match(/\ssrcset="([^"]+)"/i)?.[1]
   assert(set&&/\ssizes="/i.test(img),'Responsive image missing on '+slug)
   for(const item of set.split(',')){
     const [asset,width]=item.trim().split(/\s+/)
     assert(asset.startsWith('/assets/photos/')&&existsSync('public'+asset)&&/^\d+w$/.test(width),'Bad image on '+slug+' '+asset)
   }
   if(/fetchpriority="high"/i.test(img)){
     assert(html.split('</head>')[0].includes(set),'Missing lead image preload on '+slug)
   }
 }
 for(const [,link] of html.matchAll(/(?:href|src|action)="([^"]+)"/g)){
   if(link.startsWith('tel:')){
     assert(phone&&link==='tel:'+phone,'Invalid phone link on '+slug)
     continue
   }
   if(/^https?:/.test(link)||link.startsWith('/_next/')||link.startsWith('/api/'))continue
   if(link.startsWith('/assets/')){
     if(checkedAssets.has(link))continue
     const {pathname,hash}=new URL(link,'http://localhost')
     const file='public'+pathname
     assert(existsSync(file),'Missing '+pathname)
     if(hash&&pathname.endsWith('.svg')){
       const ids=[...readFileSync(file,'utf8').matchAll(/\sid=["']([^"']+)["']/g)].map(m=>m[1])
       assert(ids.includes(hash.slice(1)),'Missing SVG target '+link)
     }
     checkedAssets.add(link)
     continue
   }
   if(link==='/admin')continue
   const [path,hash]=link.split('#')
   const target=path===''?slug:path.split('?')[0].slice(1)||'index'
   links.push([slug,target,hash])
 }
}
for(const [slug,target,hash] of links){
 assert(targetIds.has(target),'Broken route '+slug+' to '+target)
 if(hash)assert(targetIds.get(target).has(hash),'Broken fragment '+slug+' to '+target+'#'+hash)
}
if(phone){
 const contact=read('contact.html')
 assert(contact.includes('href="tel:'+phone+'"')&&contact.includes('data-number="'+phone.slice(1)+'"'),'Contact links')
 assert(read('index.html').includes('href="https://wa.me/'+phone.slice(1)+'"'),'Footer WhatsApp')
}
const referencePages=readFileSync('page-coverage.csv','utf8').trim().split(/\r?\n/).slice(1)
for(const row of referencePages){
 const slug=row.split(',').at(-1).replace(/\.html$/,'')
 assert(targetIds.has(slug),'Missing reference page '+slug)
}
const contents=read('sitemap.html').split('class="wrap block site-map"')[1].split('</main>')[0]
const catalogLinks=[...contents.matchAll(/href="\/([^"]*)"/g)].map(m=>m[1]||'index')
const expected=[...targetIds.keys()].filter(slug=>!['dashboard','sitemap'].includes(slug))
assert.deepEqual(catalogLinks.sort(),expected.sort(),'Check public directory coverage')
const activities=new Set()
for(const [slug,p] of pages){
 if(!slug.startsWith('study-')||p.guide)continue
 const exercise=p.html.match(/<h2>(.*?)<\/h2><p>(.*?)<\/p>/)?.[2]
 assert(exercise&&!activities.has(exercise),'Missing or repeated activity on '+slug)
 activities.add(exercise)
}
console.log('Checked',referencePages.length,'reference routes,',catalogLinks.length,'directory links and',activities.size,'unique activities.')
const sitemap=new Set([...read('sitemap.xml.body').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).href))
assert.deepEqual(sitemap,urls)
const source=readFileSync('source/quran-uthmani.txt','utf8').split(/\r?\n/).filter(s=>/^\d+\|/.test(s))
assert.equal(source.length,6236)
assert.equal((read('read-quran.html').match(/data-count="/g)||[]).length,114)
let n=0
for(let part=1;part<=30;part++){
 const file='juz-'+String(part).padStart(2,'0')+'.html'
 for(const [,surah,verse,line] of read(file).matchAll(/id="v(\d+)-(\d+)">.*?<p lang="ar" dir="rtl">([^<]+)<\/p>/g)){
  assert.equal([surah,verse,line].join('|'),source[n++],file+' '+surah+':'+verse)
 }
}
assert.equal(n,source.length)
const opening=[...read('index.html').matchAll(/<li><span>([^<]+)<\/span> <bdi>/g)].map(m=>m[1])
assert.deepEqual(opening,source.slice(0,7).map(line=>line.split('|')[2]))
console.log('Checked',titles.size,'pages,',links.length,'links,',urls.size,'sitemap URLs and',n,'verses.')
