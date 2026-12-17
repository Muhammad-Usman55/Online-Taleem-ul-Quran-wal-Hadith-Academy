import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {leadPhotos,storyPhoto} from './photos.mjs'
import school from '../source/school.mjs'
import {lessons} from '../source/course-lessons.mjs'
import {worship} from '../source/worship.mjs'
import {learningGuides} from '../source/learning-guides.mjs'
import library from '../source/library.mjs'
import information from '../source/information.mjs'
import portal from '../source/portal.mjs'
import {base,brand,site,phone,displayPhone} from './site.mjs'

const read = name => readFileSync(join(process.cwd(),name),'utf8').trim()
const {courses,fees,city}=site
const questions=JSON.parse(read('source/questions.json'))
if(site.whatsapp && !/^[1-9][0-9]{7,14}$/.test(site.whatsapp)) throw Error('Use digits including country code for WhatsApp.')
const fb='https://www.facebook.com/'+site.facebook
const messenger='https://m.me/'+site.facebook
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icon=s=>`<svg class="icon ${s}" aria-hidden="true"><use href="#${s}"/></svg>`
const arrow=icon('arrow')
const label=s=>`<p class="label">${icon('star')}${esc(s)}</p>`
const action=(href,s,kind='text-link')=>`<a class="${kind}" href="${esc(href)}"${href.startsWith('https:')?' target="_blank" rel="noopener"':''}>${esc(s)} ${arrow}</a>`
const button=(href,s)=>action(href,s,'btn primary')
const links=items=>items.map(([slug,title])=>`<a href="${slug}.html">${esc(title)}</a>`).join('\n')
export const portals=[['student-login','Student login'],['teacher-login','Teacher login']]
export const explore=[['read-quran','Read Quran'],['blog','Study blog'],['about','About us'],['female-teachers','Female tutors'],['kids','Classes for kids'],['free-resources','Free resources'],['programmes','Regional & seasonal classes'],['testimonials','Student feedback'],['sponsorship','Sponsor a student'],['ramadan-giving','Ramadan giving'],['faqs','FAQs'],['contact','Contact us'],['sitemap','All pages']]
export const legal=[['privacy','Privacy'],['terms','Terms'],['refunds','Refund policy'],['cookies','Cookies'],['disclaimer','Disclaimer']]
const articles=[...learningGuides,...worship]
const guides={...JSON.parse(read('source/guides.json')),...Object.fromEntries(articles.map(g=>[g.id,g]))}
const academy={'@type':'EducationalOrganization',name:site.name,logo:base+'assets/mark.svg',sameAs:[fb],...(phone?{telephone:phone}:{}),address:{'@type':'PostalAddress',addressLocality:city.split(',')[0],addressCountry:'PK'},...(base?{'@id':base+'#academy',url:base}:{})}
export const pages = new Map()
const directory=[]
// The editorial modules build trusted static sections from academy-owned files.
// Only the requested page's markup is included in the route.
function routeMarkup(body) {
 return body
  .replace(/(href|action|value)="([a-z0-9-]+)\.html(?=["?#])/g,(_,attr,slug)=>attr+'="/'+(slug==='index'?'':slug))
  .replace(/(src|href)="assets\//g,'$1="/assets/')
}
function page(slug,title,description,body,type='WebPage',course=null){
 if(pages.has(slug)) throw Error('Duplicate page '+slug)
 const url=base+(slug==='index'?'':slug)
 const guide=Object.hasOwn(guides,slug)
 const note=slug.startsWith('study-')&&!guide
 const privatePage=['404','student-login','teacher-login','dashboard','testimonials','sitemap'].includes(slug)
 const indexable=!privatePage&&!note
 const parent=course?['courses','Courses']:slug.startsWith('juz-')?['read-quran','Read Quran']:slug.startsWith('topic-')||slug.startsWith('study-')?['blog','Study library']:null
 const parents=[['index','Home'],...(parent?[parent]:[])]
 if(guides[slug]?.prayer)parents.push(['study-how-to-pray-namaz','Namaz'])
 const trail=parent?`<div class="crumbs wrap" role="navigation" aria-label="Breadcrumb">${parents.map(([id,n])=>`<a href="${id}.html">${n}</a>`).join(' / ')} / <span>${esc(course?.name||title)}</span></div>`:''
 const schema={'@context':'https://schema.org','@type':note?'WebPage':type,name:course?.name??title,description,inLanguage:slug.startsWith('juz-')?['ar','en']:'en',
  ...(course?{provider:academy,teaches:course.steps.map(([skill])=>skill),hasCourseInstance:{'@type':'CourseInstance',courseMode:'online'}}:{publisher:academy}),...(base?{url}:{})}
 if(slug==='index'){
   schema.mainEntity=academy
   schema.isPartOf={'@type':'WebSite',name:site.name,...(base?{url:base}:{})}
 }
 if(guide)Object.assign(schema,{headline:title,articleSection:guides[slug].category==='H'?'Hajj and Umrah':guides[slug].category==='P'?'Wudu and Salah':'Quran study guides'})
 if(guides[slug]?.targetKeyword)schema.keywords=guides[slug].targetKeyword
 const crumbs=base&&parent?{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[...parents,[slug,title]].map(([id,n],i)=>({'@type':'ListItem',position:i+1,name:n,item:id==='index'?base:base+id}))}:null
 if(slug==='courses') schema.mainEntity={'@type':'ItemList',itemListElement:courses.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,url:base+c.slug}))}
 if(!['404','dashboard'].includes(slug)) directory.push([slug,title])
 pages.set(slug,{slug,title,description,url,indexable,guide,schema:crumbs?[schema,crumbs]:schema,html:routeMarkup(trail+body)})
}

function feature(category,title,text,extra='',art=''){
 return `<section class="banner ${art?'picture':'center'}"><div class="wrap">
  <div>${label(category)}<h1>${title}</h1><p class="lead">${text}</p>${extra}</div>
  ${art}
</div></section>`
}
function callToAction(title='Ready for your first lesson?',text='Ask us about course options, fees and available class times.',href='contact.html',cta='Contact the academy'){
 return `<section id="contact" class="center">${label('Get in touch')}<h2>${title}</h2><p>${text}</p>${button(href,cta)}</section>`
}

const faqList=items=>items.map(([q,a])=>`<details><summary>${esc(q)}${icon('plus')}</summary><p>${esc(a)}</p></details>`).join('\n')
function photo(slug,alt){
 const story=slug==='story'
 const width=story?620:545
 const height=Math.round(width/1.2)
 const {src,srcSet,sizes,style}=story?storyPhoto:leadPhotos[slug]
 return `<img${story?'':' class="course-photo"'} alt="${esc(alt)}" width="${width}" height="${height}" style="background-image:${style.backgroundImage}" ${story?'loading="lazy"':'loading="eager" fetchpriority="high"'} sizes="${sizes}" srcset="${srcSet}" src="${src}">`
}
const seal='<div class="seal"><img src="/assets/mark.svg" alt="" width="228" height="222"></div>'
const {homepage,catalogue}=school({courses,action,arrow,label,button,esc,site,read,faqList,questions,photo})
page('index','Online Quran Academy for Kids & Adults',`Learn Quran online with a dedicated teacher at ${site.name}. Explore Noorani Qaida, Tajweed and Hifz courses or book a free trial lesson.`,homepage)
page('courses','Quran, Hifz & Arabic Courses Online','Compare Noorani Qaida, Tajweed, Quran memorization and Islamic studies. Pick a course by reading level and try a seven-day practice plan.',
`${feature('Courses','Quran, Hifz &amp; Arabic courses','Start with a goal, then open a course to try a short lesson. Check your answer and take home a printable seven-day practice plan.',action('#finder','Help me choose'))}
<div class="wrap catalogue">${catalogue}</div>
<section class="wrap block split" id="finder">
  <div>${label('Course finder')}<h2>What do you want to work on?</h2><p>Choose one goal to see a suggested starting point.</p></div>
  <div class="choices">
    ${courses.map((c,i)=>`<details name="goal"><summary>${esc(c.goal)}${icon('plus')}</summary><div><h3>${esc(c.name)}</h3><p>${esc(c.intro)}</p>${action(c.slug+'.html','See course outline')}</div></details>`).join('\n')}
  </div>
</section>${callToAction('Still deciding?','Tell us which words or passages you can read comfortably.')}`,'CollectionPage')

function coursePreview(c,i){
 if(leadPhotos[c.slug])return photo(c.slug,['Open pages of a Quran','Quran on a wooden stand','Reading from a Mushaf in a mosque'][i])
 return `<div class="lesson-preview">${label('A question for class')}<h2>${esc(c.progress)}</h2>${action('#practice','Try the practice plan')}</div>`
}
function classExample(example){
 const link=pair=>pair?action(...pair):''
 const arabic=words=>words?`<div class="lesson-arabic" lang="ar" dir="rtl">${words.map(word=>`<bdi dir="rtl">${esc(word)}</bdi>`).join('')}</div>`:''
 return `<section class="wrap block split class-example" id="example">
  <div>${label('Inside a lesson')}<h2>${esc(example.title)}</h2>
   <p>${esc(example.lesson)}</p>${link(example.resource)}
  </div>
  <div class="lesson-question">
   ${arabic(example.arabic)}
   <p>${esc(example.prompt)}</p>
   <details><summary>${esc(example.reveal)}${icon('plus')}</summary>
    ${example.answerArabic?arabic([example.answerArabic]):''}
    <p>${esc(example.answer)}</p>${link(example.reference)}
   </details>
  </div>
 </section>`
}
const practiceNotes={
 'noorani-qaida':['moving-from-transliteration-to-arabic'],
 'quran-tajweed':['a-clearer-recitation-in-one-line','listening-back-to-your-recitation'],
 'quran-memorization':['what-a-hifz-journal-can-reveal'],
 'hadees-islamic-studies':['reading-the-hadith-of-jibril','choosing-a-home-hadith-library'],
 'tafseer':['a-reading-map-for-al-kahf','studying-ayat-al-kursi'],
 'arabic-language':['speaking-arabic-through-patterns','listening-for-the-rhythm-of-arabic'],
 'quranic-arabic':['why-learn-arabic-for-reading','reading-a-verse-word-by-word'],
 'advanced-tajweed':['tafkheem-and-tarqeeq','keeping-a-tajweed-correction-log'],
 'ten-qiraat':['listening-to-a-prospective-qari','listening-back-to-your-recitation'],
 'ijazah':['understanding-tutor-qualifications','keeping-a-tajweed-correction-log'],
 'islamic-studies-kids':['islamic-studies-for-younger-children','manners-at-the-table'],
 'ramadan-kids':['children-s-hifz-during-ramadan','preparing-for-ramadan-as-a-family']
}
const notes=[...articles.map(g=>[g.category,g.name??g.title,g.intro,g.question]),...JSON.parse(read('source/notes.json'))]
const noteTitles=new Map(notes.map(([,title])=>[title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),title]))
for (const [i,c] of courses.entries()) {
 const contact='contact.html?course='+c.slug
 const example=lessons[c.slug]
 const related=courses.find(course=>course.slug===example.related)
 const moreReading=Object.entries(guides).filter(([,g])=>g.course===i&&!g.prayer)
 for(const ref of practiceNotes[c.slug]||[]){
   if(!noteTitles.has(ref))throw Error('Missing activity '+ref)
   moreReading.push(['study-'+ref,{title:noteTitles.get(ref)}])
 }
 const title=esc(c.name)
 page(c.slug,c.seo,`${c.summary} ${example.preview}`,
 `${feature(c.level,title,esc(c.intro),`<div class="actions">${button('free-trial.html?course='+c.slug,'Try a lesson')}${action('admissions.html?course='+c.slug,'Fees & times')}</div>`,coursePreview(c,i))}
 <nav class="course-jumps" aria-label="On this course page"><div class="wrap">
  <a href="#outline">Outline</a><a href="#example">Example</a><a href="#practice">Weekly plan</a><a href="#faqs">FAQs</a>
 </div></nav>
 <section class="wrap block lesson" id="outline">
   <div>${label('Course outline')}<h2>What you’ll learn</h2>
    <ol class="curriculum">${c.steps.map(([s,t])=>`<li><h3>${esc(s)}</h3><p>${esc(t)}</p></li>`).join('')}</ol>
   </div>
   <div class="exercise">${label('Sample activity')}<h2>Try this at home</h2>
     <p>${esc(c.practice).replace(/ب[َُِ]/gu,m=>`<bdi lang="ar" dir="rtl">${m}</bdi>`)}</p>
     ${i===0?`<details><summary>Check your answer ${icon('plus')}</summary><p>The kasra goes below the letter. Read <bdi lang="ar" dir="rtl">بِ</bdi> as “bi”.</p></details>`:''}
     ${i<3?'<h3>Check your progress</h3><p>'+esc(c.progress)+'</p>':''}
     <h3>For your first lesson</h3><p>${esc(example.prepare)}</p>
     ${action('free-trial.html?course='+c.slug,'Request a trial lesson')}
   </div>
 </section>
 ${classExample(example)}
 <section class="practice" id="practice" data-plan="${c.slug}">
  <div class="wrap block split">
    <div>${label(c.name)}<h2>Your weekly practice plan</h2>
      <p>Tick each activity as you finish. Repeat a day if you need more time.</p>
      <p class="save-note">Print this page to keep your checklist.</p>
      <div class="actions interactive"><button type="button" class="btn outline" id="print">Print plan</button><button type="button" class="text-link" id="reset">Reset week</button></div>
    </div>
    <div class="checklist">
      <div class="tracker interactive"><span role="status"></span><progress value="0" max="${c.plan.length}" aria-label="Practice progress"></progress></div>
      ${c.plan.map((t,n)=>`<label><input type="checkbox"><strong>Day ${n+1}</strong><span>${esc(t)}</span></label>`).join('\n')}
    </div>
  </div>
 </section>
 ${moreReading.length?`<section class="wrap guide-index course-reading"><h2>Practise between classes</h2><div>${moreReading.map(([k,g])=>action(k+".html",g.title)).join("")}</div></section>`:""}
 <section class="wrap block split course-faq" id="faqs">
  <div>${label(c.name)}<h2>Course questions</h2>${action('faqs.html','General FAQs')}</div>
  <div>${faqList(example.questions)}</div>
 </section>
 <div class="wrap course-links">${action('courses.html','All courses')}${action(related.slug+'.html','Related course · '+related.name)}</div>
 ${callToAction('Interested in this course?','Ask about lesson times and current fees for '+title+'.',contact,'Make an enquiry')}`,'Course',c)
}

page('about','About Our Online Quran Academy in Sukkur',`Meet ${site.name} in ${city}. Learn how online Quran lessons work for children, adult beginners and returning readers.`,
`${feature('About our academy',`${esc(brand.shortName)}<br><em>${esc(brand.subtitle)}</em>`,`From ${esc(city)}, we teach the Quran and Hadith online. A child learning the alphabet and an adult returning to recitation each need different kinds of practice. We start by listening.`,action(fb,'Visit our Facebook page'),seal)}
<section class="wrap block lesson editorial">
  <div>${label('Inside a lesson')}<h2>One sound at a time</h2>
    <p>Imagine that you can read a line smoothly until you reach one word. Your teacher listens to the whole line, then reads that word slowly. You try the difficult sound on its own and put it back into the word.</p>
    <p>Next, you read the whole line again. If the same sound appears later, your teacher gives you a chance to spot it yourself. That second example helps you see whether you can apply the correction on your own.</p>
    <p>Between classes, keep the page marked. A good question to bring back is “I can read this word by itself. Why do I hesitate when I see it in the middle of the line?”</p>
    ${action('courses.html','Explore our courses')}
  </div>
  <div class="exercise">${label('For families')}<h2>Practice at home</h2><h3>With young readers</h3><p>Let your child point to a letter and say its sound. Give them a moment to try again before you help. End with a word they know well.</p>
    <h3>For adult learners</h3><p>Choose a short passage you already know. Read it from the page and mark the places where the written line differs from what you remember.</p>
  </div>
</section>
${callToAction('Where would you like to start?','Choose a reading goal and see which course fits.','courses.html#finder','Find my course')}`,'AboutPage')

const demoNotice=site.demo?`<p class="demo"><strong>Demo</strong> These fees and trial terms are examples. Confirm current offers with the academy.</p>`:''
page('admissions','Admissions & Fees for Online Quran Classes','See how to enrol in online Quran classes. Compare weekly schedules, request trial details and check the current fee with the academy.',
`${feature('Admissions','Class times <em>&amp; fees</em>','Choose how often you would like to meet. We’ll confirm the fee and available times with you before you enrol.',demoNotice)}
<section class="wrap fee-area"><h2 class="visually-hidden">Monthly class options</h2>
 <div class="pricing-controls interactive" data-courses="${courses.map(c=>c.slug).join(',')}">
 <label>Currency<select id="currency">${Object.keys(fees[0].rates).map(c=>`<option>${c}</option>`).join('')}</select></label>
 <label>Lesson length<select id="duration"><option value="30">30 minutes</option><option value="60">60 minutes</option></select></label>
 <label>Billing<select id="billing"><option value="monthly">Monthly</option><option value="yearly">Annual · 1 month free</option></select></label>
 </div>
 <div class="plans" aria-live="polite">${fees.map(f=>`<div class="price" data-rates="${esc(JSON.stringify(f.rates))}" data-times="${f.classes}">
 <div class="price-top">${icon('time')}<h2>${f.classes} classes a week</h2></div>
 <p>One-to-one · <span class="minutes">30</span> minutes<br>${f.classes*4} lessons per 4 weeks</p>
 <p class="amount"><strong>USD ${f.rates.USD}</strong><span> / month</span></p>
 <p class="fee-detail interactive"></p>
 ${action('contact.html?plan='+f.classes,'Ask about this plan','btn outline')}</div>`).join('')}</div>
 <p class="more center">Need a different schedule or a family rate? ${action('contact.html','Ask about a custom plan')}</p>
 <div class="trial"><div>${label(site.demo?'Demo trial':'Trial class')}<h2>${esc(site.trial)}</h2><p>Tell us what you can read and which times work for you.</p></div>${button('free-trial.html','Request a trial')}</div>
</section>
<section class="wrap block lesson editorial">
 <div>${label('Enrolment')}<h2>How to join</h2>
 <ol class="curriculum">
   <li><h3>Choose a starting point</h3><p>Describe your reading level or pick a course. If you’re arranging classes for a child, a parent or guardian can handle the enquiry.</p></li>
   <li><h3>Check your local time</h3><p>Send your preferred days, local times and time zone. Ask how to handle missed classes and confirm the fee and currency.</p></li>
   <li><h3>Confirm your first class</h3><p>Wait for a reply with the schedule and joining instructions. Preparing an enquiry does not reserve a place.</p></li>
 </ol></div>
 <div class="exercise">${label('First lesson')}<h2>What to bring</h2>
 <p>Keep a Quran or Qaida, a pencil and a notebook nearby. Check the microphone on your phone, tablet or computer.</p>
 <p>If you’ve studied before, mark the last section you covered. If you’re starting from the beginning, tell your teacher which letters look familiar.</p>
 ${action('faqs.html','More questions about classes')}</div>
</section>
${callToAction('Discuss your schedule','Ask about a time that suits your family.')}`)

page('faqs','Online Quran Classes – FAQs','Get answers about choosing a course, learning from home, class times, fees and helping children practise between online Quran lessons.',
`${feature('FAQs','Frequently asked <em>questions</em>','Find answers about lessons, enrolment and practice at home.',`<div class="search interactive"><label for="find">Search questions</label><input id="find" type="search" placeholder="Try “fees” or “beginner”" autocomplete="off"><span role="status"></span></div>`)}
<div class="wrap question-list" id="faqs">${questions.map(([group,items])=>`
  <section class="split block"><h2>${esc(group)}</h2><div>${faqList(items)}</div></section>`).join('')}
  <div id="empty" hidden><p>No matching questions. Try a shorter phrase or contact the academy.</p><button class="text-link" id="clear" type="button">Show all questions</button></div>
</div>
${callToAction('Have another question?','Contact the academy by phone, WhatsApp or Messenger.')}`)

const wa=site.whatsapp?'https://wa.me/'+site.whatsapp:''
page('contact','Contact the Academy & Ask About Classes',`Contact ${site.name} in Sukkur. Prepare a message about a course, trial lesson, fees or your preferred class times.`,
`<section class="contact-page"><div class="wrap block">
<div class="contact-copy">${label('Contact us')}<h1>Contact <em>${esc(brand.shortName)}</em></h1>
<p class="lead">Ask about lessons, get help with your account or share feedback. A parent or guardian can write on a child’s behalf.</p>
<div class="channels">
  <div>${icon('chat')}<div><strong>Message the academy</strong>${action(messenger,'Open Messenger')} ${action(fb,'Facebook page')}</div></div>
  ${wa?`<div>${icon('phone')}<div><strong>Call or message us</strong>${action('tel:'+phone,displayPhone)} <a class="text-link" href="${wa}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a></div></div>`:''}
  <div>${icon('globe')}<div><strong>${esc(city)}</strong><span>Online lessons · Pakistan time (UTC+5)</span></div></div>
</div></div>
<div class="compose interactive">
  <h2>Write to the academy</h2>
  <p id="purpose-hint">Prepare a message, then send it here, continue in WhatsApp or copy it to Messenger.</p>
  <label>How can we help?<select id="purpose">
    <option value="classes">Classes, fees or a trial</option>
    <option value="change">Change an existing lesson</option>
    <option value="refunds">Fee or refund review</option>
    <option value="access">Login or account help</option>
    <option value="testimonials">Share feedback</option>
    <option value="sponsorship">Student sponsorship</option>
    <option value="ramadan-giving">Ramadan giving</option>
    <option value="question">Another question</option>
  </select></label>
  <div class="inputs">
    <label>Course<select id="subject"><option value="">Help me choose</option>${courses.map(c=>`<option value="${c.slug}">${esc(c.name)}</option>`).join('')}</select></label>
    <label>Learner<select id="learner"><option value="">Please select</option><option value="myself">Myself</option><option value="my child">My child</option><option value="a family member">Family member</option></select></label>
    <label>Class plan<select id="plan"><option value="">Flexible</option><option value="trial">Trial lesson</option>${fees.map(f=>`<option value="${f.classes}">${f.classes} classes a week</option>`).join('')}</select></label>
    <label>Preferred time<input type="text" id="timing" maxlength="100" placeholder="e.g. Mon 5 pm PKT"></label>
    <label>Teacher preference<select id="teacher-choice"><option value="">No preference</option><option>Female teacher</option><option>Male teacher</option></select></label>
    <label>Time zone<input id="zone" type="text" maxlength="50" placeholder="e.g. Europe/London"></label>
  </div>
  <div id="review-fields" class="inputs" hidden>
   <label>Lesson or course<input id="review-course" maxlength="85" placeholder="e.g. Hifz revision"></label>
   <label>Writing as<select id="review-role"><option>Student</option><option>Parent or guardian</option></select></label>
  </div>
  <label>Message <span>(optional)</span><textarea id="note" rows="2" maxlength="600" placeholder="Tell us about your reading level or ask a question."></textarea></label>
  <label>Message preview<textarea id="draft" rows="6" readonly></textarea></label>
  <div class="actions">
   <button class="btn outline" type="button" id="copy-btn">${icon('copy')}<span>Copy text</span></button>
   ${button(messenger,'Open Messenger')}
  </div>
  <p class="help" role="status">Paste your message in Messenger and press Send.</p>
  ${wa?`<a class="text-link" id="wa" data-number="${site.whatsapp}" href="${wa}" target="_blank" rel="noopener">${icon('whatsapp')}Continue in WhatsApp</a>`:''}
  <details class="direct-enquiry"><summary>Send directly to the academy ${icon('plus')}</summary>
   <p>We’ll save the message above with your name and email so the academy can reply. Parents should use their own details. Please leave out passwords and payment information.</p>
   <form id="send-enquiry" method="post" action="/api/admin">
   <label>Your name<input id="sender-name" maxlength="90" autocomplete="name" required></label>
   <label>Reply email<input type="email" id="sender-email" maxlength="254" autocomplete="email" required></label>
   <input type="text" id="sender-website" hidden tabindex="-1" autocomplete="off" aria-hidden="true">
   <button class="btn primary" type="submit" id="direct-send">Send enquiry</button>
   <p role="status" id="direct-result"></p>
   </form>
  </details>
  ${site.demo?'<p class="demo" id="plan-notice"><strong>Demo</strong> Class plans and trial terms are examples.</p>':''}
</div>
</div></section>`,'ContactPage')

page('privacy','Privacy & Website Data','How the academy website handles practice checklists, enquiry drafts, cookies and external messaging links.',
`${feature('Website information','Privacy <em>&amp; data</em>','How this website handles practice checklists and class enquiries.')}
<div class="wrap block reading">
<h2>Practice checklists</h2><p>When you tick an activity, this site saves the checked days for that course in your browser’s local storage if available. Other people using the same browser profile may see those ticks. Use “Reset week” on a course page to remove its saved progress, or clear the website’s data in your browser.</p>
<h2>Enquiries</h2><p>The message preview is prepared in your browser. If you choose Send directly to the academy, the website stores your name, email, message and enquiry status for follow-up. Otherwise the draft stays in your browser until you share it. The copy button places the draft on your device’s clipboard. Only share information you’re comfortable including in a message.</p>
<h2>External services</h2><p>Messenger and Facebook open on external services. If you use a WhatsApp enquiry link, the draft travels to WhatsApp to fill in the message. Each service handles your activity according to its own policies. A parent or guardian should manage messages about a child.</p>
<h2>Website hosting</h2><p>Live portal accounts use a session cookie. Account details and homework are stored in the academy database. Enquiries are visible to the academy administrator. Student and teacher accounts can see their own lesson schedule and assigned homework. Reading bookmarks and saved study reflections stay in this browser. Shared devices may show them to others. The website loads its fonts and pictures locally and includes no analytics or advertising scripts. A hosting provider may keep technical access logs when serving the pages.</p>
<h2>Questions about your data</h2><p>Contact the academy through its Facebook page if you want to ask about an enquiry, an account or a homework record. Include only the details needed to identify the request. Never include a password.</p>${action(fb,'Contact the academy on Facebook')}
</div>`)
page('404','Page not found','Return to the homepage or explore available online Quran courses.',
feature('Error 404','Page <em>not found</em>','This address may have changed. Browse the course list or return to the homepage.',`<div class="actions">${button('index.html','Go home')}${action('courses.html','All courses')}</div>`))
const toolkit={notes,guides,site,page,label,arrow,esc,links,feature,callToAction,action,button,courses,portals,legal,explore,read,directory,photo}
for(const register of [library,information,portal]) register(toolkit)
