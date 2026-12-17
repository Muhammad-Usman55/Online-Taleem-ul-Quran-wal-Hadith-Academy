import {leadPhotos,courseArt} from '../lib/photos.mjs'
import Link from 'next/link'
import {site} from '../lib/site.mjs'
import {Icon} from './Brand'
import Recitation from './Recitation'

const lessonImage = {
  ...leadPhotos.index,
  width: 1536,
  height: 1024
}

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
            <div className="course-art" aria-hidden="true">
              <img {...courseArt} alt="" width={1152} height={1152} fetchPriority="low"/>
            </div>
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
        <Link className="btn outline" href="/courses" prefetch={false}>View all {site.courses.length} courses <Icon name="arrow"/></Link>
        <a href="#course-guide" className="text-link">Help me choose <Icon name="chevron"/></a>
      </div>
    </section>
  )
}

export default function Hero({intro}) {
  return (
    <>
      <section className="opening" aria-labelledby="title">
        <div className="wrap opening-text">
          <p className="eyeline"><Icon name="star"/>Online Quran Academy</p>
          <img {...lessonImage} className="lesson-backdrop" alt="" fetchPriority="high"/>
          <h1 id="title">Learn the Quran<br/>with <em>Confidence
            <svg viewBox="0 0 360 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 16 Q157 -10 356 13 Q364 15 356 17 Q182 3 4 20 Q-3 20 3 16Z"/>
            </svg>
          </em></h1>
          <p className="intro">{intro}</p>
          <div className="actions">
            <Link className="btn primary" href="/free-trial" prefetch={false}>Start a free trial <Icon name="arrow"/></Link>
            <a className="btn outline" href="#courses"><Icon name="book"/>Explore courses</a>
          </div>
        </div>
        <img {...lessonImage} className="lesson-photo" alt="A young learner wearing headphones and following the Quran during an online class" fetchPriority="high"/>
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
