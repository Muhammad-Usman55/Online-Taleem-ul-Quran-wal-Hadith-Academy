import {base,allowIndex} from '../lib/site.mjs'
export const dynamic='force-static'
export default function robots(){
 return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/admin']},...(allowIndex?{sitemap:base+'sitemap.xml'}:{})}
}
