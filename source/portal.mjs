export default function portal({site,esc,page,action,button,label,feature,directory,links,courses,legal,portals}){
 for(const role of ['student','teacher']){
  const title=(role==='student'?'Student':'Teacher')+' login'
  const other=role==='student'?'teacher':'student'
  page(role+'-login',title,`Sign in to your ${role} portal to ${role==='student'?'review and complete':'set and track'} weekly homework.`,
   `<section class="wrap block lesson login-wrap"><div>${label('Academy portal')}<h1>${title}</h1><p class="lead">${role==='student'?'See your assignments, due dates and completed practice.':'Set tasks for your students and follow their progress.'}</p>
   ${action(other+'-login.html','Switch to '+other+' login')}
   <div class="login-help"><h2>First time here?</h2><p>${role==='student'?'Use the email and password issued by the academy after enrolment. Open a task to see what to practise and mark it complete when you finish.':'Use the account issued to you by the academy. Select a linked student, set a due date and describe the passage to revise. If a student is missing, request a roster update.'}</p>
   ${action(role==='student'?'free-trial.html':'contact.html?topic=access',role==='student'?'Request a first lesson':'Ask for account help')}</div></div>
   <form class="exercise login-form" data-role="${role}" method="post" action="/api/login">
    <h2>Sign in</h2>
    <label>Email<input type="email" required autocomplete="username" id="email"></label>
    <label for="password">Password</label>
    <div class="password-box"><input type="password" required autocomplete="current-password" id="password"><button type="button" id="reveal" aria-controls="password" aria-pressed="false">Show</button></div>
    <noscript>Enable JavaScript to sign in and manage homework.</noscript>
    <p role="status"></p><button type="submit" class="btn primary">Sign in</button>
    ${site.demo?`<button type="button" class="btn outline" id="demo">Use demo account</button><p class="help">Local demo · Use sample information only.</p>`:''}
    ${action('contact.html?topic=access','Request access or password help')}
   </form></section>`)
 }
 page('dashboard','Class dashboard','Private class assignments and progress.',
 `<div class="wrap block dashboard"><div class="dashboard-top"><h1>My classroom</h1><button id="logout" class="btn outline" hidden>Sign out</button></div>
 <p role="status">Checking session…</p>
 <div id="signed-out" class="actions" hidden>${button('student-login.html','Student login')}${button('teacher-login.html','Teacher login')}</div>
 <div class="lesson" id="board" hidden><div><h2>Assignments</h2><label class="task-filter">Show<select id="task-filter"><option value="all">All assignments</option><option value="open">To do</option><option value="done">Completed</option></select></label><div id="tasks"></div></div>
 <form class="exercise" id="assign" hidden><h2>Set homework</h2><label>Student<select required id="student"></select></label><label>Task<textarea rows="4" maxlength="500" required id="task"></textarea></label><label>Due date<input type="date" id="due" required></label><button type="submit" class="btn primary">Assign task</button><p role="status" id="assign-result"></p></form>
 <div id="student-panel" class="exercise" hidden><h2>Practice tools</h2>${action('read-quran.html','Open the reader')}<br>${action('courses.html','Weekly practice plans')}</div></div></div>`)
 const titles=new Map(directory)
 const sections=[
  ['Start here',['index','about','courses','teachers','admissions','free-trial','contact','faqs']],
  ['Courses',courses.map(c=>c.slug)],
  ['Programmes',['programmes','kids','female-teachers','uk','usa','uae','summer-uk','summer-usa']],
  ['Study tools',['read-quran','free-resources','blog']],
  ['Community',['testimonials','sponsorship','ramadan-giving']],
  ['Classroom',portals.map(([s])=>s)],
  ['Academy policies',legal.map(([s])=>s)]
 ]
 const archives=[['Study topics','topic-'],['Individual study notes','study-'],['The 30 Juz','juz-']]
 const listed=new Set(sections.flatMap(([,ids])=>ids))
 for(const [s] of directory)if(!listed.has(s)&&!archives.some(([,prefix])=>s.startsWith(prefix)))throw Error('Unlisted page '+s)
 page('sitemap','Sitemap','Explore courses, programmes, policies and all the academy’s learning resources.',
 feature('Academy','All pages','Jump to a course, find a local programme or browse the complete reading and study library.')+
 `<div class="wrap block site-map">
 ${sections.map(([title,ids])=>'<section><h2>'+title+'</h2><div>'+links(ids.map(id=>[id,titles.get(id)]))+'</div></section>').join('')}
 ${archives.map(([title,prefix])=>{
  const group=directory.filter(([s])=>s.startsWith(prefix))
  return '<details><summary>'+title+' ('+group.length+')</summary><div>'+links(group)+'</div></details>'
 }).join('')}</div>`)
}
