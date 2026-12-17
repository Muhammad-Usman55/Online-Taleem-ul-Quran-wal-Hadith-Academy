import {readFile} from 'node:fs/promises'
import {supabasePool,supabaseURL,tables} from '../lib/supabase.mjs'

const action=process.argv[2]
const migration=new URL('../supabase/migrations/20261217000100_academy.sql',import.meta.url)

async function verify(sql){
 const rows=await sql`
   SELECT c.relname AS name, c.relrowsecurity AS secured,
          has_schema_privilege('anon',n.oid,'USAGE') OR
          has_schema_privilege('authenticated',n.oid,'USAGE') AS exposed,
          has_table_privilege(current_user,c.oid,'SELECT') AND
          has_table_privilege(current_user,c.oid,'INSERT') AND
          has_table_privilege(current_user,c.oid,'UPDATE') AND
          has_table_privilege(current_user,c.oid,'DELETE') AS writable
   FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
   WHERE n.nspname='academy' AND c.relkind='r'`
 for(const name of tables){
   const row=rows.find(item=>item.name===name)
   if(!row||!row.secured||row.exposed||!row.writable)throw Error('SCHEMA')
 }
 // Verify the server role can access portal and CMS data without printing it.
 await sql`SELECT id,hash FROM academy.academy_owner LIMIT 0`
 await sql`SELECT id,role,teacher FROM academy.users LIMIT 0`
 await sql`SELECT slug,body FROM academy.page_edits LIMIT 0`
}

let pool
try{
 if(!['setup','check'].includes(action))throw Error('ACTION')
 if(!supabaseURL)throw Error('MISSING')
 pool=supabasePool()
 if(action==='setup'){
   const ddl=await readFile(migration,'utf8')
   await pool.begin(async sql=>{
     await sql`SELECT pg_advisory_xact_lock(28173,1201)`
     const [existing]=await sql`SELECT to_regnamespace('academy') IS NOT NULL AS found`
     if(!existing.found){
       const [legacy]=await sql`SELECT to_regclass('public.academy_owner') IS NOT NULL AS found`
       if(legacy.found)throw Error('LEGACY')
       await sql.unsafe(ddl)
     }
     await verify(sql)
   })
 }else await verify(pool)
 console.log('Connected. Verified all '+tables.length+' private academy tables and row security.')
}catch(error){
 const messages={
   MISSING:'Set SUPABASE_DB_URL in .env.local first.',
   ACTION:'Use npm run supabase:setup or npm run supabase:check.',
   LEGACY:'Existing public academy tables detected. Review existing data before migrating.',
   SCHEMA:'The academy schema is missing, incomplete or has unexpected permissions. Check the migration and database role.'
 }
 const codes={
   '28P01':'Check the database password and URL encoding.',
   '42501':'The database role lacks required permissions.',
   ENOTFOUND:'Check the pooler hostname and DNS.',
   ECONNREFUSED:'The database refused the connection.',
   CONNECT_TIMEOUT:'Database connection timed out.',
   SELF_SIGNED_CERT_IN_CHAIN:'Use the Supabase pooler or configure SUPABASE_DB_CA.'
 }
 console.error(messages[error.message]||codes[error.code]||'Supabase connection failed. Check the PostgreSQL URI, TLS and project status.')
 process.exitCode=1
}finally{
 await pool?.end({timeout:2})
}
