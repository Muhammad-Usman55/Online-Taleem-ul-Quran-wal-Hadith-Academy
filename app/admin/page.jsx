import Office from './Office'
import {Brand} from '../../components/Brand'
import {brand} from '../../lib/site.mjs'
import './office.css'

export const metadata={title:'Academy administration | '+brand.name,robots:{index:false,follow:false}}

export default function Admin(){
 return <Office identity={<Brand brand={brand} admin/>}/>
}
