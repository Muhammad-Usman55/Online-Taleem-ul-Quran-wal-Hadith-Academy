import settings from '../academy.json' with {type:'json'}

export const site=settings
export const brand={name:site.name,shortName:site.shortName,subtitle:site.name.slice(site.shortName.length).trim()}
export const phone=site.whatsapp?'+'+site.whatsapp:''
export const displayPhone=phone.replace(/^(\+92)(3\d{2})(\d{7})$/, '$1 $2 $3')
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
const address = process.env.SITE_URL || site.domain || (host ? 'https://'+host : 'http://localhost:3000')
export const base=new URL(address).origin+'/'
export const allowIndex=process.env.VERCEL_ENV!=='preview' && !site.demo && base.startsWith('https://')
