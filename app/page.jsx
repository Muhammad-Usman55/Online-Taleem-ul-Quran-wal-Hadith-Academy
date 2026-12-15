import {pages} from '../lib/catalog.mjs'
import {metadataFor} from '../lib/metadata.mjs'
import AcademyPage from '../components/AcademyPage'
import Hero from '../components/Hero'

const home=pages.get('index')
export const metadata=metadataFor(home)
export default function Home(){
 return <AcademyPage page={home}><Hero/></AcademyPage>
}
