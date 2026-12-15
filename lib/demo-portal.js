// Isolated Vercel preview only. No credentials or sessions are sent to a server.
export async function demoPortal(action,data){
 const key='academy-demo-v1'
 const account=JSON.parse(sessionStorage.getItem(key)||'null')
 const teacher=account?.role==='teacher'
 if(action==='logout'){sessionStorage.removeItem(key);return {}}
 if(action==='login'){
   const {role,email,password}=data
   const sample=role==='teacher'?'Tutor-Demo-27':'Learn-Demo-27'
   if(!['student','teacher'].includes(role)||email!==role+'@example.test'||password!==sample)throw Error('Select Use demo account to preview this portal.')
   sessionStorage.setItem(key,JSON.stringify({role,expires:Date.now()+14400000}))
   return {role}
 }
 if(!account||account.expires<Date.now())throw Object.assign(Error('Sign in to continue.'),{signedOut:true})
 const tasks=JSON.parse(localStorage.getItem(key)||'null')||[{id:1,task:'Practise the three short vowels.',name:'Ali · Demo',due:new Date(Date.now()+86400000).toISOString().slice(0,10),done:false}]
 if(action==='assign'&&teacher){
   tasks.unshift({id:Date.now(),task:data.task.trim(),due:data.due,name:'Ali · Demo',done:false})
 }else if(action==='complete'&&!teacher){
   const task=tasks.find(t=>t.id===data.id)
   if(task)task.done=data.done
 }
 localStorage.setItem(key,JSON.stringify(tasks))
 return {user:{role:account.role,name:teacher?'Amina · Demo':'Ali · Demo'},students:teacher?[{name:'Ali · Demo',id:1}]:[],tasks}
}
