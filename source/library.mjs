export default function library({notes:entries,guides,read,esc,feature,page,button,action,courses,links,label,arrow}){
 const source=read('source/quran-uthmani.txt')
 const copyright=source.slice(source.indexOf('# PLEASE'))
 const meta=read('source/quran-data.xml')
 const chapters=[...meta.matchAll(/<sura index="(\d+)" ayas="(\d+)" .*? tname="([^"]+)"/g)]
 const starts=[...meta.matchAll(/<juz index="(\d+)" sura="(\d+)" aya="(\d+)"/g)].map(m=>m[2]+':'+m[3])
 const verses=source.split(/\r?\n/).filter(l=>/^\d+\|/.test(l)).map(line=>line.split('|'))
 if(verses.length!==6236||chapters.length!==114||starts.length!==30||!copyright.includes('Tanzil'))throw Error('Check the Quran source files')
 let position=0
 for(const [,num,count] of chapters)for(let a=1;a<=+count;a++){
  const [s,v]=verses[position++]
  if(+s!==+num||+v!==a)throw Error('Verse sequence error')
 }
 const refs=verses.map(([s,n])=>s+':'+n)
 const cuts=starts.map(ref=>refs.indexOf(ref)).concat(verses.length)
 const filename=i=>'juz-'+String(i+1).padStart(2,'0')
 const verseName=ref=>chapters[Number(ref.split(':')[0])-1][3]+' '+ref
 const credit=`<p class="credit">Uthmani Quran text and chapter data from <a href="https://tanzil.net/" target="_blank" rel="noopener">Tanzil Project</a>. <a href="https://tanzil.net/docs/text_license" rel="noopener" target="_blank">Text licence</a></p>`
 const names=[...meta.matchAll(/<sura index="\d+" .*? name="([^"]+)".*? ename="([^"]+)"/g)]
 const chapterLinks=chapters.map(([,s,count,title],i)=>{
  const position=refs.indexOf(s+':1'),j=cuts.findIndex(c=>c>position)-1
  const [,arabic,english]=names[i]
  return `<a href="${filename(j)}.html#v${s}-1" data-count="${count}" data-name="${esc(english)}"><span>${s}</span><div><strong>${esc(title)}</strong><small>${count} verses · Juz ${j+1}</small></div><bdi dir="rtl" lang="ar">${arabic}</bdi></a>`
 }).join('')
 page('read-quran','Read Quran Online by Surah or Juz','Find all 114 surahs and 30 Juz of the Quran in Arabic. Search by name or verse number, adjust the Arabic text size and bookmark your place.',
 `${feature('Quran reader','Read the <em>Quran</em>','Choose a surah or Juz. Use the bookmark beside a verse to save your place on this device.','<a class="btn primary more" id="resume" hidden></a>')}
 <div class="wrap library-reader" data-starts="${starts.join(',')}">
  <div class="finder-controls interactive">
    <div class="browse-mode"><button type="button" aria-pressed="true" aria-controls="chapter-list">Surah</button><button type="button" aria-pressed="false" aria-controls="parts-list">Juz</button></div>
    <input id="surah-search" type="search" aria-label="Search the Quran by surah name or reference" placeholder="Try Yaseen, 36 or 2:255" dir="auto">
  </div>
  <p class="finder-result" role="status"></p>
  <div class="chapter-list" id="chapter-list">${chapterLinks}</div>
  <div class="juz-grid" id="parts-list">${starts.map((r,i)=>`<a href="${filename(i)}.html"><strong>Juz ${i+1}</strong><span>${esc(verseName(r))}</span>${arrow}</a>`).join('')}</div>${credit}</div>`,'CollectionPage')
 starts.forEach((start,i)=>{
  if(cuts[i]<0||cuts[i]>=cuts[i+1])throw Error('Invalid Juz data')
  const chunk=verses.slice(cuts[i],cuts[i+1])
  const end=refs[cuts[i+1]-1]
  const range=`${verseName(start)} to ${verseName(end)}`
  const chooser=`<select id="ayah-select" aria-label="Go to verse">${chunk.map(([s,v])=>`<option value="${s}:${v}">${s}:${v}</option>`).join('')}</select>`
  const group=`<select id="juz-select" aria-label="Go to Juz">${starts.map((s,n)=>`<option value="${filename(n)}.html"${i===n?' selected':''}>Juz ${n+1}</option>`).join('')}</select>`
  page(filename(i),`Read Juz ${i+1} in Arabic`, `Read Juz ${i+1} from ${range}. Change the Arabic font size, jump to a verse and save your place.`,
  `<div class="wrap reader">
    ${action('read-quran.html','All Surahs & Juz')}<h1>Juz ${i+1}</h1><p>${esc(range)}</p>${credit}
    <div class="reader-bar interactive">${group}${chooser}<button type="button" id="smaller" aria-label="A− Decrease Arabic text size">A−</button><button type="button" id="larger" aria-label="A+ Increase Arabic text size">A+</button></div>
    <div class="reader-notice" role="status"></div>
    <!--\n${copyright}\n-->
    ${chunk.map(([s,v,txt],n)=>`${n===0||+v===1?`<h2>${esc(chapters[+s-1][3])} <bdi lang="ar" dir="rtl">${names[+s-1][1]}</bdi></h2>`:''}
    <div class="verse" id="v${s}-${v}"><button class="interactive" type="button" aria-pressed="false" aria-label="Bookmark verse ${s}:${v}">${s}:${v}<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M6 4h12v17l-6-4-6 4z" stroke="currentColor" stroke-width="1.7"/></svg></button><p lang="ar" dir="rtl">${esc(txt)}</p></div>`).join('')}
    <div class="course-links">${i?action(filename(i-1)+'.html','Previous Juz'):action('read-quran.html','All Juz')}${i<29?button(filename(i+1)+'.html','Next Juz'):action('read-quran.html','All Juz')}</div>
  </div>`)
 })
 const passages={
  'reading-the-final-ten-surahs':'105:1','reading-surah-ash-sharh':'94:1',
  'exploring-the-structure-of-the-quran':starts[1],
  'reading-surah-al-mulk':'67:1','a-study-plan-for-al-baqarah':'2:1',
  'learning-about-laylat-al-qadr':'97:1','a-reading-map-for-al-kahf':'18:1',
  'studying-ayat-al-kursi':'2:255','a-morning-reading-of-ya-sin':'36:1',
  'reflecting-on-ad-duha':'93:1','reading-al-falaq-before-a-busy-day':'113:1',
  'lessons-from-surah-yusuf':'12:1','introducing-the-quran-to-a-new-reader':'1:1'
 }
 function readingLink(id){
   const ref=passages[id.slice(6)]
   if(!ref)return ''
   const offset=refs.indexOf(ref)
   if(offset<0)throw Error('Unknown reading reference '+ref)
   const juz=cuts.findIndex(c=>c>offset)-1
   return action(filename(juz)+'.html#v'+ref.replace(':','-'),'Read '+verseName(ref))
 }
 const categories={
  P:['Wudu and Salah',1,3,'Learn how to make Wudu and perform the five daily prayers. Start with the full Namaz guide or choose the prayer you want to learn.'],
  K:['Islamic knowledge',5,3,'Describe the situation in your own words, then write down which point needs clarification from a teacher.'],
  C:['Online classes',2,1,'Before the call, choose one question for the tutor. Afterwards, note the reply and decide whether the arrangement fits your week.'],
  M:['Memorisation',2,2,'Use a short passage you have already studied. Keep a record of where you needed help and repeat the same check tomorrow.'],
  L:['Learning the Quran',1,0,'Open your reading copy and write down the page and verse. Choose one small task you can repeat independently.'],
  Y:['Quran for kids',1,10,'Let the child demonstrate first. Give them time to respond and write down one positive detail to share with their teacher.'],
  I:['Islamic history',1,3,'Write down the author, title and page of the source you used. Mark the difference between a reported event and your interpretation.'],
  J:['Tajweed',1,7,'Try the example at a comfortable speed. Have your teacher listen before you increase the pace.'],
  R:['Ramadan',1,11,'Write a plan for a regular day and a shorter alternative for a busy day. Discuss the plan with someone at home.'],
  H:['Hajj and Umrah',1,3,'Keep your questions together on one page. Confirm the details of worship with a qualified scholar familiar with your situation.'],
  T:['Tafseer',1,4,'Read the verses immediately before and after the section. Compare a trusted explanation with your first impression.'],
  A:['Arabic language',1,5,'Write one example in Arabic, read it to your teacher and make a second example with one change.'],
  E:['Academy events',1,10,'Choose a time that includes remote families. Let learners decide whether they want to read aloud or share a written reflection.']
 }
 const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
 const topics=Object.entries(categories)
 const catName=k=>'topic-'+slug(categories[k][0])
 const noteName=t=>'study-'+slug(t)
 const cats=`<div class="filters">${links([['blog','All notes'],...topics.map(([k,[n]])=>[catName(k),n])])}</div>`
 const guideList=Object.entries(guides)
 const noteTitles=new Map(entries.map(([,title])=>[noteName(title),title]))
 for(const [id] of guideList)if(!entries.some(e=>noteName(e[1])===id))throw Error('Unknown guide '+id)
 const prayerLinks=current=>`<nav class="prayer-links" aria-label="Five daily prayers">
   ${guideList.filter(([,g])=>g.prayer).map(([id,g])=>`<a href="${id}.html"${id===current?' aria-current="page"':''}><small>${esc(g.time)}</small><strong>${esc(g.prayer)}</strong><span>${g.units} fard rak‘ahs</span></a>`).join('')}
 </nav>`
 const featured=`<div class="blog-picks">
  <section class="guide-index"><h2>Quran learning guides</h2><div>${guideList.filter(([,g])=>g.targetKeyword).map(([id,g])=>action(id+'.html',esc(g.title))).join('')}</div></section>
  <section class="worship-index"><h2>Guides to worship</h2>
   <div>${guideList.filter(([,g])=>g.short).map(([id,g])=>action(id+'.html',g.name)).join('')}</div>
   ${prayerLinks()}
  </section>
  <section class="guide-index"><h2>Practical guides for home study</h2><div>${guideList.filter(([,g])=>!g.category).map(([id,g])=>action(id+'.html',g.title)).join('')}</div></section>
 </div>`
 const list=items=>`<div class="notes-grid">${items.map(([k,t,idea])=>{
  const id=noteName(t),g=guides[id],keywords=g?.targetKeyword||g?.keywords
  return `<a href="${id}.html"${keywords?' data-keywords="'+esc(keywords)+'"':''}><small>${categories[k][0]}</small><h2>${esc(g?.title||t)}</h2><p>${esc(g?.description||idea)}</p><span>Read ${g?'guide':'study note'} ${arrow}</span></a>`
 }).join('')}</div>`
 page('blog','Quran & Islamic Studies Blog','Learn Quran online with practical guides to reading, Tajweed, Hifz and choosing a teacher. Explore step-by-step lessons on Hajj, Wudu and daily prayers.',
 `${feature('Study blog','Quran &amp; <em>Islamic studies</em>','Plan your first Quran lesson, practise Tajweed at home or explore the steps of Hajj, Wudu and Salah.',`<div class="search interactive"><label for="notes-search">Search guides and study notes</label><input id="notes-search" type="search" placeholder="Try Tajweed, Hifz or Wudu"><span role="status"></span></div>`)}
 <div class="wrap collection"><div class="saved-notes interactive" hidden><button class="btn outline" type="button" id="my-notes" aria-pressed="false">Show my saved notes</button></div>${featured}${cats}${list(entries)}<button class="btn outline more" id="show-notes" hidden>Show more notes</button></div>`,'Blog')
 for(const [key,[name,count,course,task]] of topics){
   const items=entries.filter(e=>e[0]===key)
   const url=n=>catName(key)+(n>1?'-'+n:'')
   for(let n=1;n<=count;n++){
     const chunk=items.slice(Math.floor((n-1)*items.length/count),Math.floor(n*items.length/count))
     page(url(n),name+' study notes'+(n>1?' – Page '+n:''),`Study ${name.toLowerCase()} with activities including ${chunk[0][1].toLowerCase()}.`,
       `${feature('Study blog',esc(name),task)}<div class="wrap collection">${cats}${list(chunk)}
       <div class="filters">${links(Array.from({length:count},(_,p)=>[url(p+1),'Page '+(p+1)]))}</div></div>`,'CollectionPage')
   }
   items.forEach(([,title,idea,q,example,exercise],i)=>{
    const related=items[(i+1)%items.length]
    const id=noteName(title)
    const guide=guides[id], recommended=courses[guide?.course??course]
    if(!guide&&(!example||!exercise))throw Error('Incomplete study activity '+id)
    const examples=guide?.sections.map(([heading,...paras],index)=>`<h2${guide.category?' id="step-'+(index+1)+'"':''}>${esc(heading)}</h2>${index===1&&id==='study-a-child-s-first-noorani-qaida'?'<div class="demonstration" lang="ar" dir="rtl">بَ &emsp; بِ &emsp; بُ</div>':''}${paras.map(p=>'<p>'+esc(p)+'</p>').join('')}`).join('')
    const introLinks=guide?.prayer?`<div class="prayer-basics"><p>These steps describe the fard prayer for a person praying alone. Follow the imam in congregation. For the words and movements of each unit, start with the full prayer guide.</p>${action('study-how-to-pray-namaz.html#step-1','Learn the words and movements')}</div>`:guide?.short==='Namaz'?prayerLinks(id):''
    const contents=guide?.short||guide?.targetKeyword?`<details class="guide-contents"><summary>In this guide ${arrow}</summary>${guide.sections.map(([heading],n)=>action('#step-'+(n+1),esc(heading))).join('')}</details>`:''
    const sources=guide?.sources?`<section class="guide-sources"><h2>Sources and further study</h2>${guide.sources.map(([href,text])=>action(href,text)).join('')}</section>`:''
    const furtherIds=guide?.related??(guide
     ? guideList.filter(([s,g])=>s!==id&&!g.category).sort(([,a],[,b])=>Number(b.course===guide.course)-Number(a.course===guide.course)).slice(0,2).map(([s])=>s)
     : [items.length===1?'blog':noteName(related[1])])
    const further=furtherIds.map(s=>action(s+'.html',esc(guides[s]?.title||noteTitles.get(s)||'Other notes'))).join('')
    page(id,guide?.title||title,guide?.description||idea,`<section class="wrap block study">
      <div>${action(catName(key)+'.html',name)}<h1>${esc(guide?.title||title)}</h1>
      <p class="lead">${esc(idea)}</p>${introLinks}${contents}${examples||'<h2>'+esc(example)+'</h2><p>'+esc(exercise)+'</p>'}${readingLink(id)}${guide?.tool?action(...guide.tool):''}
      ${guide?.prayer?'<h2>The five daily prayers</h2>'+prayerLinks(id):''}${sources}
      <div class="reflect"><h2>${esc(q)}</h2>
      <div class="interactive"><label for="reflection">Personal notes on this browser</label><textarea id="reflection" maxlength="2000" rows="4" placeholder="Write your thoughts here"></textarea>
      <div class="note-controls"><button class="text-link" id="save-note">Save note</button>${action('blog.html?saved=1','My saved notes')}</div><span role="status"></span></div></div></div>
      <aside class="study-side">${label('Related course')}<h3>${esc(recommended.name)}</h3><p>${esc(recommended.summary)}</p>${action(recommended.slug+'.html','Explore this class')}<hr>${label('Further reading')}${further}</aside>
    </section>`,'BlogPosting')
   })
 }
}
