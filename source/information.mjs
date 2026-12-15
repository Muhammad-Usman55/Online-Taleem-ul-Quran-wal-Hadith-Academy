import {programmeTools} from './programmes.mjs'
export default function information({site,esc,feature,action,page,button,callToAction,links,label,courses}){
 const {pathwaysFor,directory,planner,worksheet}=programmeTools({action,label,courses,esc})
 const data=[
 ['teachers','Online Quran Teachers','Tutors','Find a teacher who understands what you want to improve. Use a short reading sample to discuss level, lesson language and availability.',8,'For a first reading lesson','Bring one line you know well and another you find difficult. Ask your tutor to demonstrate one correction and listen as you try again.','For advanced study','Tell us which narration you study and how far you have read. Ask about supervision, qualifications and the language used for feedback.'],
 ['female-teachers','Female Quran Teachers','Tutor preferences','Women, girls and families can request a female teacher for live lessons. We’ll confirm availability for your course and time zone.',5,'Your preferences','Include your preferred language and two suitable times in the first message. A parent can make the enquiry for a young learner.','During the trial','Ask about the teaching method, whether you can continue with the same tutor and how to review between calls.'],
 ['kids','Quran Classes for Kids','For parents','Help a young learner progress from recognising letters to reading short passages. Begin with an activity that fits their attention span.',10,'Find a starting point','Let your child point to a few letters. If they already join sounds, bring a short passage they can read aloud to the teacher.','Stay involved','A parent or guardian can help with the first call. Write down the two words to revisit, then give the child a chance to show what they learned.'],
 ['uk','Quran Classes in the UK','United Kingdom','Choose an after-school, evening or weekend lesson in UK local time. Let us know whether you want to keep the same time when the clocks change.',1,'A weekday option','A 30-minute reading lesson after school can be followed by a short review the next morning. Ask us about availability before arranging other activities.','Plan in pounds','Select GBP on the fees page. Compare monthly and annual plans and confirm any changes over term breaks.'],
 ['usa','Quran Classes in the USA','United States','Plan live lessons around school or work. Include your US time zone with your preferred starting time to avoid confusion across states.',6,'Time zones','Include a city or time zone and a weekday. Ask for the confirmed time in your own region, including any seasonal changes.','Reading or Hifz','Choose a shorter class for focused recitation. Longer sessions leave more space for revision alongside new memorisation.'],
 ['uae','Quran Classes in the UAE','United Arab Emirates','Arrange lessons in UAE local time from Dubai, Abu Dhabi or elsewhere in the Emirates. Ask for an opening that fits your evening routine.',3,'After school','Suggest a weekday and a second option at the weekend. Ask for a shorter review plan during exams or Ramadan.','Confirm your quote','Our online list shows several currencies. Request a separate quote if you prefer to discuss fees in AED.'],
 ['summer-uk','UK Summer Islamic Course','School holidays','Use the summer break for a short project combining Quran reading and Islamic studies. Enquire about proposed dates for your school holiday.',10,'A holiday project','Choose a short surah to revise, a dua to understand and an example of good manners to practise with family.','Returning to school','At the end, ask the teacher for a brief review list you can fit into the first week back.'],
 ['summer-usa','USA Summer Islamic Course','School holidays','Build a summer reading routine that can continue around camps and family travel. Ask about course dates in your time zone.',11,'Pick a weekly theme','Try Arabic letters in the first week, reading aloud in the second and short stories with family discussion in the third. Adjust the sequence to the learner.','Review and share','Let your child demonstrate one skill at the end of the week. Check with the teacher before adding a new passage.'],
 ['free-resources','Learn Quran Online for Free','Free resources','Use the Arabic reader, weekly practice plans and study notes without signing in. A teacher can help check sounds you find difficult.',0,'Begin with a short passage','Open a Juz, adjust the text size and bookmark a verse. Read it aloud and write down the first word you had to repeat.','Print a practice plan','Each course includes seven activities you can tick or print. Try one activity each day and review any questions with your teacher.'],
 ['sponsorship','Sponsor a Quran Student','Community','Ask how a contribution could support a student’s lessons. This page accepts enquiries only and does not collect payments.',4,'Ask about the arrangement','Request the course, number of lessons, total cost and period of support in writing. Ask which costs are covered before making a decision.','Respect learner privacy','Ask for a general update about the supported programme without requesting a student’s name, contact details or records.'],
 ['ramadan-giving','Ramadan Giving','Community','Explore supporting learning during Ramadan. Speak directly with the academy to confirm whether a programme is available and how it is managed.',11,'Choose an area of support','You can ask about lesson fees, reading materials or a short course. Ask for the intended use of any contribution to be confirmed.','Before contributing','Verify the recipient and request details of any receipt. No donation is processed here. Consult a qualified scholar for personal Zakat questions.']
 ]
 const titles=new Map(data.map(([slug,name])=>[slug,name]))
 const group=(heading,slugs)=>[heading,slugs.map(s=>[s,titles.get(s)])]
 const families=group('Teachers and family support',['teachers','female-teachers','kids','free-resources'])
 const regions=group('Classes by location',['uk','usa','uae'])
 const holidays=group('Holiday learning',['summer-uk','summer-usa'])
 holidays[1].push(['ramadan-kids','Ramadan for Kids'])
 const community=group('Community support',['sponsorship','ramadan-giving'])
 page('programmes','Programmes and Services','Find a Quran teacher, regional classes, school holiday courses and family learning options.',
 `${feature('Academy guide','Programmes <em>&amp; services</em>','Choose by teacher preference, location or school holiday.')}<div class="wrap block programme-directory">${directory([families,regions,holidays,community])}</div>${callToAction('Looking for a different time zone?','Send us your city, a preferred time and a second option.','contact.html','Discuss my schedule')}`)
 for(const [slug,title,tag,intro,art,h1,p1,h2,p2] of data){
  const free=slug==='free-resources',giving=['sponsorship','ramadan-giving'].includes(slug)
  page(slug,title,intro,feature(tag,title,intro,button(free?'read-quran.html':'contact.html?topic='+slug,free?'Read Quran':'Make an enquiry'),['kids','teachers','female-teachers','free-resources'].includes(slug)?`<img class="course-photo" src="assets/${slug==='kids'?'reading-1200':free?'reading-page':'study-copy'}.jpg" alt="${slug==='kids'?'A child reading from the Quran':'Quran on a reading stand'}" width="600" height="400">`:'')+
  `<section class="wrap block lesson editorial"><div>${label('Your options')}<h2>${h1}</h2><p>${p1}</p>${action(free?'blog.html':giving?'programmes.html':slug==='uk'||slug==='summer-uk'?'admissions.html?currency=GBP':'admissions.html',free?'Browse study notes':giving?'More programmes':'Explore fees')}</div>
  <div class="exercise"><h2>${h2}</h2><p>${p2}</p>${action(giving?'contact.html?topic='+slug:'courses.html',giving?'Contact us':'All courses')}</div></section>`+
  pathwaysFor(slug)+(free?worksheet:planner(slug))+
  (giving?'':callToAction('Try a lesson','Tell us about your goals and preferred times.',slug==='female-teachers'?'free-trial.html?tutor=Female+teacher':'free-trial.html?topic='+slug,'Request a trial')))
 }
 page('free-trial','Request a Free Trial Class','Prepare a trial lesson request and ask about available online Quran classes for children and adults.',
 feature('Trial class','Try your <em>first lesson</em>',esc(site.trial),site.demo?'<p class="demo"><strong>Demo</strong> Confirm trial availability and length with the academy.</p>':'')+
 `<section class="wrap block lesson editorial"><div>${label('Before the call')}<h2>What happens in a trial?</h2><p>Read a short example, try a correction and ask your teacher which lesson to start with. Beginners can start with a few Arabic letters.</p><p>A request becomes a booking when the academy confirms a time. No payment details are needed on this page.</p></div>
 <form class="exercise" action="contact.html"><h2>Choose your class</h2><input type="hidden" name="topic" value="classes"><input type="hidden" name="plan" value="trial">
 <label>Course<select name="course"><option value="">Help me choose</option>${courses.map(c=>`<option value="${c.slug}">${esc(c.name)}</option>`).join('')}</select></label>
 <label>Teacher preference<select name="tutor"><option value="">No preference</option><option>Female teacher</option><option>Male teacher</option></select></label>
 <label>Preferred lesson time<input name="timing" maxlength="80" placeholder="For example, Tuesday after 5 pm"></label>
 <button type="submit" class="btn primary">Prepare enquiry</button></form></section>
 <section class="pathways"><div class="wrap">${label('Before you enrol')}<h2>Make the most of your trial</h2><div class="pathway-grid">
 <article><span>01</span><h3>Bring one example</h3><p>Keep your last Qaida page or a familiar surah nearby. If a child is joining, sit close enough to help with sound or screen sharing.</p>${action('courses.html#finder','Choose a starting point')}</article>
 <article><span>02</span><h3>Try a correction</h3><p>Read once at your usual speed. Listen to the teacher’s example and try the same word a second time. Ask how to practise it independently.</p>${action('teachers.html','Explore teaching approaches')}</article>
 <article><span>03</span><h3>Leave with a plan</h3><p>Write down the first topic, a manageable weekly schedule and the next review date. Confirm the fee and lesson length before committing.</p>${action('admissions.html','Compare class plans')}</article>
 </div></div></section>`)
 page('testimonials','Student and Parent Feedback','See how families can share feedback about a lesson or request a change.',
 feature('Feedback','Student <em>experiences</em>','Tell us what helped you learn and what you would like your teacher to change.')+
 `<div class="wrap block lesson editorial"><div><h2>What makes a useful review?</h2><p>Name the course, describe one thing that changed in your reading and share a suggestion. Keep children’s names and class links private.</p>${action('contact.html?topic=testimonials','Write your feedback')}</div>
 <div class="exercise"><h2>Need a change to your lessons?</h2><p>Send the course name and the day of your class. Tell us what you’d like to change, such as a slower pace, more revision or a different time. A parent can write on a child’s behalf.</p>${action('contact.html?topic=change','Discuss a class')}</div></div>
 <section class="pathways"><div class="wrap">${label('Writing examples')}<h2>How to describe your lesson</h2><p class="lead">These sample messages illustrate the kind of detail that helps a teacher. They are examples for writing your own feedback.</p><div class="pathway-grid">
 <article><h3>For a child</h3><p>My child recognises the letters in a row but pauses when the order changes. Could we begin each lesson with three letters in a different order?</p></article>
 <article><h3>For recitation</h3><p>I can hear the difference when you model the word slowly. Could we leave a minute at the end for me to try it in another line?</p></article>
 <article><h3>For Hifz</h3><p>Yesterday’s lines came back easily, but I needed help with last week’s passage. I’d like to spend the next lesson on revision.</p></article>
 </div>${action('contact.html?topic=testimonials','Prepare a private message')}</div></section>`)
 const details={
  terms:[
   ['Changes to a lesson','If you need to move a class, send the original day, start time, time zone and two alternative times. Wait for written confirmation before treating a replacement as booked.'],
   ['Using a portal account','Use your own student or teacher sign-in. Keep assignments relevant to the lesson and avoid adding personal details about other learners. Sign out on shared devices and report unexpected activity to the academy.'],
   ['Learning materials','Personal study tools are available without enrolment. The Arabic Quran reader includes its source and licence. Contact the academy before distributing course worksheets or recorded teaching.']
  ],
  refunds:[
   ['Describe the issue','Identify the agreed schedule, currency, number of lessons purchased and how many took place. For a missed session, include the original time and whether another class was offered.'],
   ['Explain the outcome you want','Say whether you are asking to move a class, correct a billing error or discuss the remaining balance. Ask for a written explanation of the calculation and any next steps.'],
   ['Keep a record','Keep the original agreement and the academy’s reply together. This website cannot issue a credit, move money or promise a processing date.']
  ],
  cookies:[
   ['Remembering your place','The reader remembers one bookmark and your preferred Arabic text size on this browser. A saved study note can be removed by clearing its text and saving again.'],
   ['Using a shared computer','Use Sign out in My classroom before you leave. If you also clear the website’s storage in your browser, saved reading progress, weekly plans and personal reflections will be removed from that browser.'],
   ['If storage is unavailable','You can still browse courses and read the Arabic text. Use a printed worksheet or copy a verse link if you cannot save progress. Sign-in requires a working session in the live portal.']
  ],
  disclaimer:[
   ['Reading and pronunciation','The written exercises can help you spot a letter or mark. A teacher listening to you can check how you produce the sound and where you pause.'],
   ['Corrections to the reader','Include the Juz, surah and verse number when reporting a display issue. Tell us which browser you used and whether changing text size made a difference.'],
   ['Enquiries and external links','You decide whether to send an enquiry through an external messaging service. Check the intended recipient before sharing information. Availability and any sponsorship arrangements must be confirmed directly.']
  ]
 }
 const policies=[
 ['terms','Terms of Service','Enrolment','A lesson time is agreed directly with the academy. Confirm fees, currency, frequency and cancellation arrangements before starting. A trial request alone does not reserve a place.','Taking part','A parent or guardian should manage a child’s arrangements. Keep meeting links private and obtain permission before recording or sharing a lesson.'],
 ['refunds','Refund Policy','Request a review','Contact the academy with the enrolment reference, date and lessons concerned. Do not send a password, PIN or complete card number.','What to confirm','Ask the academy for the cancellation deadline and the treatment of unused lessons before payment. The academy will need to review the agreed terms and lesson record. This page does not approve a refund.'],
 ['cookies','Cookie Policy','Portal sessions','The portal uses a session cookie when you sign in. Signing out ends the session. Login sessions expire after four hours.','On this browser','Practice checklists, bookmarks and personal notes use browser storage. Clear site data to remove them. Facebook, Messenger and WhatsApp manage their own services.'],
 ['disclaimer','Disclaimer','Learning material','Study notes and activities are starting points for discussion. Direct individual religious questions to a qualified scholar who understands your circumstances.','Programme details','Confirm teacher availability and any assessment requirements before joining. Ijazah preparation does not guarantee authorisation. Contact the academy to report a content issue.']
 ]
 for(const [slug,title,a,b,c,d] of policies)page(slug,title,b,feature('Academy information',title,site.demo?'Demo information for review before enrolment. Confirm current arrangements with the academy.':'Contact the academy if you need help with these details.')+
 `<section class="wrap block reading"><h2>${a}</h2><p>${b}</p><h2>${c}</h2><p>${d}</p>${details[slug].map(([title,text])=>'<h2>'+esc(title)+'</h2><p>'+esc(text)+'</p>').join('')}${action('contact.html?topic='+(slug==='refunds'?'refunds':'question'),slug==='refunds'?'Request a fee review':'Contact the academy')}</section>`)
}
