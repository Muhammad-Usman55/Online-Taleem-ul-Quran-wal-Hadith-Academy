import {Brand,Icon,MenuLinks} from './Brand'
import FooterGroup from './FooterGroup'
import {legal,portals} from '../lib/catalog.mjs'
import {brand,site,phone,displayPhone} from '../lib/site.mjs'

const groups = [
  ['Courses', [
    ['courses','All courses'], ['noorani-qaida','Noorani Qaida'],
    ['quran-tajweed','Quran with Tajweed'], ['quran-memorization','Hifz'],
    ['tafseer','Tafseer'], ['arabic-language','Arabic language']
  ]],
  ['For families', [
    ['kids','Classes for kids'], ['teachers','Our teachers'],
    ['female-teachers','Female tutors'], ['programmes','Summer & local classes'],
    ['admissions','Pricing & fees'], ['free-trial','Request a free trial']
  ]],
  ['Resources', [
    ['read-quran','Read the Quran'], ['blog','Study blog'],
    ['free-resources','Free resources'], ['faqs','Common questions'],
    ['sponsorship','Sponsor a student'], ['ramadan-giving','Ramadan giving']
  ]],
  ['Academy', [
    ['about','About us'], ['contact','Contact us'], ...portals,
    ['testimonials','Student feedback'], ['sitemap','All pages'], ['admin','Admin login']
  ]]
]

export default function Footer(){
  return (
    <footer className="site-end">
      <div className="wrap footer-main">
        <div className="footer-identity">
          <Brand brand={brand}/>
          <p>One-to-one online Quran, Arabic and Islamic studies classes for children and adults.</p>
          <div className="footer-details">
            <span className="footer-location">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              {site.city}
            </span>
            {phone&&<a className="footer-phone" href={'tel:'+phone} aria-label={'Call '+displayPhone}><Icon name="phone"/>{displayPhone}</a>}
          </div>
          <div className="footer-social">
            <a href={'https://www.facebook.com/'+site.facebook} target="_blank" rel="noopener">
              <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M24 12a12 12 0 1 0-13.9 11.85v-8.39h-3V12h3V9.36c0-3 1.8-4.67 4.54-4.67 1.32 0 2.69.24 2.69.24v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.46h-2.79v8.39A12 12 0 0 0 24 12Z"/>
              </svg>
              Facebook
            </a>
            <a href={'https://m.me/'+site.facebook} target="_blank" rel="noopener">
              <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path fillRule="evenodd" d="M12 1C5.55 1 1 5.55 1 11.7c0 3.4 1.4 6.23 3.75 8.15L5 23.5l3.6-1.9c1.04.32 2.19.5 3.4.5 6.45 0 11-4.54 11-10.54C23 5.55 18.45 1 12 1Zm-7 14 5.85-6.28 3.05 2.34L19 8.3l-5.63 6.37-3.15-2.4L5 15Z"/>
              </svg>
              Messenger
            </a>
            {site.whatsapp&&<a href={'https://wa.me/'+site.whatsapp} target="_blank" rel="noopener"><Icon name="whatsapp"/>WhatsApp</a>}
          </div>
        </div>
        <nav aria-label="Footer" className="footer-links">
          {groups.map(([title,items])=>(
            <FooterGroup title={title} key={title}><MenuLinks items={items}/></FooterGroup>
          ))}
        </nav>
      </div>
      <div className="wrap footer-bottom">
        <small>© {new Date().getFullYear()} {site.name}</small>
        <nav aria-label="Policies"><MenuLinks items={legal}/></nav>
        <a href="#top" aria-label="Back to top" className="back-to-top"><Icon name="arrow"/></a>
      </div>
    </footer>
  )
}
