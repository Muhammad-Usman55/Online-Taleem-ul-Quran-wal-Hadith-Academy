import {base,allowIndex} from '../lib/site.mjs'
export const dynamic='force-static'
export default function robots(){
 return {rules:{userAgent:'*',allow:'/',disallow:'/api/'},...(allowIndex?{sitemap:base+'sitemap.xml'}:{})}
}
