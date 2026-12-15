// Each route has a practical starting point and a direct link into a lesson or enquiry.
const pathways={
 teachers:['Choose a teacher for your goal',[
  ['Reading from the page','Show a word you can read alone but miss in a line. Ask the teacher to change one vowel and help you hear the difference.','noorani-qaida','Try a Qaida lesson'],
  ['Correcting recitation','Read a familiar line at your normal pace. Ask for one correction, a demonstration and a chance to try it again in a second example.','quran-tajweed','See a Tajweed lesson'],
  ['Keeping Hifz strong','Bring yesterday’s passage and one from last month. Ask how the teacher decides when to add new lines and when to spend a week revising.','quran-memorization','Compare revision methods']
 ]],
 'female-teachers':['What would make the lesson comfortable?',[
  ['For new readers','You can begin with a single letter. Ask the teacher to model its sound slowly, then use it in a word and give you time to repeat it.','noorani-qaida','See the first activity'],
  ['For women returning to study','Bring the page where you last stopped. Choose a short section to read privately with the teacher and agree on a realistic daily review.','quran-tajweed','Plan recitation practice'],
  ['For a daughter','A parent can join the introductory call, explain how the child learns best and ask for one specific exercise they can repeat together.','kids','Explore children’s classes']
 ]],
 kids:['A short activity for every stage',[
  ['Still learning shapes','Put two familiar letters on separate cards. Say one sound, let your child point to the letter and then swap the cards. Watch whether they follow the letter or its place.','study-a-child-s-first-noorani-qaida','Try a five-minute lesson'],
  ['Joining sounds','Read a word together, cover it, then find the same word on another line. Help only with the part where your child pauses.','noorani-qaida','Practise vowel marks'],
  ['Reading short passages','Ask your child to pick one line to read to you. Mark the point where they needed help and return to just that phrase the next day.','study-which-course-fits-my-child','Choose the next course']
 ]],
 uk:['Build a timetable around school',[
  ['After school','A sample Monday and Thursday slot at 5 pm leaves two days to review. Write down the UK time and agree whether the lesson stays at that hour when clocks change.','admissions?currency=GBP','Compare fees in GBP'],
  ['Weekend lessons','One option is to read a new line on Saturday morning and return to it on Sunday. Keep one midweek reminder to see what you remember.','study-making-weekend-lessons-count','Plan a weekend routine'],
  ['School holidays','Share your own term dates and planned travel with the academy. Decide whether to pause, move times or do a short reading project.','summer-uk','UK holiday programme']
 ]],
 usa:['Fit reading into your local week',[
  ['After-school reading','Try a 30-minute slot after a break for a snack. Give the tutor a city and your local time, especially if another member of the family is in a different state.','study-an-after-school-class-in-the-usa','Build an after-school routine'],
  ['Morning Hifz','Keep a short recall session before school for older lines. Use the live lesson to check difficult joins and decide whether to add another line.','study-arranging-hifz-lessons-in-the-us','Plan Hifz lessons'],
  ['Summer travel','If a trip changes your time zone, confirm the local start time at your destination. Save one short exercise for travel days.','summer-usa','US summer programme']
 ]],
 uae:['Choose a routine for your household',[
  ['A first reader','Set aside a short slot after school and keep one page ready. Revisit a pair of letters the next morning before introducing a new row.','noorani-qaida','Start with Qaida'],
  ['A shared evening routine','Two siblings can practise the same page at different levels. Ask each to show one word they can read independently. Confirm the lesson length and fee for each learner.','kids','Find a starting point'],
  ['During Ramadan','Agree a second lesson time in case your evening routine changes. On busy days, revise earlier passages and keep a record of where to restart.','ramadan-kids','Explore Ramadan classes']
 ]],
 'summer-uk':['A three-week holiday project',[
  ['Week 1 · Reading','Choose a short passage with the teacher. Mark the words your child recognises and spend five minutes a day returning to one difficult word.','read-quran','Find a passage'],
  ['Week 2 · Understanding','Discuss a story or dua with the teacher. Let your child draw one scene from daily life where the lesson could help.','islamic-studies-kids','Explore Islamic studies'],
  ['Week 3 · Sharing','Invite your child to lead five minutes of revision. Finish with a plan for the first week back at school and choose one line to keep practising.','study-letting-a-child-lead-revision','Let a child lead']
 ]],
 'summer-usa':['A summer project that travels well',[
  ['Before camp','Choose a short goal such as reading three unfamiliar words. Ask the tutor for a page you can carry and one example you can check together.','free-resources','Prepare a practice sheet'],
  ['During a trip','Pick one routine that still works away from home. A five-minute reading after breakfast can work even when evening times change.','study-a-family-routine-for-quran-reading','Set a family routine'],
  ['Back home','Ask your child to revisit the original page before listening to a model. Tell the tutor what came easily and which word needed a prompt.','usa','Plan term-time classes']
 ]],
 'free-resources':['Choose a free activity',[
  ['Listen and read','Play Al-Fatihah on the home page and open the Arabic text. Follow one verse with your finger, then pause and read the same verse aloud.','index#listen','Listen to Al-Fatihah'],
  ['Practise for a week','Choose a course and open its weekly plan. Tick an activity as you finish it or print the page for your family.','noorani-qaida#practice','Open the Qaida plan'],
  ['Keep a study journal','Open a study note, try its example and save a short reflection on this device. Bring one question from your notes to class.','blog','Find a study note']
 ]],
 sponsorship:['What to include in a sponsorship enquiry',[
  ['Choose the support','Ask whether a learner needs a full month of lessons or help with a specific cost. Specify a limit and whether the offer is for one month or more.','admissions','View class fees'],
  ['Agree the details','Request a written breakdown of the lesson length, number of sessions and period covered. Ask what happens to unused sessions if a learner pauses.','contact?topic=sponsorship','Ask about support'],
  ['Follow up privately','Arrange a general update on lessons delivered and any unused balance. The learner’s name, home address and meeting links should stay private.','privacy','Read about privacy']
 ]],
 'ramadan-giving':['Ways to discuss support',[
  ['A short learning project','Ask whether the academy has a current Ramadan project. Request its dates, learning goal and number of lessons before deciding how to help.','ramadan-kids','Explore the learning plan'],
  ['Help beyond Ramadan','If you prefer to support ongoing attendance, ask whether there is an existing arrangement and when it can be reviewed.','sponsorship','Explore student sponsorship'],
  ['Share free materials','Families can use the reader, study notes and printable practice sheets without an account. Send a link to a public page without sharing a private lesson invitation.','free-resources','See free materials']
 ]]
}

const places={
 uk:[['Europe/London','United Kingdom']],
 usa:[['America/New_York','New York'],['America/Chicago','Chicago'],['America/Denver','Denver'],['America/Los_Angeles','Los Angeles'],['America/Phoenix','Phoenix'],['America/Anchorage','Anchorage'],['Pacific/Honolulu','Honolulu']],
 uae:[['Asia/Dubai','United Arab Emirates']]
}

export function programmeTools({action,esc,label,courses}){
 const href=path=>path.replace(/^([^?#]+)/,'$1.html')
 const pathwaysFor=slug=>{
  const [heading,items]=pathways[slug]
  return '<section class="pathways"><div class="wrap">'+label('A practical guide')+'<h2>'+esc(heading)+'</h2><div class="pathway-grid">'+items.map(([name,body,to,cta],n)=>
   '<article><span aria-hidden="true">0'+(n+1)+'</span><h3>'+esc(name)+'</h3><p>'+esc(body)+'</p>'+action(href(to),cta)+'</article>').join('')+'</div></div></section>'
 }
 const directory=groups=>groups.map(([heading,items])=>'<section class="guide-index"><h2>'+esc(heading)+'</h2><div>'+items.map(([slug,title])=>action(slug+'.html',title)).join('')+'</div></section>').join('')
 const planner=slug=>{
  const zones=places[slug.replace('summer-','')]
  if(!zones)return ''
  return `<section class="wrap block lesson editorial interactive time-planner">
   <div>${label('Time zones')}<h2>Check a lesson time</h2><p>Pick a date and time where you live. See when the same lesson would start in Sukkur, then include your choice in an enquiry.</p><p>Use the city that follows your local clock. Times are suggestions until a teacher confirms availability.</p></div>
   <form class="exercise" action="contact.html" id="local-time">
    <input type="hidden" name="topic" value="${slug}"><label>Your location<select name="zone">${zones.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')}</select></label>
    <div class="time-pair"><label>Lesson date<input name="day" type="date" required></label><label>Local time<input name="time" type="time" value="17:00" required></label></div>
    <output aria-live="polite"></output><button type="submit" class="btn primary">Ask about this time</button>
   </form></section>`
 }
 const worksheet=`<section class="wrap block lesson editorial" id="worksheet">
  <div>${label('Printable worksheet')}<h2>My reading record</h2><p>Use one sheet for the week. Put a tick beside a phrase you read on your own and a dot beside one you want to revisit.</p>
  <p>Choose a practice plan or print a blank sheet to use with your own book. You can also select “Save as PDF” in the print dialog.</p>
  <div class="interactive"><label>Practice plan<select id="worksheet-course"><option value="">Blank reading record</option>${courses.map(c=>'<option data-tasks="'+esc(JSON.stringify(c.plan))+'">'+esc(c.name)+'</option>').join('')}</select></label>
  <button type="button" class="btn primary" id="print-sheet">Print worksheet</button></div></div>
  <div class="paper-sheet"><h3>Weekly reading record</h3><p>Week beginning __________________</p>
   <ol>${Array.from({length:7},(_,i)=>'<li><strong>Day '+(i+1)+'</strong><span></span></li>').join('')}</ol>
   <p>One question for my teacher</p><div class="writing-line"></div></div></section>`
 return {pathwaysFor,directory,planner,worksheet}
}
