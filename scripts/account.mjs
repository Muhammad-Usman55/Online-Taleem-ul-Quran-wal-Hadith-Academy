import {connect,initialize,close,createUser} from '../lib/database.mjs'
import {site} from '../lib/site.mjs'
import {randomBytes} from 'node:crypto'
const [role,emailArg,name,teacherEmail]=process.argv.slice(2)
if(site.demo)throw Error('Set demo to false before provisioning the production database.')
try{
 const query=await connect()
 await initialize(query)
 if(role==='init')console.log('Portal schema ready.')
 else{
  const email=emailArg?.trim().toLowerCase()
  if(!['teacher','student'].includes(role)||!email?.includes('@')||!name?.trim())throw Error('Provide a role, email and full name.')
  const [teacher]=role==='student'?await query("SELECT id FROM users WHERE email=$1 AND role='teacher'",[teacherEmail?.trim().toLowerCase()||'']):[]
  if(role==='student'&&!teacher)throw Error('Add the teacher first and supply their email.')
  const password=randomBytes(18).toString('base64url')
  const id=await createUser(query,role,email,name,password,teacher?.id??null)
  if(!id)throw Error('Account already exists.')
  console.log('Account created. Share this password privately.\n'+password)
 }
}finally{await close()}
