import settings from '../academy.json' with {type:'json'}

export const site=settings
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
const address = process.env.SITE_URL || site.domain || (host ? 'https://'+host : 'http://localhost:3000')
export const base=new URL(address).origin+'/'
export const allowIndex=process.env.VERCEL_ENV!=='preview' && !site.demo && base.startsWith('https://')
export const browserDemo=site.demo && Boolean(process.env.VERCEL || process.env.BROWSER_DEMO==='1')
