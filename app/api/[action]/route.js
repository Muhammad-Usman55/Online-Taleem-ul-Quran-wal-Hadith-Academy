import {NextResponse} from 'next/server'
import {createHash,timingSafeEqual} from 'node:crypto'
import {connect,derive,token} from '../../../lib/database.mjs'

export const runtime='nodejs'
const ttl=4*60*60
const digest=value=>createHash('sha256').update(value).digest('hex')
const reply=(data,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(status,error)=>reply({error},status)

export async function POST(req,{params}){
 const {action}=await params
 const origin=req.headers.get('origin')
 const secure=process.env.VERCEL==='1'||req.nextUrl.protocol==='https:'
 if(!secure&&!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.get('host')))return fail(403,'HTTPS is required.')
 const name=secure?'__Host-academy':'academy'
 const cookie=(body,value,maxAge)=>{
   const response=reply(body)
   response.cookies.set(name,value,{httpOnly:true,path:'/',sameSite:'strict',maxAge,secure})
   return response
 }
 if(!origin||origin!==(secure?'https':'http')+'://'+req.headers.get('host')||!req.headers.get('content-type')?.startsWith('application/json'))return fail(403,'Use the academy website.')
 if(!['login','logout','me','assign','complete'].includes(action))return fail(404,'Unknown action.')
 if(Number(req.headers.get('content-length'))>6000)return fail(413,'Message too long.')
 const raw=await req.text()
 if(raw.length>6000)return fail(413,'Message too long.')
 let data
 try{data=JSON.parse(raw)}catch{return fail(400,'Invalid request.')}
 if(!data||typeof data!=='object')return fail(400,'Invalid request.')
 const previous=digest(req.cookies.get(name)?.value||'')
 const now=Math.floor(Date.now()/1000)
 try{
   const query=await connect()
   if(action==='logout'){
     await query('DELETE FROM academy_sessions WHERE digest=$1',[previous])
     return cookie({ok:true},'',0)
   }
   if(action==='login'){
     const email=String(data.email||'').trim().toLowerCase()
     const ip=req.headers.get('x-vercel-forwarded-for')||'local'
     const bucket=digest(ip+':'+Math.floor(now/60))
     await query('DELETE FROM academy_attempts WHERE expires<=$1',[now])
     const [rate]=await query('INSERT INTO academy_attempts(bucket,hits,expires) VALUES($1,1,$2) ON CONFLICT(bucket) DO UPDATE SET hits=academy_attempts.hits+1 RETURNING hits',[bucket,now+60])
     if(rate.hits>20)return fail(429,'Please wait a minute and try again.')
     const [user]=await query('SELECT id,role,salt,hash FROM users WHERE email=$1 AND id NOT IN (SELECT person FROM suspended_accounts)',[email])
     const candidate=await derive(String(data.password||''),user?.salt||token(),64)
     if(!user||!timingSafeEqual(user.hash,candidate)||user.role!==data.role)return fail(401,'Check your email, password and selected portal.')
     const secret=token()
     await query('DELETE FROM academy_sessions WHERE digest=$1 OR expires<=$2',[previous,now])
     await query('INSERT INTO academy_sessions(digest,person,expires) VALUES($1,$2,$3)',[digest(secret),user.id,now+ttl])
     return cookie({role:user.role},secret,ttl)
   }
   const [user]=await query('SELECT u.id,u.role,u.name,s.expires FROM users u JOIN academy_sessions s ON s.person=u.id WHERE s.digest=$1 AND s.expires>$2 AND u.id NOT IN (SELECT person FROM suspended_accounts)',[previous,now])
   if(!user)return fail(401,'Sign in to continue.')
   const teacher=user.role==='teacher'
   const students=teacher?await query("SELECT id,name FROM users WHERE role='student' AND teacher=$1 AND id NOT IN (SELECT person FROM suspended_accounts) ORDER BY name",[user.id]):[]
   if(action==='assign'){
     if(!teacher||!students.some(s=>s.id===data.student))return fail(403,'Choose a learner in your class.')
     const task=String(data.task||'').trim(),due=String(data.due||'')
     if(!task||task.length>500||!/^\d{4}-\d\d-\d\d$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due)return fail(400,'Check the assignment and date.')
     await query('INSERT INTO tasks(student,task,due) VALUES($1,$2,$3)',[data.student,task,due])
   }else if(action==='complete'){
     if(teacher||!Number.isInteger(data.id)||typeof data.done!=='boolean')return fail(403,'Task unavailable.')
     const changed=await query('UPDATE tasks SET done=$1 WHERE student=$2 AND id=$3 RETURNING id',[+data.done,user.id,data.id])
     if(!changed.length)return fail(403,'Task unavailable.')
   }
   const tasks=await query(`SELECT t.id,t.task,t.done,t.due,u.name FROM tasks t JOIN users u ON u.id=t.student WHERE ${teacher?'u.teacher':'u.id'}=$1 ORDER BY t.done,t.due,t.id DESC`,[user.id])
   const lessons=await query(`SELECT l.course,l.starts,l.minutes,l.state,l.meeting,u.name FROM lessons l JOIN users u ON u.id=l.${teacher?'student':'teacher'} WHERE l.${teacher?'teacher':'student'}=$1 AND l.state='Scheduled' AND l.starts>=$2 ORDER BY l.starts LIMIT 20`,[user.id,new Date(Date.now()-4*3600000).toISOString()])
   const {expires,...profile}=user
   return reply({user:profile,sessionMs:Math.max(0,Number(expires)*1000-Date.now()),students,tasks,lessons:lessons.filter(l=>Date.parse(l.starts)+l.minutes*60000>Date.now())})
 }catch(error){
   console.error('Portal database error',error.code||error.name)
   return fail(503,'Classroom unavailable. Please contact the academy.')
 }
}
