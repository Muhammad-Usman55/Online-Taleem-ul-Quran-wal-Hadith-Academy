import postgres from 'postgres'

export const tables=[
 'users','tasks','academy_sessions','academy_owner','office_sessions','suspended_accounts',
 'lessons','invoices','enquiries','tuition','page_edits','academy_attempts'
]

// The shared pooler can change backends between statements. Qualify the fixed
// application table names rather than relying on a session-level search_path.
const relation=new RegExp('\\b(FROM|JOIN|INTO|UPDATE)\\s+('+tables.join('|')+')\\b','gi')
export function academySQL(sql){
 return sql.replace(relation,'$1 academy.$2')
}

export function hostedSupabase(url){
 return url?.hostname.endsWith('.pooler.supabase.com')||/^db\.[a-z0-9-]+\.supabase\.co$/.test(url?.hostname)
}

const generic=process.env.DATABASE_URL||process.env.POSTGRES_URL
export const supabaseURL=process.env.SUPABASE_DB_URL?.trim()||
 (generic&&URL.canParse(generic)&&hostedSupabase(new URL(generic))?generic:'')

export function supabasePool(){
 if(!supabaseURL||!URL.canParse(supabaseURL))throw Error('Set SUPABASE_DB_URL to the PostgreSQL connection URI.')
 const url=new URL(supabaseURL)
 const local=!process.env.VERCEL&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)
 if(!/^postgres(ql)?:$/.test(url.protocol)||(!local&&!hostedSupabase(url))||
    !url.username||!url.password||url.hash||/YOUR[-_]PASSWORD|YOUR-DATABASE-PASSWORD/i.test(url.password)){
   throw Error('Check the Supabase PostgreSQL URI and URL-encoded password.')
 }
 const ca=process.env.SUPABASE_DB_CA?.replaceAll('\\n','\n')
 // Pass explicit options so URI flags cannot override TLS or pooler settings.
 return postgres({
   host:url.hostname.replace(/^\[|\]$/g,''),port:Number(url.port||5432),
   database:decodeURIComponent(url.pathname.slice(1))||'postgres',
   username:decodeURIComponent(url.username),password:decodeURIComponent(url.password),
   ssl:local?false:{rejectUnauthorized:true,...(ca?{ca}:{})},
   max:2,prepare:false,connect_timeout:8,idle_timeout:15
 })
}
