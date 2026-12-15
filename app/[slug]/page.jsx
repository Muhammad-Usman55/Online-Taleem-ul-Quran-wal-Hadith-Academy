import {notFound} from 'next/navigation'
import {pages} from '../../lib/catalog.mjs'
import {metadataFor} from '../../lib/metadata.mjs'
import AcademyPage from '../../components/AcademyPage'

export const dynamicParams=false
export function generateStaticParams(){
 return Array.from(pages.keys()).filter(slug=>slug!=='index'&&slug!=='404').map(slug=>({slug}))
}
export async function generateMetadata({params}){
 return metadataFor(pages.get((await params).slug))
}
export default async function Page({params}){
 const {slug}=await params
 const page=pages.get(slug)
 if(!page||slug==='404'||slug==='index') notFound()
 return <AcademyPage page={page}/>
}
