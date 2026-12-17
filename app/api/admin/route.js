import {NextResponse} from 'next/server'
import {revalidatePath} from 'next/cache'
import {createHash,timingSafeEqual} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {connect,derive,token} from '../../../lib/database.mjs'
import {verify,field,emailAddress,password,reject,submitEnquiry,snapshot,mutate} from '../../../lib/office.mjs'

export const runtime='nodejs'
const ttl=4*60*60
const digest=value=>createHash('sha256').update(value).digest('hex')
const reply=(data,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const now=()=>Math.floor(Date.now()/1000)
function setupKey(host){
 if(process.env.ADMIN_SETUP_KEY)return process.env.ADMIN_SETUP_KEY.trim()
 if(!process.env.VERCEL&&!process.env.ACADEMY_SQLITE_PATH&&/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)){
  try{return readFileSync('.data/admin-setup.txt','utf8').trim()}catch{}
 }
 return ''
}
async function limit(q,req,action){
 const address=process.env.VERCEL?req.headers.get('x-vercel-forwarded-for')||'unknown':'local'
 const bucket=digest('office:'+action+':'+address+':'+Math.floor(now()/600))
 await q('DELETE FROM academy_attempts WHERE expires<=$1',[now()])
 const [rate]=await q('INSERT INTO academy_attempts(bucket,hits,expires) VALUES($1,1,$2) ON CONFLICT(bucket) DO UPDATE SET hits=academy_attempts.hits+1 RETURNING hits',[bucket,now()+600])
 if(rate.hits>12)reject('Too many requests. Please try again in ten minutes.',429)
}

export async function POST(req){
 try{
  const secure=process.env.VERCEL==='1'||req.nextUrl.protocol==='https:'
  const host=req.headers.get('host')
  if(!secure&&!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host))reject('HTTPS is required.',403)
  if(req.headers.get('origin')!==(secure?'https':'http')+'://'+host||req.headers.get('content-type')?.split(';')[0]!=='application/json')reject('Use the academy site.',403)
  if(Number(req.headers.get('content-length'))>36000)reject('Request too large.',413)
  const raw=await req.text()
  if(raw.length>14000)reject('Request too large.',413)
  let d
  try{d=JSON.parse(raw)}catch{reject('Invalid request.')}
  if(!d||typeof d!=='object'||Array.isArray(d))reject('Invalid request.')
  const {action}=d
  const q=await connect()
  const key=secure?'__Host-academy-office':'academy-office'
  const previous=digest(req.cookies.get(key)?.value||'')
  const updateSession=async (data,open)=>{
   const secret=open?token():''
   await q('DELETE FROM office_sessions WHERE digest=$1 OR expires<=$2',[previous,now()])
   if(open)await q('INSERT INTO office_sessions(digest,expires) VALUES($1,$2)',[digest(secret),now()+ttl])
   const res=reply(data)
   res.cookies.set(key,secret,{httpOnly:true,secure,sameSite:'strict',path:'/',maxAge:open?ttl:0})
   return res
  }
  if(action==='logout')return updateSession({signedIn:false},false)
  if(action==='submit'){
   await limit(q,req,action)
   await submitEnquiry(q,d)
   return reply({received:true},201)
  }
  const [owner]=await q('SELECT name,email,salt,hash FROM academy_owner WHERE id=1')
  if(!owner){
   const secret=setupKey(host)
   if(action==='check')return reply({setup:true,configured:secret.length>=32})
   if(action!=='setup')reject('Owner setup required.',401)
   await limit(q,req,action)
   if(secret.length<32||typeof d.key!=='string'||!timingSafeEqual(Buffer.from(digest(secret)),Buffer.from(digest(d.key.trim()))))reject('The setup code did not match.',403)
   const email=emailAddress(d.email),name=field(d.name,'name',90),salt=token()
   const hash=await derive(password(d.password),salt,64)
   const created=await q('INSERT INTO academy_owner(id,email,name,salt,hash) VALUES(1,$1,$2,$3,$4) ON CONFLICT(id) DO NOTHING RETURNING id',[email,name,salt,hash])
   if(!created.length)reject('An owner already exists. Sign in.',409)
   return updateSession(await snapshot(q,{name,email}),true)
  }
  if(action==='login'){
   await limit(q,req,action)
   await verify(owner.email===emailAddress(d.email)?owner:null,d.password)
   return updateSession(await snapshot(q,owner),true)
  }
  const [session]=await q('SELECT expires FROM office_sessions WHERE digest=$1 AND expires>$2',[previous,now()])
  if(!session){
   if(action==='check')return reply({signedIn:false})
   reject('Sign in to continue.',401)
  }
  if(action==='session')return reply({active:true})
  if(action!=='check'){
   const path=await mutate(q,action,d,owner)
   if(Array.isArray(path))path.forEach(p=>revalidatePath(p))
   else if(path)revalidatePath(path)
  }
  const data=await snapshot(q,owner)
  return action==='profile'&&d.password?updateSession(data,true):reply(data)
 }catch(error){
  if(error.publicError)return reply({error:error.message},error.status)
  if(error.code==='23505'||error.errcode===2067)return reply({error:'That email is already in use.'},409)
  if(error.code==='23503'||error.errcode===787)return reply({error:'Other records depend on this account. Reassign them or suspend access instead.'},409)
  console.error('Academy administration storage',error.code||error.name)
  return reply({error:'Academy storage unavailable. Check the database connection.'},503)
 }
}
