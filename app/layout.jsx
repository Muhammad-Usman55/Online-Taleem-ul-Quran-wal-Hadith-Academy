import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import SiteFrame from '../components/SiteFrame'
import Header from '../components/Header'
import Footer from '../components/Footer'
import {base,brand,site} from '../lib/site.mjs'
import {explore,portals} from '../lib/catalog.mjs'
import {imageHints} from '../lib/photos.mjs'
import './globals.css'

export const metadata={metadataBase:new URL(base),icons:{icon:'/assets/mark.svg'}}
export const viewport={themeColor:'#fcfaf3',width:'device-width',initialScale:1}
const symbols=readFileSync(join(process.cwd(),'source/icons.svg'),'utf8')
export default function RootLayout({children}){
 return <html lang="en" data-scroll-behavior="smooth"><head>
  <link rel="preload" href="/assets/fonts/source-serif-4-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
  <link rel="preload" href="/assets/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/>
 </head>
 <body id="top">
  <a className="skip" href="#main">Skip to content</a>
  <div aria-hidden="true" dangerouslySetInnerHTML={{__html:symbols}}/>
  <SiteFrame imageHints={imageHints} top={<Header brand={brand} courses={site.courses.map(c=>[c.slug,c.name])} resources={explore} accounts={portals}/>} bottom={<Footer/>}>
  {children}
  </SiteFrame>
 </body></html>
}
