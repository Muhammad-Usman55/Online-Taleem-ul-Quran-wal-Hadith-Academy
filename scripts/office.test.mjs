import assert from 'node:assert/strict'
import test from 'node:test'

// This file runs in a separate Node test process. Never use the site's database.
for(const key of ['VERCEL','SUPABASE_DB_URL','DATABASE_URL','POSTGRES_URL'])delete process.env[key]
process.env.ACADEMY_SQLITE_PATH=':memory:'
const {connect,useLocal}=await import('../lib/database.mjs')
assert(useLocal)
const {mutate}=await import('../lib/office.mjs')
const {editorialPages,publicPage}=await import('../lib/publishing.mjs')
const q=await connect()
const save=(action,fields)=>mutate(q,action,fields)

test('Reassignment preserves class history and cannot interrupt a lesson',async()=>{
 const people=[]
 for(const role of ['teacher','teacher','student']){
  const email=role+people.length+'@example.test'
  await save('person',{name:role,email,password:'temporary-test-password',role,teacher:people[0]})
  people.push((await q('SELECT id FROM users WHERE email=$1',[email]))[0].id)
 }
 const [first,second,student]=people
 const lesson={student,course:editorialPages([]).find(p=>p.course).name,
  starts:new Date(Date.now()-5*60000).toISOString(),minutes:30,state:'Scheduled'}
 await save('lesson',lesson)
 const [{id}]=await q('SELECT id FROM lessons')
 const change=()=>save('person',{id:student,name:'Student',role:'student',email:'student2@example.test',teacher:second})
 await assert.rejects(change,/current and upcoming/)
 await save('access',{id:first,active:false})
 await save('lesson',{...lesson,id,state:'Cancelled'})
 await change()
 await save('lesson',{...lesson,id,state:'Cancelled',notes:'Follow up'})
 assert.equal((await q('SELECT teacher FROM lessons'))[0].teacher,first)
 await save('lesson',{...lesson,id,starts:new Date(Date.now()+3600000).toISOString()})
 assert.equal((await q('SELECT teacher FROM lessons'))[0].teacher,second)
})

test('Published SEO changes also reach structured data',async()=>{
 const page=editorialPages([]).find(p=>p.slug==='teachers')
 const title='Our teachers & tutors'
 await save('publish',{...page,title,body:'Practice <reading>'})
 const updated=await publicPage(page.slug)
 assert.equal(updated.title,title)
 assert.equal(updated.schema.name,title)
 assert.match(updated.html,/Practice &lt;reading&gt;/)
 await save('restore',page)
 assert.equal((await publicPage(page.slug)).title,page.title)
})
