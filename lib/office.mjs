import {timingSafeEqual} from 'node:crypto'
import {derive,token,createUser} from './database.mjs'
import {editorialPages,pricingPaths} from './publishing.mjs'
import {site} from './site.mjs'

export function reject(message,status=400){
 throw Object.assign(new Error(message),{status,publicError:true})
}
export function field(value,label,limit,optional=false){
 const text=typeof value==='string'?value.trim():''
 if(text.length>limit||(!optional&&!text)||text.includes('\0'))reject('Check '+label+' (up to '+limit+' characters).')
 return text
}
export function emailAddress(value){
 const email=field(value,'email',254).toLowerCase()
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))reject('Enter a valid email address.')
 return email
}
export function password(value){
 if(typeof value!=='string'||value.trim().length<12||value.length>128)reject('Choose a password of 12 to 128 characters.')
 return value
}
export async function verify(user,secret){
 const candidate=await derive(typeof secret==='string'?secret:'',user?.salt||token(),64)
 if(!user||!timingSafeEqual(user.hash,candidate))reject('Check your sign-in details.',401)
}
const choice=(value,options)=>options.includes(value)?value:reject('Choose a valid option.')
function id(value){
 const n=Number(value)
 if(!Number.isSafeInteger(n)||n<1||n>2147483647)reject('Select a record.')
 return n
}
function day(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)reject('Check the date.')
 return value
}
const existing=rows=>rows[0]||reject('Record not found. Refresh and try again.',404)
const person=async(q,n,role)=>existing(await q('SELECT id,teacher FROM users WHERE id=$1 AND role=$2 AND id NOT IN (SELECT person FROM suspended_accounts)',[id(n),role]))
const row=async(q,table,key,values)=>{
 // The caller supplies a fixed table and column list, never client-provided identifiers.
 const cols=Object.keys(values),params=Object.values(values)
 const sql=key?'UPDATE '+table+' SET '+cols.map((c,i)=>c+'=$'+(i+1)).join(',')+' WHERE id=$'+(cols.length+1):
 'INSERT INTO '+table+'('+cols.join(',')+') VALUES('+cols.map((_,i)=>'$'+(i+1)).join(',')+')'
 return existing(await q(sql+' RETURNING id',key?[...params,id(key)]:params))
}
const topics=['classes','change','access','testimonials','sponsorship','ramadan-giving','question','refunds']
export async function submitEnquiry(q,d){
 const name=field(d.name,'your name',90),contact=emailAddress(d.contact)
 const message=field(d.message,'the message',2200),topic=choice(d.topic,topics)
 if(d.website)reject('Message could not be submitted.')
 await row(q,'enquiries',null,{name,contact,message,topic,created:new Date().toISOString(),state:'New',notes:''})
}
export async function snapshot(q,owner){
 const [people,lessons,tasks,invoices,enquiries,edits,tuition]=await Promise.all([
  q('SELECT u.id,u.role,u.email,u.name,u.teacher,CASE WHEN s.person IS NULL THEN 1 ELSE 0 END AS active FROM users u LEFT JOIN suspended_accounts s ON s.person=u.id ORDER BY u.name'),
  q('SELECT * FROM lessons ORDER BY starts DESC,id DESC'),
  q('SELECT * FROM tasks ORDER BY done,due,id DESC'),
  q('SELECT * FROM invoices ORDER BY due DESC,id DESC'),
  q('SELECT * FROM enquiries ORDER BY id DESC'),
  q('SELECT * FROM page_edits'),q('SELECT rates,trial FROM tuition WHERE id=1')
 ])
 return {tuition:{frequencies:site.fees.map(f=>f.classes),currencies:Object.keys(site.fees[0].rates),rates:tuition[0]?JSON.parse(tuition[0].rates):{},trial:tuition[0]?.trial||''},profile:{email:owner.email,name:owner.name},people,lessons,tasks,enquiries,
  invoices:invoices.map(i=>({...i,amount:(Number(i.amount)/100).toFixed(2)})),pages:editorialPages(edits)}
}
export async function mutate(q,action,d,owner){
 if(action==='profile'){
  await verify(owner,d.current)
  const name=field(d.name,'name',90),email=emailAddress(d.email)
  if(d.password){
   const salt=token(),hash=await derive(password(d.password),salt,64)
   await q('UPDATE academy_owner SET name=$1,email=$2,salt=$3,hash=$4 WHERE id=1',[name,email,salt,hash])
   await q('DELETE FROM office_sessions')
  }else await q('UPDATE academy_owner SET name=$1,email=$2 WHERE id=1',[name,email])
  owner.name=name
  owner.email=email
  return
 }
 if(action==='person'){
  const role=choice(d.role,['student','teacher']),name=field(d.name,'name',90),email=emailAddress(d.email)
  const teacher=role==='student'&&d.teacher?(await person(q,d.teacher,'teacher')).id:null
  if(!d.id){
   if(!await createUser(q,role,email,name,password(d.password),teacher))reject('This email is already assigned to an account.')
   return
  }
  const key=id(d.id)
  const old=existing(await q('SELECT role,teacher FROM users WHERE id=$1 AND role=$2',[key,role]))
  if(role==='student'&&old.teacher!==teacher){
   const now=Date.now()
   const upcoming=await q("SELECT starts,minutes FROM lessons WHERE student=$1 AND state='Scheduled' AND starts>$2",[key,new Date(now-240*60000).toISOString()])
   if(upcoming.some(l=>Date.parse(l.starts)+l.minutes*60000>now))reject('Finish or cancel current and upcoming lessons before changing the teacher.')
  }
  const values={email,name,teacher}
  if(d.password){
   values.salt=token()
   values.hash=await derive(password(d.password),values.salt,64)
  }
  await row(q,'users',key,values)
  await q('DELETE FROM academy_sessions WHERE person=$1',[key])
  return
 }
 if(action==='access'){
  const key=id(d.id)
  if(d.active===true)await q('DELETE FROM suspended_accounts WHERE person=$1',[key])
  else if(d.active===false){
   await q('INSERT INTO suspended_accounts(person) VALUES($1) ON CONFLICT(person) DO NOTHING',[key])
   await q('DELETE FROM academy_sessions WHERE person=$1',[key])
  }else reject('Invalid access setting.')
  return
 }
 if(action==='lesson'){
  const state=choice(d.state,['Scheduled','Attended','Absent','Cancelled'])
  const studentId=id(d.student)
  // Attendance and cancellations belong to the teacher on the original booking.
  const booking=d.id&&state!=='Scheduled'
   ? existing(await q('SELECT student,teacher FROM lessons WHERE id=$1',[id(d.id)])):null
  let teacherId
  if(booking?.student===studentId)teacherId=booking.teacher
  else{
   const student=await person(q,studentId,'student')
   if(!student.teacher)reject('Assign a teacher to this student first.')
   teacherId=(await person(q,student.teacher,'teacher')).id
  }
  const course=choice(d.course,site.courses.map(c=>c.name))
  const starts=field(d.starts,'lesson time',30)
  if(!Number.isFinite(Date.parse(starts))||new Date(starts).toISOString()!==starts)reject('Choose a date and time.')
  const minutes=Number(d.minutes)
  if(!Number.isInteger(minutes)||minutes<5||minutes>240)reject('Lesson length must be between 5 and 240 minutes.')
  const meeting=field(d.meeting,'meeting link',500,true)
  if(meeting&&(!URL.canParse(meeting)||new URL(meeting).protocol!=='https:'))reject('Use an HTTPS meeting link.')
  if(state==='Scheduled'){
   const start=Date.parse(starts)
   const nearby=await q("SELECT starts,minutes FROM lessons WHERE (teacher=$1 OR student=$2) AND state='Scheduled' AND id<>$3 AND starts>$4 AND starts<$5",[teacherId,studentId,d.id?id(d.id):0,new Date(start-240*60000).toISOString(),new Date(start+minutes*60000).toISOString()])
   if(nearby.some(r=>Date.parse(r.starts)+r.minutes*60000>start))reject('This time overlaps another lesson for the student or teacher.')
  }
  await row(q,'lessons',d.id,{student:studentId,teacher:teacherId,course,starts,minutes,state,meeting,notes:field(d.notes,'class notes',1200,true)})
  return
 }
 if(action==='task'){
  const student=await person(q,d.student,'student')
  await row(q,'tasks',d.id,{student:student.id,task:field(d.task,'homework',500),due:day(d.due),done:d.done==='Complete'?1:0})
  return
 }
 if(action==='invoice'){
  const student=await person(q,d.student,'student')
  if(!/^\d{1,9}(\.\d{1,2})?$/.test(d.amount)||Number(d.amount)<=0)reject('Enter a positive fee with up to two decimal places.')
  const currency=choice(d.currency,['PKR','USD','GBP','EUR','CAD','AUD','AED','SAR'])
  const state=choice(d.state,['Unpaid','Paid','Waived','Refunded'])
  await row(q,'invoices',d.id,{student:student.id,description:field(d.description,'fee description',180),due:day(d.due),amount:Math.round(Number(d.amount)*100),currency,state})
  return
 }
 if(action==='enquiry'){
  const state=choice(d.state,['New','Contacted','Enrolled','Closed'])
  await row(q,'enquiries',id(d.id),{state,notes:field(d.notes,'internal notes',1400,true)})
  return
 }
 if(action==='remove'){
  const table=choice(d.table,['users','invoices','enquiries','tasks','lessons'])
  const key=id(d.id)
  if(table==='users'){
   await q('DELETE FROM academy_sessions WHERE person=$1',[key])
  }
  existing(await q('DELETE FROM '+table+' WHERE id=$1 RETURNING id',[key]))
  return
 }
 if(action==='tuition'){
  const rates={}
  for(const c of Object.keys(site.fees[0].rates)){
   const prices=site.fees.map(f=>[f.classes,d[c+'-'+f.classes]])
   if(!prices.some(([,v])=>v))continue
   if(prices.some(([,v])=>!/^\d{1,8}(\.\d{1,2})?$/.test(v)||Number(v)<=0))reject('Enter positive monthly fees for every '+c+' schedule or leave the entire currency blank.')
   rates[c]=Object.fromEntries(prices.map(([n,v])=>[n,Number(v)]))
  }
  if(!Object.keys(rates).length)reject('Complete the fees for at least one currency.')
  const trial=field(d.trial,'trial terms',240)
  await q('INSERT INTO tuition(id,rates,trial) VALUES(1,$1,$2) ON CONFLICT(id) DO UPDATE SET rates=excluded.rates,trial=excluded.trial',[JSON.stringify(rates),trial])
  return pricingPaths.map(s=>s==='index'?'/':'/'+s)
 }
 if(action==='publish'||action==='restore'){
  const page=editorialPages([]).find(p=>p.slug===d.slug)
  if(!page)reject('This page is not editable.')
  if(action==='restore')await q('DELETE FROM page_edits WHERE slug=$1',[page.slug])
  else{
   const values=[page.slug,field(d.title,'page title',150),field(d.description,'search description',500),page.hasIntro?field(d.intro,'introduction',1000):'',field(d.body,'additional content',6000,true),new Date().toISOString()]
   await q('INSERT INTO page_edits(slug,title,description,intro,body,updated) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(slug) DO UPDATE SET title=excluded.title,description=excluded.description,intro=excluded.intro,body=excluded.body,updated=excluded.updated',values)
  }
  return page.slug==='index'?'/':'/'+page.slug
 }
 reject('Unknown request.')
}
