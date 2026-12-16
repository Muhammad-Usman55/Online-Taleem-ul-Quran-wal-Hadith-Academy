import {publicPage} from '../lib/publishing.mjs'
import {metadataFor} from '../lib/metadata.mjs'
import AcademyPage from '../components/AcademyPage'
import Hero from '../components/Hero'
import HomeTools from '../components/HomeTools'

export async function generateMetadata(){
 return metadataFor(await publicPage('index'))
}
export default async function Home(){
 const home=await publicPage('index')
 return <>
  <AcademyPage page={home}><Hero intro={home.intro}/></AcademyPage>
  <HomeTools/>
 </>
}
