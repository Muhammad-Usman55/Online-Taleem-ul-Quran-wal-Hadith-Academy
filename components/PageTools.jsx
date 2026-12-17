'use client'
import {useEffect} from 'react'
import {useRouter} from 'next/navigation'

export default function PageTools({slug}){
 const router=useRouter()
 useEffect(()=>{
  const controller=new AbortController()
  activate(controller.signal,router)
  return ()=>controller.abort()
 },[slug,router])
 return null
}

function activate(signal,router){
const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal})
const root=document.querySelector('main')
const el=s=>root.querySelector(s)
const all=s=>[...root.querySelectorAll(s)]
const query=new URLSearchParams(location.search)
const trialTopic=el('input[name=topic][value=classes]')
if(trialTopic&&['uk','usa','uae','summer-uk','summer-usa','kids'].includes(query.get('topic')))trialTopic.value=query.get('topic')

const worksheet=el('#worksheet-course')
if(worksheet){
 const drawSheet=()=>{
  const choice=worksheet.selectedOptions[0]
  const tasks=JSON.parse(choice.dataset.tasks||'[]')
  el('.paper-sheet h3').textContent=tasks.length?choice.textContent:'Weekly reading record'
  all('.paper-sheet li span').forEach((row,i)=>row.textContent=tasks[i]||'')
 }
 listen(worksheet,'change',drawSheet)
 listen(el('#print-sheet'),'click',()=>window.print())
 drawSheet()
}

const planner=el('#local-time')
if(planner){
 const {day,time,zone}=planner.elements
 const dates=timeZone=>new Intl.DateTimeFormat('en-GB',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const parts=(fmt,date)=>Object.fromEntries(fmt.formatToParts(date).map(p=>[p.type,p.value]))
 const display=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true})
 const result=planner.querySelector('output')
 function convert(){
  const fmt=dates(zone.value)
  const today=parts(fmt,new Date())
  day.min=today.year+'-'+today.month+'-'+today.day
  time.setCustomValidity('')
  result.textContent=''
  if(!day.value||!time.value||!day.validity.valid||!time.validity.valid)return
  // Match a wall time against the offsets on either side of a clock change.
  const target=Date.parse(day.value+'T'+time.value+'Z')
  const local=t=>{
   const p=parts(fmt,t)
   return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)
  }
  const offsets=new Set([target-86400000,target+86400000].map(t=>local(t)-t))
  const matches=[...offsets].map(offset=>target-offset).filter(t=>local(t)===target)
  if(matches.length!==1){
   result.textContent='This time falls in a clock change. Please choose a different hour.'
   time.setCustomValidity(result.textContent)
  }else if(matches[0]<=Date.now()){
   result.textContent='Choose a future lesson time.'
   time.setCustomValidity(result.textContent)
  }else result.textContent='In Sukkur, Pakistan · '+display.format(matches[0])
 }
 const next=parts(dates(zone.value),Date.now()+7*86400000)
 day.value=next.year+'-'+next.month+'-'+next.day
 listen(planner,'input',convert)
 listen(planner,'change',convert)
 listen(planner,'submit',e=>{convert();if(!planner.reportValidity())e.preventDefault()})
 convert()
}

function setupPlan(plan) {
  const boxes = [...plan.querySelectorAll('input')];
  const key = 'weekly-plan:' + plan.dataset.plan;
  const reset = plan.querySelector('#reset');
  const note = plan.querySelector('.save-note');
  const temporary = 'Storage is unavailable. Print your plan to keep your progress.';
  note.textContent = 'Checked days stay in this browser on this device.';
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) boxes.forEach((box,i) => box.checked = saved[i] === true);
  } catch {
    note.textContent = temporary;
  }
  function update(persist) {
    const states = boxes.map(box => box.checked);
    const total = states.filter(Boolean).length;
    plan.querySelector('progress').value = total;
    plan.querySelector('[role=status]').textContent = `${total} of ${states.length} days complete`;
    reset.disabled = !total;
    if (!persist) return;
    try {
      if (total) localStorage.setItem(key,JSON.stringify(states));
      else localStorage.removeItem(key);
    } catch {
      note.textContent = temporary;
    }
  }
  listen(plan,'change', () => update(true));
  listen(reset,'click', () => {
    boxes.forEach(box => box.checked = false);
    update(true);
    boxes[0].focus();
  });
  listen(plan.querySelector('#print'),'click', () => window.print());
  update(false);
}
const plan = document.querySelector('[data-plan]');
if (plan) setupPlan(plan);

function setupSearch(input) {
  const groups = document.querySelectorAll('.question-list section');
  const status = input.nextElementSibling;
  const filter = () => {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const group of groups) {
      for (const item of group.querySelectorAll('details')) {
        const text = item.textContent.toLowerCase();
        item.hidden = !terms.every(word => text.includes(word));
        if (!item.hidden) count++;
      }
      group.hidden = !group.querySelector('details:not([hidden])');
    }
    document.querySelector('#empty').hidden = count > 0;
    status.textContent = input.value.trim() ? `${count} matching question${count===1?'':'s'}` : '';
  };
  listen(input,'input',filter);
  listen(document.querySelector('#clear'),'click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  filter();
}
const search = document.querySelector('#find');
if (search) setupSearch(search);

function setupEnquiry(form) {
  const field = name => form.querySelector('#'+name);
  const subject = field('subject');
  const schedule = field('plan');
  const draft = field('draft');
  const copy = field('copy-btn');
  const wa = field('wa');
  const status = form.querySelector('[role=status]');
  const hint = status.textContent;
  const params = new URLSearchParams(location.search);
  for (const [name,select] of [['course',subject],['plan',schedule]]) {
    if ([...select.options].some(opt => opt.value === params.get(name))) select.value = params.get(name);
  }
  const purpose=field('purpose')
  const info={
    refunds:['Keep payment details private. Include only the enrolment reference and lesson dates.','Could you review my class fees and explain the available options for the remaining lessons?','Agreed schedule, lessons taken and the outcome you would like'],
    access:['Ask about sign-in or request an account. Keep passwords and verification codes private.','I need help accessing my academy account. Could you tell me how to proceed?','Student or teacher login and the problem you see'],
    change:['Mention your usual lesson time and suggest another time.','Could we change my current class arrangements?','Which lesson would you like to change?'],
    testimonials:['Keep learner names and meeting links private.','I would like to share feedback about a recent lesson.','What helped and what could we change?'],
    sponsorship:['Ask about eligibility, costs and how the academy confirms support.','How can I sponsor a student? Please explain the costs and how I can confirm the arrangement.','Your sponsorship question'],
    'ramadan-giving':['Ask about the programme before making any contribution.','Please send details of your Ramadan giving programme and how contributions are used.','Your question about the programme'],
    question:['Write your question below.','I have a question for the academy.','What would you like to know?']
  }
  const regions={uk:'online classes in the UK',usa:'online classes in the USA',uae:'online classes in the UAE','summer-uk':'the UK summer course','summer-usa':'the US summer course'}
  const topic=params.get('topic')
  if(Object.hasOwn(info,topic))purpose.value=topic
  const chosenTime=params.get('timing')
  if(chosenTime)field('timing').value=chosenTime.slice(0,80)
  if(topic==='kids'||topic==='summer-uk'||topic==='summer-usa')field('learner').value='my child'
  if(topic==='female-teachers'||['Female teacher','Male teacher'].includes(params.get('tutor')))field('teacher-choice').value=params.get('tutor')||'Female teacher'
  try{field('zone').value=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch{}
  if(Object.hasOwn(regions,topic)&&params.has('zone')){
    const day=params.get('day'),time=params.get('time'),zone=params.get('zone')
    if(/^\d{4}-\d\d-\d\d$/.test(day)&&/^\d\d:\d\d$/.test(time)&&/^[A-Za-z_]+\/[A-Za-z_]+$/.test(zone)){
      field('timing').value=day+' at '+time
      field('zone').value=zone
    }
  }
  const defaultHint=field('purpose-hint').textContent
  const noteHint=field('note').placeholder
  const option=params.get('minutes'),currency=params.get('currency'),billing=params.get('billing')
  function compose(){
    const context=info[purpose.value]
    const classes=purpose.value==='classes'
    const time=field('timing').value.trim()
    const zone=field('zone').value.trim()
    const learner=field('learner').value
    const tutor=field('teacher-choice').value
    const course=subject.value?subject.selectedOptions[0].text:'online Quran'
    const request=Object.hasOwn(regions,topic)?regions[topic]:course+' classes'
    field('purpose-hint').textContent=context?.[0]||defaultHint
    field('note').placeholder=context?.[2]||noteHint
    form.querySelector('.inputs').hidden=!classes
    if(field('plan-notice'))field('plan-notice').hidden=!classes
    const review=purpose.value==='testimonials'
    field('review-fields').hidden=!review
    const lines=classes?[
      `I’m interested in ${request}${learner?' for '+learner:''}.`,
      Object.hasOwn(regions,topic)&&subject.value?'Course: '+course+'.':'',
      schedule.value==='trial'?'Could I arrange a trial lesson?':schedule.value?`I’d prefer ${schedule.value} classes a week.`:'',
      tutor?'Teacher preference: '+tutor+'.':'',
      time?'Preferred time: '+time+(zone?' ('+zone+')':''):'',
      ['30','60'].includes(option)&&['USD','GBP','AUD','CAD','PKR'].includes(currency)&&['monthly','yearly'].includes(billing)&&schedule.value!=='trial'?option+' minutes, '+billing+' in '+currency+'.':''
    ]:[context[1],review?'Writing as a '+field('review-role').value.toLowerCase()+'.':'',review&&field('review-course').value.trim()?'Lesson: '+field('review-course').value.trim():'']
    draft.value=['Assalamu Alaikum!',...lines,field('note').value.trim(),classes?'Please share the current fees and available class times.':''].filter(Boolean).join('\n')
    if(wa)wa.href=`https://wa.me/${wa.dataset.number}?text=${encodeURIComponent(draft.value)}`
    copy.querySelector('span').textContent='Copy text'
    status.textContent=hint
  }
  const send=field('direct-send'),result=field('direct-result')
  const sender=field('sender-name'),contact=field('sender-email')
  let sending=false
  const enquiryData=()=>({action:'submit',name:sender.value,contact:contact.value,topic:purpose.value,message:draft.value,website:field('sender-website').value})
  listen(field('send-enquiry'),'submit',async event=>{
    event.preventDefault()
    if(sending||send.disabled)return
    if(!sender.value.trim()){result.textContent='Enter your name.';sender.focus();return}
    const body=JSON.stringify(enquiryData())
    sending=true
    send.disabled=true
    result.textContent='Sending…'
    try{
      const response=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body,signal})
      const data=await response.json().catch(()=>null)
      if(!response.ok||!data?.received){
        result.textContent=(response.status<500&&data?.error||'We couldn’t send your enquiry. Please try again.')+' You can also use Messenger.'
      }else if(body!==JSON.stringify(enquiryData())){
        result.textContent='Your original enquiry was received. Your latest edits have not been sent.'
      }else{
        result.textContent='Your enquiry was received. The academy can reply by email.'
        send.textContent='Sent'
      }
    }catch{
      if(!signal.aborted)result.textContent='We couldn’t confirm delivery. Check your connection or contact us on Messenger.'
    }finally{
      sending=false
      send.disabled=send.textContent==='Sent'
    }
  })
  function changed(event){
    if(!sending){send.disabled=false;send.textContent='Send enquiry';result.textContent=''}
    if(!event.target.closest('#send-enquiry'))compose()
  }
  listen(form,'input',changed)
  listen(form,'change',changed)
  listen(copy,'click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      copy.querySelector('span').textContent = 'Copied';
      status.textContent = 'Copied. Open Messenger, paste the text and press Send.';
    } catch {
      draft.focus();
      draft.select();
      status.textContent = 'Copy the selected text with your device’s Copy command, then paste it in Messenger.';
    }
  });
  compose();
}
const enquiry = document.querySelector('.compose');
if (enquiry) setupEnquiry(enquiry);
const rateCards=all('[data-rates]')
if(rateCards.length){
 const params={currency:'currency',minutes:'duration',billing:'billing'}
 const course=el('.pricing-controls').dataset.courses.split(',').find(name=>name===query.get('course'))
 for(const [name,id] of Object.entries(params)){
   const select=el('#'+id),value=query.get(name)
   if([...select.options].some(o=>o.value===value))select.value=value
 }
 if(course){
  el('.trial a').href='/free-trial?course='+course
  el('.fee-area .more a').href='/contact?course='+course
 }
 const update=()=>{
   const currency=el('#currency').value, minutes=el('#duration').value, billing=el('#billing').value
   const annual=billing==='yearly'
   if(location.protocol!=='file:')history.replaceState(null,'','?'+new URLSearchParams({currency,minutes,billing,...(course?{course}:{})})+location.hash)
   for(const card of rateCards){
    const amount=JSON.parse(card.dataset.rates)[currency]*(+minutes/30)*(annual?11:1)
    card.querySelector('.minutes').textContent=minutes
    card.querySelector('.amount strong').textContent=currency+' '+amount.toLocaleString('en-US')
    card.querySelector('.amount span').textContent=annual?' / year':' / month'
    const fee=card.querySelector('.fee-detail')
    fee.hidden=!annual
    fee.textContent=annual?'Save '+currency+' '+(amount/11).toLocaleString('en-US')+' per year':''
    card.querySelector('a').href='/contact?'+new URLSearchParams({plan:card.dataset.times,currency,minutes,billing,...(course?{course}:{})})
   }
 }
 listen(el('.pricing-controls'),'change',update)
 update()
}
function getLocal(k){
 try{return localStorage.getItem('academy-'+k)}catch{return null}
}
function saveLocal(k,v){
 try{
   if(v)localStorage.setItem('academy-'+k,v)
   else localStorage.removeItem('academy-'+k)
   return true
 }catch{return false}
}
const reader=el('.reader')
if(reader){
 const size=delta=>{
  const value=Math.min(56,Math.max(24,(parseInt(reader.style.getPropertyValue('--size'))||Number(getLocal('size'))||34)+delta))
  reader.style.setProperty('--size',value+'px')
  el('#smaller').disabled=value===24
  el('#larger').disabled=value===56
  if(delta)saveLocal('size',value)
 }
 size(0)
 el('#smaller').onclick=()=>size(-2)
 el('#larger').onclick=()=>size(2)
 el('#juz-select').onchange=e=>router.push(e.target.value)
 const picker=el('#ayah-select')
 picker.onchange=()=>location.hash='v'+picker.value.replace(':','-')
 const sync=()=>{
  const hash=location.hash.slice(1)
  if(/^v\d+-\d+$/.test(hash)&&document.getElementById(hash))picker.value=hash.slice(1).replace('-',':')
 }
 sync()
 listen(window,'hashchange',sync)
 const current=location.pathname.split('/').pop()+'.html'
 const saved=getLocal('bookmark')
 const notice=el('.reader-notice')
 // A single listener covers all verses, including clicks on the bookmark SVG.
 let marked=saved?.startsWith(current+'#')?
   document.getElementById(saved.slice(current.length+1))?.querySelector('button'):null
 marked?.setAttribute('aria-pressed','true')
 listen(reader,'click',event=>{
    const b=event.target.closest('.verse button')
    if(!b)return
    const value=current+'#'+b.parentElement.id
    const on=b.getAttribute('aria-pressed')!=='true'
    if(!saveLocal('bookmark',on?value:'')){notice.textContent='Storage unavailable. Save this link in your browser.';location.hash=b.parentElement.id;return}
    marked?.setAttribute('aria-pressed','false')
    marked=on?b:null
    b.setAttribute('aria-pressed',String(on))
    notice.textContent=on?'Bookmark set at '+b.textContent.trim()+' on this device.':'Bookmark removed.'
    clearTimeout(reader.messageTimer)
    reader.messageTimer=setTimeout(()=>notice.textContent='',3500)
 })
 signal.addEventListener('abort',()=>clearTimeout(reader.messageTimer),{once:true})
}
if(el('#resume')){
 const resume=()=>{
 const link=getLocal('bookmark')
 if(/^juz-\d\d\.html#v\d+-\d+$/.test(link)){
   el('#resume').href='/'+link.replace('.html','')
   el('#resume').textContent='Continue at '+link.split('#v')[1].replace('-',':')
   el('#resume').hidden=false
 }else el('#resume').hidden=true
 }
 resume()
 listen(window,'pageshow',resume)
 listen(window,'storage',resume)
}
if(el('#notes-search')){
 const input=el('#notes-search'),more=el('#show-notes'),cards=all('.notes-grid a')
 const saved=el('#my-notes')
 const hasNote=card=>Boolean(getLocal('ref-'+card.pathname.slice(1)+'.html'))
 let own=query.get('saved')==='1'
 let limit=12
 function draw(){
  const search=input.value.toLowerCase().trim()
  saved.parentElement.hidden=!own&&!cards.some(hasNote)
  saved.setAttribute('aria-pressed',String(own))
  saved.textContent=own?'Browse all notes':'Show my saved notes'
  el('.blog-picks').hidden=!!search||own
  el('.filters').hidden=!!search||own
  let total=0
  const words=search.split(/\s+/)
  for(const card of cards){
   const text=(card.textContent+' '+(card.dataset.keywords||'')).toLowerCase()
   card.hidden=(own&&!hasNote(card))||!words.every(term=>text.includes(term))||++total>limit
  }
  more.hidden=total<=limit
  input.nextElementSibling.textContent=total?`Showing ${Math.min(limit,total)} of ${total} notes`:own&&!search?'No saved notes on this browser yet. Open a study note and save a reflection.':'No matching notes. Try a different word.'
 }
 listen(saved,'click',()=>{
  own=!own
  history.replaceState(null,'',own?'?saved=1':location.pathname)
  limit=12
  input.value=''
  draw()
  input.focus()
 })
 listen(window,'pageshow',draw)
 listen(window,'storage',draw)
 input.oninput=()=>{limit=12;draw()}
 more.onclick=()=>{const first=all('.notes-grid a:not([hidden])').length;limit+=12;draw();all('.notes-grid a:not([hidden])')[first]?.focus()}
 draw()
}
if(el('#reflection')){
 const field=el('#reflection'),key='ref-'+location.pathname.split('/').pop()+'.html'
 field.value=getLocal(key)||''
 el('#save-note').onclick=()=>{
  el('.reflect [role=status]').textContent=saveLocal(key,field.value)?field.value?'Saved in this browser.':'Note cleared.':'Storage unavailable.'
 }
 field.oninput=()=>el('.reflect [role=status]').textContent=''
}
// The link only remembers where to return. The server checks each request.
function classroomLink(show){
 try {
  if(show)sessionStorage.setItem('classroom','1')
  else sessionStorage.removeItem('classroom')
 }catch{}
 window.dispatchEvent(new CustomEvent('classroom-access',{detail:show}))
}
if(el('#reveal'))el('#reveal').onclick=()=>{
 const show=el('#password').type==='password'
 el('#password').type=show?'text':'password'
 el('#reveal').textContent=show?'Hide':'Show'
 el('#reveal').setAttribute('aria-pressed',String(show))
}
const login=el('.login-form'),board=el('.dashboard')
if(login||board)setupPortal()
function setupPortal(){
 const status=(login||board).querySelector('[role=status]')
 const problem=e=>{
   if(signal.aborted)return
   status.textContent=e instanceof TypeError?'Connection interrupted. Check your internet and try again.':e.message
   if(board&&!current)retry.hidden=e.status===401
 }
 let current,expiryTimer
 const retry=el('#retry-session')
 async function api(action,payload={}){
   const response=await fetch('/api/'+action,{signal,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
   if(!response.headers.get('content-type')?.includes('application/json'))throw Error('The classroom is temporarily unavailable. Please try again.')
   const data=await response.json()
   if(!response.ok){
    if(response.status===401&&board){clearBoard();classroomLink(false)}
    throw Object.assign(Error(data.error),{status:response.status})
   }
   if(Number.isFinite(data.sessionMs))data.expiresAt=Date.now()+data.sessionMs
   return data
 }
 function clearBoard(){
  clearTimeout(expiryTimer)
  current=null
  status.textContent='Sign in to continue.'
  el('#board').hidden=true;el('#logout').hidden=true;el('#signed-out').hidden=false
  el('#assign').reset();el('#assign-result').textContent=''
  el('#lesson-list').replaceChildren();el('#tasks').replaceChildren();el('#student').replaceChildren()
  el('.dashboard h1').textContent='My classroom'
 }
 if(login){
  const role=login.dataset.role
  login.onsubmit=async e=>{
   e.preventDefault()
   if(login.hasAttribute('aria-busy'))return
   login.setAttribute('aria-busy','true')
   status.textContent='Signing in…'
   try{
    await api('login',{email:el('#email').value,password:el('#password').value,role})
    classroomLink(true)
    location.replace('/dashboard')
   }catch(err){problem(err);login.removeAttribute('aria-busy')}
  }
  return
 }
 const render=data=>{
   if(signal.aborted)return
   current=data
   retry.hidden=true
   clearTimeout(expiryTimer)
   const remaining=data.expiresAt-Date.now()
   if(remaining<=0){clearBoard();classroomLink(false);return}
   if(Number.isFinite(remaining))expiryTimer=setTimeout(()=>{clearBoard();classroomLink(false)},remaining)
   const {user,students,tasks,lessons}=data
   const list=el('#lesson-list')
   list.replaceChildren()
   if(lessons.length){
    const heading=document.createElement('h2')
    heading.textContent='Upcoming classes'
    list.append(heading)
    for(const lesson of lessons){
     const row=document.createElement('div')
     row.className='portal-lesson'
     const title=document.createElement('strong')
     title.textContent=lesson.course+' · '+lesson.name
     const info=document.createElement('p')
     info.textContent=new Date(lesson.starts).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})+' local time · '+lesson.minutes+' min'
     row.append(title,info)
     if(lesson.meeting){
      const link=document.createElement('a')
      link.href=lesson.meeting
      link.target='_blank'
      link.rel='noopener noreferrer'
      link.className='text-link'
      link.textContent='Join lesson'
      row.append(link)
     }
     list.append(row)
    }
   }
   classroomLink(true)
   const teacher=user.role==='teacher'
   el('#board').hidden=false;el('#logout').hidden=false;el('#signed-out').hidden=true
   el('.dashboard h1').textContent=user.name
   el('#assign').hidden=!teacher;el('#student-panel').hidden=teacher
   status.textContent=(teacher?'Teacher':'Student')+' portal · '+tasks.filter(t=>t.done).length+' of '+tasks.length+' assignments complete'
   const last=el('#student').value
   el('#student').replaceChildren(...students.map(s=>new Option(s.name,s.id)))
   if(students.some(s=>String(s.id)===last))el('#student').value=last
   el('#assign button').disabled=!students.length
   el('#assign-result').textContent=teacher&&!students.length?'No learners are assigned to this account yet.':''
   const box=el('#tasks');box.replaceChildren()
   if(!tasks.length)box.textContent='No assignments yet.'
   const filter=el('#task-filter').value
   const selected=tasks.filter(t=>filter==='all'||Boolean(t.done)===(filter==='done'))
   if(!selected.length&&tasks.length)box.textContent=filter==='open'?'All caught up.':'No completed assignments yet.'
   for(const t of selected){
     const item=document.createElement('div'),head=document.createElement('strong'),text=document.createElement('p')
     const date=new Date(t.due+'T00:00:00')
     const today=new Date();today.setHours(0,0,0,0)
     const late=!t.done&&date<today
     item.className=t.done?'finished':late?'overdue':'assigned'
     head.textContent=(teacher?t.name+' · ':'')+'Due '+date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+' · '+(t.done?'Complete':late?'Overdue':'To do')
     text.textContent=t.task
     item.append(head,text)
     if(!teacher){
       const b=document.createElement('button')
       b.className='text-link';b.textContent=t.done?'Mark incomplete':'Mark complete'
       b.onclick=async()=>{
         b.disabled=true
         try{render(await api('complete',{id:t.id,done:!t.done}))}
         catch(err){b.disabled=false;problem(err)}
       }
       item.append(b)
     }
     box.append(item)
   }
 }
 el('#task-filter').onchange=()=>{if(current)render(current)}
 el('#assign').onsubmit=async e=>{
  e.preventDefault()
  const submit=el('#assign button'),feedback=el('#assign-result')
  if(submit.disabled)return
  if(!el('#task').value.trim()){feedback.textContent='Write an assignment first.';el('#task').focus();return}
  submit.disabled=true
  feedback.textContent='Saving…'
  const name=el('#student').selectedOptions[0].text
  try{
   const saved=await api('assign',{student:+el('#student').value,task:el('#task').value,due:el('#due').value})
   el('#task').value='';el('#due').value='';el('#task-filter').value='all';render(saved)
   feedback.textContent='Assigned to '+name+'.'
  }catch(err){problem(err);feedback.textContent=status.textContent}finally{submit.disabled=!current?.students.length}
 }
 el('#logout').onclick=()=>api('logout').then(()=>{classroomLink(false);location.replace('/')}).catch(problem)
 const reload=document.createElement('button')
 reload.className='text-link'
 reload.textContent='Refresh assignments'
 el('#tasks').after(reload)
 signal.addEventListener('abort',()=>reload.remove(),{once:true})
 reload.onclick=()=>refresh()
 const refresh=async()=>{
  if(retry.disabled)return
  retry.disabled=reload.disabled=true
  try{render(await api('me'))}catch(err){problem(err)}
  finally{retry.disabled=reload.disabled=false}
 }
 listen(retry,'click',refresh)
 signal.addEventListener('abort',()=>clearTimeout(expiryTimer),{once:true})
 refresh()
 listen(window,'pageshow',e=>{if(e.persisted)refresh()})
 listen(window,'pagehide',clearBoard)
}

const selectedCourse=el('select[name="course"]')
if(selectedCourse && [...selectedCourse.options].some(o=>o.value===query.get('course'))) selectedCourse.value=query.get('course')
const tutorChoice=el('select[name=tutor]')
if(tutorChoice&&['Male teacher','Female teacher'].includes(query.get('tutor'))) tutorChoice.value=query.get('tutor')

const library=el('.library-reader')
if(library){
 const input=el('#surah-search'),chapters=all('#chapter-list a'),parts=all('#parts-list a')
 const buttons=all('.browse-mode button'),notice=el('.finder-result')
 const starts=library.dataset.starts.split(',').map(pair=>pair.split(':').map(Number))
 const clean=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/^(surah?|chapter|juz|سورة|سورہ|الجزء|جزء)\s*/,'')
 const fold=s=>clean(s).replace(/[^a-z0-9\u0621-\u064a]/g,'').replace(/ee/g,'i').replace(/oo/g,'u').replace(/([a-z])\1/g,'$1').replace(/h$/,'')
 const names=chapters.map((a,i)=>[a.querySelector('strong').textContent,a.querySelector('bdi').textContent,a.dataset.name,({1:'Fatiha',2:'Baqarah',18:'Kahf',36:'Yaseen',55:'Rahman',56:'Waqiah',67:'Mulk',112:'Ikhlas'})[i+1]||''].map(fold))
 let mode=0
 function filterQuran(){
  const term=clean(input.value),ref=term.match(/^(\d{1,3})\s*:\s*(\d{1,3})$/),word=fold(term)
  const list=mode?parts:chapters
  notice.replaceChildren()
  if(!mode&&ref){
   const s=Number(ref[1]),v=Number(ref[2]),chapter=chapters[s-1]
   for(const row of chapters)row.hidden=true
   if(chapter&&v>0&&v<=Number(chapter.dataset.count)){
    const j=starts.findLastIndex(([a,b])=>s>a||s===a&&v>=b)+1
    const link=document.createElement('a')
    link.href='/juz-'+String(j).padStart(2,'0')+'#v'+s+'-'+v
    link.className='btn primary'
    link.textContent='Read '+chapter.querySelector('strong').textContent+' '+s+':'+v+' →'
    notice.append(link)
   }else notice.textContent=chapter?'Choose a verse from 1 to '+chapter.dataset.count+'.':'Choose a surah from 1 to 114.'
   return
  }
  let matches=0
  list.forEach((row,i)=>{
    const found=!term||(/^\d+$/.test(term)?Number(term)===i+1:!!word&&(mode?fold(row.querySelector('span').textContent).includes(word):names[i].some(name=>name.includes(word))))
    row.hidden=!found
    if(found)matches++
  })
  if(term)notice.textContent=matches?matches+(matches===1?' result':' results'):'No match. Try a different spelling or number.'
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
   if(i===mode)return
   mode=i
   buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===i)))
   el('#chapter-list').hidden=!!i
   el('#parts-list').hidden=!i
   input.value=''
   input.placeholder=i?'Juz number or starting surah':'Try Yaseen, 36 or 2:255'
   input.setAttribute('aria-label',i?'Find a Juz':'Find a surah or verse')
   filterQuran()
 })
 el('#parts-list').hidden=true
 input.oninput=filterQuran
 input.onkeydown=e=>{
   if(e.key!=='Enter')return
   const links=all('.library-reader div:not([hidden])>a:not([hidden]),.finder-result a')
   if(links.length===1)links[0].click()
 }
 filterQuran()
}

}
