export default function school({courses,action,arrow,label,button,esc,site,read,faqList,questions,photo}){
 const levels=[
  ['I’m new to Arabic','Can you read the letters out of order?','With the alphabet in front of you, point to three letters at random. If you can name them but get stuck when they join, bring that exact row to class. Your teacher can start there.','Practise recognising a letter in different positions, then read short words with vowel marks.'],
  ['I can read words','Where does your reading slow down?','Pick two lines you haven’t memorised. If you can join the letters but rush long vowels or hesitate between words, ask the teacher to listen to those two lines.','Practise the sound in one word, put it back in the phrase and try the same rule on a different line.'],
  ['I want to memorise','How much can you recall the next day?','Choose a familiar passage. Read it without looking and note where you need a prompt. Bring that list to a Hifz lesson so the teacher can balance new lines with revision.','A lesson pairs a small new passage with a recent one and an older one. Reduce new work if the older passages need more help.'],
  ['I’m learning about Islam','Which daily practice would you like to understand?','Choose a dua you already hear at home. Bring a question about its words or when to use it. For a younger child, a parent can describe a recent situation at home.','Work through the meaning with a teacher, then explain it in your own words using a daily example.']
 ]
 const beginner=levels.map(([goal,q,example,practice],i)=>`<details name="starting-level"${i===0?' open':''}>
   <summary>${goal}<span aria-hidden="true"></span></summary>
   <div><h3>${q}</h3><p>${example}</p><p>${practice}</p>${action(courses[i].slug+'.html',courses[i].name+' course')}</div>
 </details>`).join('\n')
 const quran=read('source/quran-uthmani.txt')
 const opening=quran.split(/\r?\n/).filter(line=>line.startsWith('1|')).map(line=>line.split('|')[2])
 if(opening.length!==7)throw Error('Check Al-Fatihah source')
 const homepage=`
 <section id="read-along" aria-label="Surah Al-Fatihah in Arabic" hidden>
  <!--
${quran.slice(quran.indexOf('# PLEASE'))}
  -->
  <div class="wrap">
   <div class="recital-heading"><h2>Surah Al-Fatihah</h2><button class="text-link" id="close-reading" type="button">Close reading ×</button></div>
   <ol dir="rtl" lang="ar">${opening.map((line,i)=>`<li><span>${esc(line)}</span> <bdi>${'١٢٣٤٥٦٧'[i]}</bdi></li>`).join('')}</ol>
   <div class="recital-heading"><p>Quran text from <a href="https://tanzil.net/" rel="noopener" target="_blank">Tanzil</a> · <a href="https://tanzil.net/docs/text_license" rel="noopener" target="_blank">Licence</a></p>${action('juz-01.html#v1-1','Open full reader')}</div>
  </div>
 </section>
 <section class="wrap block level" id="course-guide">
 <div>${label('Course guide')}<h2>Where should<br> you start?</h2>
 <p>A child may know Al-Fatihah by heart and still need help reading the letters. Choose the description closest to what you or your child can do today.</p>
 ${action('courses.html','See all '+courses.length+' courses')}</div>
 <div class="level-choices">${beginner}</div>
 </section>
 <section class="demo-lesson"><div class="wrap block">
 <div class="sample-page">
  <span>From a Noorani Qaida lesson</span>
  <p id="sound-question">Which one says “bi”?</p>
  <div class="sound-choices" dir="rtl" role="group" aria-labelledby="sound-question">
   <button type="button" data-sound="ba" lang="ar" aria-pressed="false">بَ</button>
   <button type="button" data-sound="bi" lang="ar" aria-pressed="false">بِ</button>
   <button type="button" data-sound="bu" lang="ar" aria-pressed="false">بُ</button>
  </div>
  <div class="sound-answer interactive" role="status">Select a letter to check your answer.</div>
  <noscript>The middle letter says “bi”. Look for the small stroke below the dot.</noscript>
 </div>
 <div>${label('Inside a lesson')}<h2>One letter, three sounds</h2>
 <p>What happens when a child reads a whole row from memory? A teacher might cover the other letters, point to one and ask for its sound. A pause tells the teacher where to spend the next few minutes.</p>
 <p>Try it with the letter <em>baa</em>. The shape of the letter stays the same. Watch the small mark above or below it as the vowel changes.</p>
 ${action('study-a-child-s-first-noorani-qaida.html','A five-minute activity for parents')}</div></div>
 </section>
 <section class="wrap block local-story">
 ${photo('story','A copy of the Quran resting on a carved wooden stand')}
 <div>${label(esc(site.city))}<h2>Meet ${esc(site.name)}</h2>
 <p>Our online Quran academy teaches children and adults one to one. In your first call, bring the last page you studied, even if it’s been years. If you’re beginning today, tell us which letters look familiar.</p>
 <p>Parents can sit in for the first lesson. Ask the teacher to show you one word to revisit and how to prompt your child without giving away the answer.</p>
 <div class="route-links">${action('teachers.html','Choosing a teacher')}${action('female-teachers.html','Request a female teacher')}</div>
 </div></section>
 <section class="family-help"><div class="wrap block">
 <div>${label('Planning your week')}<h2>How often should you meet?</h2>
 <p>For a new reader, try two short lessons with a day or two of practice in between. A Monday and Thursday class leaves Tuesday for repeating the lesson and Wednesday for trying a new line.</p>
 <p>For Hifz, count the time you need to revise older passages before you add another lesson.</p>
 ${action('admissions.html','Compare all plans and annual fees')}</div>
 <div class="fee-preview interactive">
 <h3>Estimate your monthly fee</h3>
 <p>${site.demo?'Sample fees for one learner. Confirm the current rate with the academy.':'For one learner in a private online class.'}</p>
 <div class="fee-options">
 <label>Classes per week<select id="frequency">${site.fees.map(f=>`<option data-fees="${esc(JSON.stringify(f.rates))}" value="${f.classes}">${f.classes} classes</option>`).join('')}</select></label>
 <label>Lesson length<select id="lesson-length"><option value="30">30 minutes</option><option value="60">60 minutes</option></select></label>
 </div>
 <div class="fee-total">
 <label>Currency<select id="unit">${Object.keys(site.fees[0].rates).map(c=>`<option>${c}</option>`).join('')}</select></label>
 <output for="frequency lesson-length unit" aria-live="polite"></output>
 </div>
 ${action('contact.html','Ask about this schedule')}
 </div></div></section>
 <section class="wrap block split" id="faqs"><div>${label('Before you enrol')}<h2>Questions from families</h2>${action('faqs.html','All questions')}</div><div>${faqList([questions[0][1][1],questions[0][1][2],questions[1][1][0],questions[1][1][2],questions[2][1][0]])}</div></section>
 <section id="contact" class="center"><h2>Bring one question to your trial</h2><p>Ask us to listen to a few lines or help you choose a first lesson.</p>${button('free-trial.html','Request a free trial')}</section>`
 const groups=[
  ['Reading & memorisation',[0,1,2,7],'Try reading a line you have never memorised. If you pause to join letters, start with Qaida. If you can read the line but need help with the sounds, look at Tajweed. For Hifz, bring a passage you can already recite accurately.'],
  ['Arabic & understanding',[5,6,4,3],'For everyday conversation, try Arabic Language. To understand how a sentence in a surah works, start with Quranic Arabic. Tafseer explores a passage in context, while Islamic Studies connects teachings to daily life.'],
  ['Children & families',[10,11],'Choose Islamic Studies for stories, duas and everyday manners throughout the year. For a shorter routine around iftar, school and family visits, explore Ramadan for Kids.'],
  ['Advanced recitation',[8,9],'Ten Qira’at focuses on transmitted readings. Ijazah Preparation helps you organise previous study and prepare for assessment. Ask about the supervising teacher and the narration you want to study.']
 ]
 const catalogue=groups.map(([title,ids,guide])=>`<section class="course-set"><div><h2>${title}</h2><p>${guide}</p></div><div>${ids.map(n=>{
 const c=courses[n]
 return `<a href="${c.slug}.html"><div><h3>${esc(c.name)}</h3><span>${esc(c.level)}</span></div><p>${esc(c.summary)}</p>${arrow}</a>`
 }).join('')}</div></section>`).join('')
 return {homepage,catalogue}
}
