import Link from 'next/link'
import {Icon} from './Brand'

const captions={
  'noorani-qaida':'Letters and vowel marks',
  'quran-tajweed':'Pronunciation and pauses',
  'quran-memorization':'Hifz and daily revision',
  'hadees-islamic-studies':'Faith and everyday practice',
  'tafseer':'Understand the verses',
  'arabic-language':'Everyday Arabic',
  'quranic-arabic':'Vocabulary and grammar',
  'advanced-tajweed':'Refine your recitation',
  'ten-qiraat':'Study the ten readings',
  'ijazah':'Guided assessment',
  'islamic-studies-kids':'Manners, duas and stories',
  'ramadan-kids':'A family learning plan',

  'read-quran':'All 114 surahs and 30 Juz',
  'blog':'Practical guides and notes',
  'about':'Meet the academy',
  'female-teachers':'Request a female teacher',
  'kids':'Learning for young readers',
  'free-resources':'Reading and home practice',
  'programmes':'Explore our programmes',
  'testimonials':'Share your experience',
  'sponsorship':'Help a learner study',
  'ramadan-giving':'Community support',
  'faqs':'Answers for families',
  'contact':'Message the academy'
}

export default function MenuGrid({id,courses,items,open}){
  const icons=courses?'/assets/course-icons.svg':'/assets/resource-icons.svg'
  const all=courses?'courses':'sitemap'
  return (
    <div className="menu-panel" id={id} hidden={!open}>
      <div className="menu-heading">
        <strong>{courses?'Explore courses':'Learning & community'}</strong>
        <Link href={'/'+all} prefetch={false}>{courses?'All courses':'All pages'} <Icon name="arrow"/></Link>
      </div>
      <div className="menu-grid">
        {items.filter(([slug])=>slug!==all).map(([slug,name])=>{
          const caption=captions[slug]
          return (
            <Link key={slug} href={'/'+slug} prefetch={false}>
              <span className="menu-art" aria-hidden="true">
                {caption?<svg className="menu-symbol" viewBox="0 0 32 32">
                  <use href={`${icons}#${slug}`}/>
                </svg>:<Icon name="book"/>}
              </span>
              <span>{name}{caption&&<small>{caption}</small>}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
