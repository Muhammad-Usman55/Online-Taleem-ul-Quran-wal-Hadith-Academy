import {pages} from '../lib/catalog.mjs'
export const dynamic='force-static'
export default function sitemap(){
 return [...pages.values()].filter(p=>p.indexable).map(p=>({url:p.url}))
}
