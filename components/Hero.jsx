import Image from 'next/image'
import Link from 'next/link'
import {site} from '../lib/site.mjs'
import {Icon} from './Brand'
import Recitation from './Recitation'

const benefits = [
  ['screen', 'Live online classes', 'One-to-one teaching'],
  ['people', 'Kids & adults', 'All reading levels'],
  ['time', 'Flexible timings', 'Choose your schedule'],
  ['globe', 'Learn anywhere', 'Study from home']
]

function FeaturedCourses() {
  return (
    <section className="wrap featured-courses" id="courses" aria-labelledby="featured-title">
      <div className="center">
        <p className="label">Our courses</p>
        <h2 id="featured-title">What would you like to learn?</h2>
      </div>
      <div className="cards">
        {site.courses.slice(0,4).map(course => (
          <article key={course.slug}>
            <div className="course-art" aria-hidden="true"/>
            <h3>{course.name}</h3>
            <p>{course.summary}</p>
            <Link className="text-link" href={'/'+course.slug} prefetch={false}
              aria-label={'View '+course.name+' course details'}>
              Course details <Icon name="arrow"/>
            </Link>
          </article>
        ))}
      </div>
      <div className="course-paths">
        <Link className="btn outline" href="/courses">View all {site.courses.length} courses <Icon name="arrow"/></Link>
        <a href="#course-guide" className="text-link">Help me choose <Icon name="chevron"/></a>
      </div>
    </section>
  )
}

export default function Hero() {
  return (
    <>
      <section className="opening" aria-labelledby="title">
        <div className="wrap opening-text">
          <p className="eyeline"><Icon name="star"/>Online Quran Academy</p>
          <h1 id="title">Learn the Quran<br/>with <em>Confidence
            <svg viewBox="0 0 360 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 16 Q157 -10 356 13 Q364 15 356 17 Q182 3 4 20 Q-3 20 3 16Z"/>
            </svg>
          </em></h1>
          <p className="intro">Live online Quran classes for kids and adults. From your first Arabic letters to reciting with Tajweed, learn at your own pace with a dedicated teacher.</p>
          <div className="actions">
            <Link className="btn primary" href="/free-trial">Start a free trial <Icon name="arrow"/></Link>
            <a className="btn outline" href="#courses"><Icon name="book"/>Explore courses</a>
          </div>
        </div>
        <Image className="lesson-photo" src="/assets/online-quran-lesson-1536.jpg" alt="A young learner wearing headphones and following the Quran during an online class"
          width={1536} height={1024} sizes="(max-width:740px) 117vw, (min-width:1800px) 65vw, 69vw" preload/>
      </section>
      <section className="benefits" aria-label="How our lessons work">
        <ul className="wrap">
          {benefits.map(([icon,title,description])=>(
            <li key={icon}><span><Icon name={icon}/></span><div><strong>{title}</strong>{description}</div></li>
          ))}
        </ul>
      </section>
      <FeaturedCourses/>
      <Recitation/>
    </>
  )
}
