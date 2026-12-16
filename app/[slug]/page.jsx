import {notFound} from 'next/navigation'
import {publicPage} from '../../lib/publishing.mjs'
import {pages} from '../../lib/catalog.mjs'
import {metadataFor} from '../../lib/metadata.mjs'
import AcademyPage from '../../components/AcademyPage'
import PageTools from '../../components/PageTools'

export const dynamicParams=false
export function generateStaticParams(){
 return Array.from(pages.keys()).filter(slug=>slug!=='index'&&slug!=='404').map(slug=>({slug}))
}
export async function generateMetadata({params}){
 return metadataFor(await publicPage((await params).slug))
}
export default async function Page({params}){
 const {slug}=await params
 const page=await publicPage(slug)
 if(!page||slug==='404'||slug==='index') notFound()
 return <><AcademyPage page={page}/><PageTools slug={page.slug}/></>
}
