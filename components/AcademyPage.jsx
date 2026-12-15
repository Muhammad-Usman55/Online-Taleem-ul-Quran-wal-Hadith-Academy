import PageTools from './PageTools'
import {browserDemo} from '../lib/site.mjs'

export default function AcademyPage({page,children}){
 const schema=JSON.stringify(page.schema).replaceAll('<','\\u003c')
 return <>
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:schema}} />
   {children}
   <div className="page-sections" key={page.slug} dangerouslySetInnerHTML={{__html:page.html}}/>
   <PageTools slug={page.slug} browserDemo={browserDemo}/>
 </>
}
