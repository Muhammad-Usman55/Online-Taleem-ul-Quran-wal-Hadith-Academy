'use client'
import {useEffect,useRef,useState} from 'react'

const navigation=[
 ['Workspace',[['overview','Overview','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],['enquiries','Enquiries','M3 5h18v14H3zM3 6l9 7 9-7']]],
 ['Teaching',[['students','Students','M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7'],['teachers','Teachers','M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21q1-7 8-7t8 7M17 5h5v10h-3'],['lessons','Classes','M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-14 5h3m4 0h3'],['tasks','Homework','M8 5H4v16h16V5h-4M8 3h8v4H8zm0 11 3 3 5-6']]],
 ['Management',[['invoices','Fees','M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h6m-6 4h2'],['tuition','Pricing','M3 4h9l10 10-8 8L3 11Zm5 4h.1'],['courses','Courses','M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15'],['pages','Website pages','M3 4h18v16H3zM3 9h18M9 9v11'],['settings','Settings','M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18Zm0 6a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z']]]
]
const links=navigation.flatMap(([,group])=>group)
const icons=Object.fromEntries(links.map(([id,,path])=>[id,path]))
Object.assign(icons,{
 arrow:'M4 12h16m-6-6 6 6-6 6',add:'M12 5v14m-7-7h14',close:'M5 5l14 14M5 19 19 5',
 out:'M10 3H4v18h6m0-9h12m-6-6 6 6-6 6',menu:'M3 6h18M3 12h18M3 18h18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
 refresh:'M20 11a8 8 0 1 0-2 6m2-13v7h-7',edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',external:'M14 3h7v7M21 3 10 14M9 5H4v15h15v-5'
})
function Glyph({name}){
 return <svg viewBox="0 0 24 24" aria-hidden="true" className="og"><path d={icons[name]}/></svg>
}
const addLabels={students:'Add student',teachers:'Add teacher',lessons:'Schedule class',tasks:'Assign homework',invoices:'Record fee'}
const descriptions={
 students:'Manage learner access and teacher assignments.',teachers:'Manage teaching accounts and see each tutor’s roster.',
 lessons:'Schedule classes and record attendance. Times use your device’s local time zone.',
 tasks:'Assign work and follow progress in the student and teacher portals.',
 invoices:'Track fees and payment status. Money is handled outside the website.',
 enquiries:'Messages sent through the website. Messenger conversations stay in Messenger.',
 courses:'Open a course or publish changes to its introduction and search listing.',
 pages:'Manage the public content and search listings of academy pages. Quran text is protected.',
 tuition:'Publish the actual class rates and trial terms that families see on the website.',
 settings:'Manage your administrator profile and password.'
}
const empty={students:'Add your first student to start a class roster.',teachers:'Create a teacher account before assigning learners.',lessons:'Assign a student to a teacher, then schedule their first class.',tasks:'Create a task for a student to see it here.',invoices:'Record a fee for an enrolled student.',enquiries:'Messages sent directly from the contact page will appear here.'}
const dateTime=v=>new Date(v).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
const displayDay=v=>new Date(v+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const isoLocal=v=>{
 const t=new Date(v)
 return new Date(t.getTime()-t.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
const topicNames={classes:'Classes & trials',access:'Portal access',change:'Schedule change',sponsorship:'Sponsorship',testimonials:'Feedback','ramadan-giving':'Ramadan giving',question:'Question',refunds:'Fee review'}
const types={students:'person',teachers:'person',lessons:'lesson',tasks:'task',invoices:'invoice',enquiries:'enquiry',courses:'publish',pages:'publish',settings:'profile'}
const pageLink=p=>p.slug==='index'?'/':'/'+p.slug
const titleFor=id=>links.find(l=>l[0]===id)?.[1]||'Overview'
function downloadCSV(name,head,items){
 const cell=value=>{
  const s=String(value??'')
  return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 }
 const text=[head,...items].map(r=>r.map(cell).join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url
 a.download=name+'-'+isoLocal(Date.now()).slice(0,10)+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}

async function request(action,data={}){
 const r=await fetch('/api/admin',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action})})
 const result=await r.json()
 if(!r.ok)throw Object.assign(Error(result.error),{status:r.status})
 return result
}
function Input({label,multi,options,wide=false,type='text',value='',optional=false,...props}){
 const attrs={defaultValue:value??'',required:!optional,...props}
 return <label className={wide?'o-wide':''}><span>{label}</span>
  {options?<select {...attrs}>{options.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return <option key={v} value={v}>{t}</option>})}</select>
  :multi?<textarea {...attrs} rows={multi}/>:<input type={type} {...attrs}/>}
 </label>
}
function Gate({identity,session,submit,error,busy,retry}){
 const setup=session?.setup
 return <div className="office o-gate"><div className="o-intro">
  {identity}
  <div><p className="o-kicker">Academy administration</p><p className="o-strapline">One place for<br/>your <em>academy.</em></p><p>Manage lessons, support learners and keep your teaching team connected.</p></div>
  <a href="/" className="o-link">Back to website <Glyph name="arrow"/></a>
 </div>
 <div className="o-entry">
  <div className="o-form"><a className="o-mobile-home" href="/">← Back to website</a>
  <p className="o-kicker">Private access</p>
  <h1>{!session?'Academy office':setup?'Set up your account':'Admin sign in'}</h1>
  {session&&<p>{setup?'Create the first administrator using your private setup code.':'Use your administrator email and password.'}</p>}
  {error&&<div className="o-error" role="alert">{error}</div>}
  {!session?error?<button className="o-btn" onClick={retry}>Try again</button>:<p role="status">Connecting…</p>:
  setup&&!session.configured?<p>Owner setup is required. Run <code>npm run admin:setup</code> locally or configure the private setup key on the server. <button className="o-link" onClick={retry}>Check again</button></p>:
  <form onSubmit={submit} className="o-fields" method="post">
   {setup&&<><Input name="key" type="password" label="Private setup code" autoComplete="off" wide/><Input label="Full name" name="name" autoComplete="name" maxLength={90} wide/></>}
   <Input label="Email address" name="email" type="email" autoComplete="username" maxLength={254} wide/>
   <Input label={setup?'Password · 12 characters minimum':'Password'} type="password" name="password" autoComplete={setup?'new-password':'current-password'} minLength={12} maxLength={128} wide/>
   {setup&&<Input label="Confirm password" name="confirm" type="password" autoComplete="new-password" wide/>}
   <button className="o-btn o-wide" disabled={busy}>{busy?'Please wait…':setup?'Create administrator':'Sign in'}<Glyph name="arrow"/></button>
  </form>}
  </div>
 </div></div>
}
function Overview({data,people,edit}){
 const upcoming=data.lessons.filter(l=>l.state==='Scheduled'&&Date.parse(l.starts)+l.minutes*60000>Date.now()).reverse()
 const fresh=data.enquiries.filter(e=>e.state==='New')
 const counts=[['students','Active students',people.students.filter(s=>s.active).length],['teachers','Active teachers',people.teachers.filter(s=>s.active).length],['lessons','Upcoming classes',upcoming.length],['enquiries','New enquiries',fresh.length]]
 return <>
  <section className="o-welcome"><div><p className="o-kicker">{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
   <h1>Assalamu Alaikum, <em>{data.profile.name.split(' ')[0]}</em></h1>
   <p>Here’s what’s happening at your academy.</p></div>
   <button className="o-btn" onClick={()=>edit('lessons')}><Glyph name="add"/>Schedule class</button>
  </section>
  <div className="o-stats">{counts.map(([id,title,n])=><a key={id} href={'#'+id}><div><Glyph name={id}/><Glyph name="arrow"/></div><strong>{n}</strong>{title}</a>)}</div>
  <div className="o-overview-panels">
   <section className="o-box"><div className="o-box-head"><h2>Class schedule</h2><a className="o-link" href="#lessons">View all <Glyph name="arrow"/></a></div>
    {upcoming.slice(0,5).map(l=><button key={l.id} className="o-row" onClick={()=>edit('lessons',l)}><span><strong>{people.name(l.student)}</strong><small>{l.course} · {people.name(l.teacher)}</small></span><span>{dateTime(l.starts)}</span></button>)}
    {!upcoming.length&&<Empty name="lessons" label="No upcoming classes"/>}
   </section>
   <section className="o-box"><div className="o-box-head"><h2>Inbox</h2><a className="o-link" href="#enquiries">View all <Glyph name="arrow"/></a></div>
    {fresh.slice(0,5).map(e=><button key={e.id} className="o-row" onClick={()=>edit('enquiries',e)}><span><strong>{e.name}</strong><small>{topicNames[e.topic]}</small></span><Glyph name="arrow"/></button>)}
    {!fresh.length&&<Empty name="enquiries" label="No new enquiries"/>}
   </section>
  </div>
  <div className="o-shortcuts"><button onClick={()=>edit('teachers')}><Glyph name="teachers"/>Add teacher</button><button onClick={()=>edit('students')}><Glyph name="students"/>Add student</button><button onClick={()=>edit('invoices')}><Glyph name="invoices"/>Record fee</button><a href="#pages"><Glyph name="pages"/>Edit website</a></div>
 </>
}
function Empty({name,label,filtered}){
 return <div className="o-empty"><Glyph name={name}/><strong>{filtered?'No matching records':label||'No '+titleFor(name).toLowerCase()+' yet'}</strong><p>{filtered?'Clear the search or change the filter.':empty[name]}</p></div>
}
function tableFor(tab,data,people){
 const userStatus=r=>r.active?'Active':'Suspended'
 const name=people.name
 const taskStatus=r=>r.done?'Complete':r.due<isoLocal(Date.now()).slice(0,10)?'Overdue':'Open'
 const pages=tab==='pages'||tab==='courses'
 if(pages)return [data.pages.filter(p=>p.course===(tab==='courses')),['Page','Group','URL','Content'],p=>[p.name,p.group,pageLink(p),p.updated?'Edited':'Original']]
 return ({
  students:[people.students,['Student','Email','Teacher','Access'],r=>[r.name,r.email,name(r.teacher),userStatus(r)]],
  teachers:[people.teachers,['Teacher','Email','Students','Access'],r=>[r.name,r.email,people.students.filter(p=>p.teacher===r.id).length,userStatus(r)]],
  enquiries:[data.enquiries,['From','Subject','Received','Status'],r=>[r.name,topicNames[r.topic],dateTime(r.created),r.state]],
  lessons:[data.lessons,['Student','Teacher','Course','Local time','Attendance'],r=>[name(r.student),name(r.teacher),r.course,dateTime(r.starts),r.state]],
  tasks:[data.tasks,['Student','Assignment','Due','Status'],r=>[name(r.student),r.task,displayDay(r.due),taskStatus(r)]],
  invoices:[data.invoices,['Student','Fee','Due','Amount','Status'],r=>[name(r.student),r.description,displayDay(r.due),r.currency+' '+r.amount,r.state]]
 })[tab]
}

function Records({tab,data,people,edit}){
 const [search,find]=useState(''),[filter,change]=useState(''),[n,show]=useState(15)
 const [rows,head,values]=tableFor(tab,data,people)
 const site=tab==='courses'||tab==='pages'
 const category=r=>tab==='pages'?r.group:values(r).at(-1)
 const groups=[...new Set(rows.map(category))]
 const selected=rows.filter(r=>(!filter||filter===category(r))&&[...values(r),r.message,r.contact,r.notes].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
 const totals={}
 if(tab==='invoices')for(const i of selected){
  if(!['Paid','Unpaid'].includes(i.state))continue
  const key=i.state+' · '+i.currency
  totals[key]=(totals[key]||0)+Math.round(Number(i.amount)*100)
 }
 return <>
 {Object.keys(totals).length>0&&<div className="o-totals">{Object.entries(totals).map(([k,v])=><span key={k}>{k} <strong>{(v/100).toLocaleString('en-GB',{minimumFractionDigits:2})}</strong></span>)}</div>}
 <section className="o-box o-records">
  <div className="o-toolbar"><div className="o-search"><Glyph name="search"/><input type="search" aria-label="Search records" placeholder={'Search '+titleFor(tab).toLowerCase()} value={search} onChange={e=>{find(e.target.value);show(15)}}/></div>
  <select aria-label="Filter records" value={filter} onChange={e=>{change(e.target.value);show(15)}}><option value="">All {tab==='pages'?'groups':'statuses'}</option>{groups.map(s=><option key={s}>{s}</option>)}</select>
  <button disabled={!selected.length} className="o-btn subtle" onClick={()=>downloadCSV(tab,head,selected.map(values))}><Glyph name="download"/>Export CSV</button></div>
  {!selected.length?<Empty name={tab} filtered={!!(filter||search)}/>:<div className="o-table"><table>
   <thead><tr>{head.map(h=><th key={h}>{h}</th>)}<th>Actions</th></tr></thead>
   <tbody>{selected.slice(0,n).map(r=><tr key={r.slug||r.id}>{values(r).map((s,i)=><td data-label={head[i]} key={i}>
    {i===head.length-1?<span className="o-tag" data-state={s}>{s}</span>:i===0?<button className="o-title" onClick={()=>edit(tab,r)}>{s}</button>:String(s).length>96?String(s).slice(0,94)+'…':s}
   </td>)}<td data-label="Actions"><div className="o-actions">{site&&<a className="o-icon" href={pageLink(r)} target="_blank" rel="noopener" aria-label={'Open '+r.name}><Glyph name="external"/></a>}
   <button className="o-icon" aria-label={'Edit '+values(r)[0]} onClick={()=>edit(tab,r)}><Glyph name="edit"/></button></div></td></tr>)}</tbody>
  </table></div>}
  <div className="o-foot"><span>{Math.min(n,selected.length)} of {selected.length} records</span>{n<selected.length&&<button className="o-link" onClick={()=>show(n+20)}>Show more <Glyph name="arrow"/></button>}</div>
 </section></>
}

function Editor({record,data,people,close,save,busy,error}){
 const dialog=useRef(null)
 const {tab,item:r}=record
 const isPerson=['teachers','students'].includes(tab),site=['courses','pages'].includes(tab)
 const [student,pick]=useState(r.student||'')
 const [attendance,setAttendance]=useState(r.state||'Scheduled')
 const selected=people.students.find(p=>p.id===Number(student))
 const teacherId=attendance!=='Scheduled'&&r.student===selected?.id?r.teacher:selected?.teacher
 const activeTeachers=new Set(people.teachers.filter(p=>p.active).map(p=>p.id))
 const learners=tab==='lessons'?people.students.filter(p=>p.id===r.student||activeTeachers.has(p.teacher)):people.students
 const accountOptions=arr=>[['','Choose an account'],...arr.filter(p=>p.active||p.id===r.student||p.id===r.teacher).map(p=>[p.id,p.name+' · '+p.email])]
 const needsStudent=['lessons','tasks','invoices'].includes(tab)
 const missing=needsStudent&&!learners.some(p=>p.active)&&!r.id
 const needTeacher=tab==='lessons'&&!activeTeachers.size
 const submit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(e.currentTarget))
  if(tab==='lessons')v.starts=new Date(v.starts).toISOString()
  if(isPerson)v.role=tab==='students'?'student':'teacher'
  save(types[tab],{...v,id:r.id,slug:r.slug})
 }
 const heading=site?'Edit website':tab==='settings'?'Edit profile':tab==='enquiries'?'Review enquiry':!r.id?addLabels[tab]:'Edit '+({students:'student',teachers:'teacher',lessons:'class',tasks:'homework',invoices:'fee'})[tab]
 useEffect(()=>{
  const node=dialog.current
  node.showModal()
  return ()=>node.close()
 },[])
 const confirmAction=(message,action,payload)=>{if(window.confirm(message))save(action,payload)}
 return <dialog className="o-dialog" ref={dialog} onCancel={e=>{e.preventDefault();if(!busy)close()}} aria-labelledby="edit-heading">
  <div className="o-dialog-head"><h2 id="edit-heading">{heading}</h2><button className="o-icon" onClick={close} disabled={busy} aria-label="Close"><Glyph name="close"/></button></div>
  {missing?<div className="o-pad"><p>{needTeacher?'Create a teacher account before scheduling a class.':tab==='lessons'?'Assign a teacher to an active student to schedule a class.':'Add your first student to continue.'}</p><a className="o-link" href={needTeacher?'#teachers':'#students'} onClick={close}>{needTeacher?'Go to teachers':'Go to students'} <Glyph name="arrow"/></a></div>:
  <form onSubmit={submit} method="post">
   <div className="o-fields o-pad">
    {(isPerson||tab==='settings')&&<>
     <Input name="name" label="Full name" value={r.name} maxLength={90} wide/>
     <Input name="email" type="email" label="Email address" value={r.email} maxLength={254} wide/>
     {tab==='students'&&<Input name="teacher" label="Assigned teacher" value={r.teacher} optional wide options={['',...accountOptions(people.teachers).slice(1)].map(o=>o||['','Unassigned'])}/>}
     {tab==='settings'&&<Input type="password" name="current" label="Current password" autoComplete="current-password" wide/>}
     <Input name="password" type="password" autoComplete="new-password" label={r.id||tab==='settings'?'New password · leave blank to keep current':'Password · at least 12 characters'} minLength={12} maxLength={128} optional={!!r.id||tab==='settings'} wide/>
     {isPerson&&<p className="o-hint o-wide">Share the password privately. Saving account changes ends previous classroom sessions.</p>}
     {tab==='teachers'&&r.id&&<p className="o-hint o-wide">Students · {people.students.filter(p=>p.teacher===r.id).map(p=>p.name).join(', ')||'None assigned'}</p>}
    </>}
    {needsStudent&&<Input name="student" label="Student" value={r.student} options={accountOptions(learners)} onChange={e=>pick(e.target.value)} wide/>}
    {tab==='lessons'&&<>
     {student&&<p className="o-wide o-hint">Teacher · {people.name(teacherId)}{attendance==='Scheduled'&&!activeTeachers.has(teacherId)&&' · Assign an active teacher before scheduling.'}</p>}
     <Input name="course" label="Course" value={r.course} options={['',...data.pages.filter(p=>p.course).map(p=>p.name)]} wide/>
     <Input name="starts" label="Local date and time" type="datetime-local" value={r.starts?isoLocal(r.starts):''}/>
     <Input name="minutes" type="number" min="5" max="240" label="Length in minutes" value={r.minutes}/>
     <Input name="state" label="Attendance" value={attendance} onChange={e=>setAttendance(e.target.value)} options={['Scheduled','Attended','Absent','Cancelled']} wide/>
     <Input name="meeting" type="url" label="Private meeting link · HTTPS" value={r.meeting} maxLength={500} wide optional/>
     <Input name="notes" label="Internal notes" value={r.notes} maxLength={1200} multi={3} wide optional/>
    </>}
    {tab==='tasks'&&<>
     <Input name="task" label="Assignment" value={r.task} maxLength={500} multi={4} wide/>
     <Input name="due" type="date" label="Due date" value={r.due}/>
     <Input name="done" label="Progress" value={r.done?'Complete':'Open'} options={['Open','Complete']}/>
    </>}
    {tab==='invoices'&&<>
     <Input name="description" label="Fee description" value={r.description} maxLength={180} wide/>
     <Input name="amount" label="Amount" type="number" min="0.01" max="999999999.99" step="0.01" value={r.amount}/>
     <Input name="currency" label="Currency" options={['PKR','USD','GBP','EUR','CAD','AUD','AED','SAR']} value={r.currency||'PKR'}/>
     <Input name="due" label="Due date" type="date" value={r.due}/>
     <Input name="state" label="Payment status" options={['Unpaid','Paid','Waived','Refunded']} value={r.state||'Unpaid'}/>
    </>}
    {tab==='enquiries'&&<>
     <div className="o-message o-wide"><strong>{r.name}</strong> · {topicNames[r.topic]}<p>{r.message}</p><a className="o-link" href={'mailto:'+encodeURIComponent(r.contact).replace('%40','@')}>{r.contact}</a></div>
     <Input label="Status" name="state" value={r.state} options={['New','Contacted','Enrolled','Closed']} wide/>
     <Input label="Internal follow-up notes" name="notes" value={r.notes} optional maxLength={1400} multi={4} wide/>
    </>}
    {site&&<>
     <a className="o-link o-wide" href={pageLink(r)} target="_blank" rel="noopener">{r.name} <Glyph name="external"/></a>
     <Input name="title" label="SEO title" maxLength={150} value={r.title} wide/>
     <Input name="description" label="Search description" maxLength={500} value={r.description} multi={3} wide/>
     {r.hasIntro&&<Input name="intro" label="Page introduction" maxLength={1000} multi={4} value={r.intro} wide/>}
     <Input name="body" label="Additional public text · optional" value={r.body} multi={5} wide maxLength={6000} optional/>
     <p className="o-hint o-wide">Publishing updates this page on the website. Enter plain text only.</p>
    </>}
   </div>
   <div className="o-bottom">
    {error&&<p className="o-error" role="alert">{error}</p>}
    <div className="o-actions">
     {r.id&&<button type="button" disabled={busy} className="o-danger" onClick={()=>confirmAction('Permanently delete this record?','remove',{table:isPerson?'users':tab,id:r.id})}>Delete</button>}
     {isPerson&&r.id&&<button type="button" disabled={busy} className="o-link" onClick={()=>confirmAction((r.active?'Suspend':'Restore')+' portal access for '+r.name+'?','access',{id:r.id,active:!r.active})}>{r.active?'Suspend':'Reactivate'}</button>}
     {site&&r.updated&&<button type="button" disabled={busy} className="o-danger" onClick={()=>confirmAction('Discard these published edits and restore the original page?','restore',{slug:r.slug})}>Restore original</button>}
     <button className="o-btn" disabled={busy}>{busy?'Saving…':site?'Publish changes':'Save changes'}</button>
    </div>
   </div>
  </form>}
 </dialog>
}
function Pricing({tuition,save,busy}){
 const [message,setMessage]=useState('')
 const {rates,trial,frequencies,currencies}=tuition
 const submit=async e=>{
  e.preventDefault()
  if(!window.confirm('Publish these rates and trial terms on the website?'))return
  const success=await save('tuition',Object.fromEntries(new FormData(e.currentTarget)))
  setMessage(success?'Your changes are published.':'Check the highlighted message above.')
  window.scrollTo(0,0)
 }
 return <form className="o-box o-pad o-pricing" onSubmit={submit}>
  <h2>Monthly fees</h2>
  <p>Enter the monthly price for one learner taking 30-minute classes. Complete every schedule in a currency to display it. Leave an entire currency blank to omit it.</p>
  <p>One-hour lessons cost twice the 30-minute price. Annual billing charges for 11 months.</p>
  {currencies.map(c=><fieldset key={c}><legend>{c}</legend><div>{frequencies.map(n=><Input key={n} label={n+' per week'} name={c+'-'+n} type="number" min="0.01" max="99999999.99" step="0.01" optional value={rates[c]?.[n]}/>)}</div></fieldset>)}
  <Input name="trial" value={trial} label="Trial terms" multi={2} maxLength={240}/>
  {message&&<p role="status">{message}</p>}
  <button disabled={busy} className="o-btn">{busy?'Publishing…':'Publish pricing'}</button>
 </form>
}

function Dashboard({identity,data,save,refresh,busy,error,clear,notice}){
 const [tab,setTab]=useState('overview')
 const [drawer,open]=useState(false)
 const [record,setRecord]=useState(null)
 useEffect(()=>{
  const route=()=>{
   const id=location.hash.slice(1)
   setTab(icons[id]&&links.some(l=>l[0]===id)?id:'overview')
   open(false)
   setRecord(null)
   window.scrollTo({top:0,behavior:'instant'})
  }
  const escape=e=>{if(e.key==='Escape')open(false)}
  route()
  window.addEventListener('hashchange',route)
  window.addEventListener('keydown',escape)
  return ()=>{window.removeEventListener('hashchange',route);window.removeEventListener('keydown',escape)}
 },[])
 const edit=(section,item={})=>{clear();setRecord({tab:section,item})}
 const people={students:data.people.filter(p=>p.role==='student'),teachers:data.people.filter(p=>p.role==='teacher'),name:id=>data.people.find(p=>p.id===id)?.name||'Unassigned'}
 const profile=data.profile
 const count=data.enquiries.filter(e=>e.state==='New').length
 return <div className="office o-app">
  {drawer&&<button className="o-shade" onClick={()=>open(false)} aria-label="Close navigation"/>}
  <aside className={'o-side'+(drawer?' expanded':'')} id="officeNav">
   {identity}
   <nav aria-label="Administration">{navigation.map(([label,group])=><div key={label}><small>{label}</small>
    {group.map(([id,title])=><a key={id} href={'#'+id} aria-current={tab===id?'page':undefined} onClick={()=>open(false)}><Glyph name={id}/>{title}{id==='enquiries'&&count>0&&<b>{count}</b>}</a>)}
   </div>)}</nav>
   <button onClick={()=>save('logout')} disabled={busy}><Glyph name="out"/>Sign out</button>
  </aside>
  <div className="o-main">
   <div className="o-bar"><button className="o-icon o-toggle" aria-label="Menu" aria-expanded={drawer} aria-controls="officeNav" onClick={()=>open(!drawer)}><Glyph name="menu"/></button>
    <div className="o-bar-title">Academy <span>/</span> {titleFor(tab)}</div>
    <a className="o-link" href="/" target="_blank" rel="noopener">Website <Glyph name="external"/></a>
    <button className="o-icon" onClick={refresh} disabled={busy} aria-label="Refresh data"><Glyph name="refresh"/></button>
    <a className="o-user" href="#settings" aria-label="Account settings"><span>{profile.name[0].toUpperCase()}</span><div>{profile.name}<small>Administrator</small></div></a>
   </div>
   <div className="o-work">
    {!record&&error&&<p className="o-error" role="alert">{error}</p>}
    {notice&&<p className="o-notice" role="status">{notice}</p>}
    {tab==='overview'?<Overview data={data} people={people} edit={edit}/>:<>
     <div className="o-section"><div><h1>{titleFor(tab)}</h1><p>{descriptions[tab]}</p></div>
     {addLabels[tab]&&<button className="o-btn" onClick={()=>edit(tab)}><Glyph name="add"/>{addLabels[tab]}</button>}</div>
     {tab==='tuition'?<Pricing tuition={data.tuition} save={save} busy={busy}/>:tab==='settings'?<div className="o-box o-pad o-account"><h2>{profile.name}</h2><p>{profile.email}</p>
      <button className="o-btn" onClick={()=>edit(tab,profile)}>Edit account</button>
      <button className="o-btn subtle" onClick={()=>save('logout')}>Sign out</button></div>:
      <Records key={tab} tab={tab} data={data} people={people} edit={edit}/>}
    </>}
   </div>
  </div>
  {record&&<Editor {...{record,data,people,busy,error}} close={()=>{clear();setRecord(null)}} save={async(a,v)=>{if(await save(a,v))setRecord(null)}}/>}
 </div>
}

export default function Office({identity}){
 const [data,set]=useState(null),[busy,working]=useState(false),[error,fail]=useState(''),[notice,tell]=useState('')
 const generation=useRef(0)
 const clear=()=>{fail('');tell('')}
 async function save(action,values={}){
  const seq=++generation.current
  working(true)
  clear()
  try{
   const info=await request(action,values)
   if(seq!==generation.current)return false
   set(info)
   if(!['login','setup','check','logout'].includes(action))tell(action==='publish'?'Page published.':action==='remove'?'Record deleted.':'Changes saved.')
   return true
  }catch(err){
   if(seq!==generation.current)return false
   if(err.status===401&&action!=='profile')set({signedIn:false})
   fail(err.message||'Unable to connect. Please try again.')
   return false
  }finally{if(seq===generation.current)working(false)}
 }
 const refresh=()=>save('check')
 useEffect(()=>{
  refresh()
  const show=e=>{if(e.persisted)refresh()}
  window.addEventListener('pageshow',show)
  return ()=>{generation.current++;window.removeEventListener('pageshow',show)}
 },[])
 useEffect(()=>{
  if(!notice)return
  const t=setTimeout(()=>tell(''),4000)
  return ()=>clearTimeout(t)
 },[notice])
 useEffect(()=>{
  if(!data?.profile)return
  const t=setInterval(async()=>{
   try{
    const result=await request('session')
    if(!result.active){generation.current++;set({signedIn:false});working(false)}
   }catch(err){if(err.status===401){generation.current++;set({signedIn:false});working(false)}}
  },60000)
  return ()=>clearInterval(t)
 },[data])
 const submit=e=>{
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.currentTarget))
  if(data.setup&&values.password!==values.confirm){fail('The passwords do not match.');return}
  save(data.setup?'setup':'login',values)
 }
 if(!data?.profile)return <Gate session={data} {...{identity,submit,busy,error}} retry={refresh}/>
 return <Dashboard {...{identity,data,busy,error,notice,clear,save,refresh}}/>
}
