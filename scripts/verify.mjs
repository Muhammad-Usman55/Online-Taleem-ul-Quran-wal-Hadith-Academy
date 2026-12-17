import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {phone} from '../lib/site.mjs'
import {pages} from '../lib/catalog.mjs'

const dir=join(process.cwd(),'.next','server','app')
if(!existsSync(dir))throw Error('Run npm run build first.')
const read=file=>readFileSync(join(dir,file),'utf8')
const office=read('admin.html')
assert(office.includes('noindex')&&!office.includes('academy-office=')&&!office.includes('example.test'),'Check admin shell')
for(const role of ['student','teacher']){
 assert(!read(role+'-login.html').includes('Use demo account'),'Sample login must be disabled')
}
const titles=new Set(),descriptions=new Set(),urls=new Set()
const targetIds=new Map(),links=[]
const checkedAssets=new Set()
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
 titles.add(title)
 assert.equal(new URL(canonical).pathname,slug==='index'?'/':'/'+slug)
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'Check H1 on '+slug)
 const schema=JSON.parse(html.match(/application\/ld\+json">([^<]+)<\/script>/)[1])
 assert([schema].flat().every(s=>s['@type']),'Check schema on '+slug)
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
