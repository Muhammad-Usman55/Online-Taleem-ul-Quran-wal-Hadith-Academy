// The keys match academy.json so lessons stay with their courses when the list changes.
export const lessons={
 'noorani-qaida':{
  preview:'Try finding baa in three words and print a beginner’s reading plan.',
  prepare:'Bring a familiar page of letters. Cover any pictures and start in the middle of the row. Which letters can you name straight away? If you are helping a child, point to a few letters at random and let them show you.',
  title:'Where did the baa go?',
  lesson:'A learner may recognise baa on a flashcard and lose it as soon as it joins another letter. Write the three words below on separate slips of paper. Ask the learner to find the letter with one dot underneath in each word.',
  arabic:['بَيْت','حَبْل','كِتَاب'],
  prompt:'Reading from right to left, where is baa in each word? Look at the shape on either side of the dot.',
  reveal:'Find all three positions',
  answer:'Baa comes first in bayt (house), in the middle of habl (rope) and last in kitaab (book). Shuffle the slips and try again. If the middle shape is tricky, cover the letters beside it, then uncover them one at a time.',
  questions:[
   ['Can an adult start with Noorani Qaida?', 'Yes. If you know the alphabet, try reading a short, unfamiliar row with vowel marks. The point where you slow down gives you and your teacher a place to begin, even if that is halfway through the book.'],
   ['How can I help if I cannot read Arabic myself?', 'Ask your child to teach you one thing they learned. You can point to a mark, ask where the dot is and listen while they read. Save pronunciation questions for the teacher.'],
   ['When should I move on to Quran reading?', 'Try a few unfamiliar joined words without a transliteration. If you can follow the vowel marks and recover after a mistake, ask your teacher to try a short line from the Mushaf with you.']
  ],
  related:'quran-tajweed'
 },
 'quran-tajweed':{
  preview:'Practise the shaddah in Al-Fatihah and review a week of Tajweed exercises.',
  prepare:'Choose two lines you can read from the page. Mark a word you usually rush and a place where you run out of breath. Read both lines at your usual speed so the teacher can hear what happens between words.',
  title:'Listen for the double letter',
  lesson:'Open Al-Fatihah and find the small shaddah above the raa in both words of verse 3. On the first listen, follow the text silently. On the second, pay attention to the moment the reciter moves into each raa.',
  resource:['juz-01.html#v1-3','Open Al-Fatihah 1:3'],
  prompt:'If you can hear the doubled consonant but your own reading sounds different, what should you ask the teacher to check?',
  reveal:'Compare the two sounds',
  answer:'Ask the teacher to model the raa with the shaddah, then listen to your attempt. A common slip is to stretch the vowel that follows while rushing the consonant itself. Read the two words together and ask which part changed.',
  questions:[
   ['Do I need to know the names of Tajweed rules?', 'You can start by reading joined Arabic words. When a sound needs attention, write down the teacher’s example alongside the rule name. That gives you a word you can return to when the term is unfamiliar.'],
   ['How do I practise without repeating a mistake?', 'Use a word your teacher has already checked. Say it in isolation and then in its phrase. If the sound changes when you speed up, slow down and mark that transition for the next lesson.'],
   ['Can I work on surahs I already know by heart?', 'Yes. Follow a familiar surah on the page, then try a few words from a less familiar one. This helps the teacher hear whether the same correction carries over to new reading.']
  ],
  related:'advanced-tajweed'
 },
 'quran-memorization':{
  preview:'Try a ten-minute review and learn how to link two verses from memory.',
  prepare:'Make three lists for your first Hifz lesson. Include a passage you can recite at any time, one you learned recently and one you have been avoiding. Bring the same copy of the Quran you normally use at home.',
  title:'What should you revise tomorrow?',
  lesson:'Imagine you have ten minutes after school. You remember today’s new verse, but yesterday you needed a prompt between two older verses. Write down where you stopped and the first word you needed help with.',
  prompt:'How would you divide ten minutes between the difficult transition, recent work and a new line?',
  reveal:'See one possible revision plan',
  answer:'Spend four minutes recalling the older passage and checking the join. Give the next three to yesterday’s lesson. Use the final three to read ahead if both passages are steady. If you still need the prompt, spend those minutes on the older passage and try it again tomorrow.',
  questions:[
   ['How many lines should I memorise each day?', 'Start with an amount you can recall the following day. Keep a note of the prompts you need over several lessons. Use that record to agree on a manageable target with your teacher.'],
   ['I remember each verse but lose the order. What helps?', 'Recite the end of one verse with the beginning of the next. Mark the transition in your notebook. Later, ask someone to choose one of those starting points at random.'],
   ['How do I return to Hifz after a long break?', 'Sample passages from the beginning, middle and end of what you memorised. Sort them by how much help you need. Review the least secure passages with a teacher before deciding where to resume new work.']
  ],
  related:'quran-tajweed'
 },
 'hadees-islamic-studies':{
  preview:'Read a Hadith on neighbours and discuss a family example.',
  prepare:'Bring a dua you hear at home or a Hadith you would like to understand. If you have the book or a reference, keep it nearby. Write down one question about the words and one about using the teaching in daily life.',
  title:'A neighbour knocks at the door',
  lesson:'A family is celebrating at home. A neighbour asks them to lower the noise because a baby is asleep. Read the narration of Abu Huraira in Sahih al-Bukhari 6018. Look for the parts about neighbours and speech.',
  resource:['https://sunnah.com/bukhari:6018','Read Sahih al-Bukhari 6018'],
  prompt:'What could the host say and do? Which part comes from the Hadith, and which part is your own suggestion?',
  reveal:'Discuss one possible response',
  answer:'The host could thank the neighbour for letting them know, lower the volume and move the gathering away from the shared wall. The Hadith teaches care in speech and avoiding harm to neighbours. Moving the gathering is one way the family might act on that teaching.',
  questions:[
   ['How should I keep a Hadith notebook?', 'Give each entry a collection name and reference number. Keep the wording you read separate from your summary. Leave a line for a question and another for a practical example.'],
   ['Can I bring a saying I saw online?', 'Bring the wording and any source shown with it. Ask the teacher to help you trace the reference. If the source is still unclear, leave the attribution open and avoid sharing it as a verified narration.'],
   ['What can I practise with my family?', 'Choose one familiar situation, such as receiving a guest. Ask each person to suggest a considerate action. At the next lesson, explain which idea you tried and what you found difficult.']
  ],
  related:'islamic-studies-kids'
 },
 tafseer:{
  preview:'Trace a theme in Ad-Duha and compare two translations with a teacher.',
  prepare:'Choose a surah you recite regularly. Read a translation once, then write the verse number beside the sentence you find hardest to explain. Bring the translator’s name so you can compare the wording in class.',
  title:'Follow a theme through Ad-Duha',
  lesson:'Read verses 6 to 9 together. In verse 6, underline the reference to an orphan and notice the care described. Return to the same subject in verse 9. Pay attention to how the sentence changes.',
  resource:['juz-30.html#v93-6','Read Ad-Duha from 93:6'],
  prompt:'Which verse recalls an earlier experience? Which gives a direction about how to treat someone else?',
  reveal:'Compare verses 6 and 9',
  answer:'Verse 6 recalls the shelter given to the Prophet ﷺ as an orphan. Verse 9 directs him to avoid mistreating an orphan. Write that connection in your notes. Then ask what a commentary adds about the passage as a whole.',
  questions:[
   ['Can I study Tafseer using an English translation?', 'You can begin by bringing a translation and a question. Keep the Arabic text alongside it so the teacher can point to the words behind a particular rendering.'],
   ['What if two translations use different words?', 'Copy both phrases with their references. Ask whether the difference concerns vocabulary, sentence structure or an explanation added for the reader. Check the surrounding verses before drawing a conclusion.'],
   ['How can I separate commentary from my own reflections?', 'Use three headings in your notes. Under “Text”, record the verse reference. Under “Commentary”, name the source and summarise its explanation. Under “Reflection”, describe a question or action the passage brings to mind.']
  ],
  related:'quranic-arabic'
 },
 'quranic-arabic':{
  preview:'Find the verbs in Al-Fatihah 1:5 and build a vocabulary notebook.',
  prepare:'Find a short verse you can read comfortably. Mark one word you recognise and another you have only seen in translation. Bring both to class so you can look at how the words work together.',
  title:'Who is speaking in Al-Fatihah?',
  lesson:'Open verse 5 and follow the Arabic from right to left. Count the two appearances of iyyaaka. The second has a short wa attached to the front. Listen for it as you read the two halves of the verse.',
  resource:['juz-01.html#v1-5','Open Al-Fatihah 1:5'],
  prompt:'In the phrases about worship and asking for help, where does the English word “we” come from? Can you find a separate word for it?',
  reveal:'Look inside the verbs',
  answer:'The two verbs, naʿbudu and nastaʿīnu, both carry the meaning “we” in their form. In this verse the opening nūn is a clue. The wa before the second iyyaaka joins the two parts. Read the verse again and point to the two verbs.',
  reference:['https://corpus.quran.com/wordbyword.jsp?chapter=1&verse=5','Check the word-by-word analysis'],
  questions:[
   ['How much Arabic reading do I need?', 'Try following a short verse while someone recites it slowly. If you can point to each word as you hear it, bring that verse. If the joined letters are still hard to recognise, start with a few Qaida lessons.'],
   ['Should I memorise a vocabulary list?', 'Choose a few words from a passage you already recite. For each one, record the verse number, its meaning there and the word beside it. Test yourself by reading the passage again with the translation covered.'],
   ['How does this course relate to Tafseer?', 'A grammar lesson might ask who performs an action or which noun a pronoun refers to. Tafseer takes up questions about the meaning of the whole passage and how commentators explain it.']
  ],
  related:'tafseer'
 },
 'advanced-tajweed':{
  preview:'Use a three-part reading exercise to locate a difficult sound.',
  prepare:'Select a line you can recite slowly but tend to rush in connected reading. Note the exact pair of words where the sound changes. Tell the teacher which narration you have studied and how you were taught to practise it.',
  title:'Find where a correction breaks down',
  lesson:'Read a difficult word alone, then with the word before it, then as part of the full line. Keep the pace steady for the first two readings. Ask the listener to mark the first attempt where the target sound changes.',
  prompt:'The word is clear alone and in the pair. In the full line, the final sound becomes unclear. What would you change on the next attempt?',
  reveal:'Test one change at a time',
  answer:'Read the full line again at the pace you used for the pair. If that helps, bring the speed back up gradually. If the sound is still unclear, ask the teacher to listen to the transition into the following word. Record which change made a difference.',
  questions:[
   ['How do I know if I am ready for advanced Tajweed?', 'Try a passage you have not rehearsed. If you can sustain connected reading and your questions concern particular sounds, timing or pauses, ask for an assessment. Frequent stops to decode words suggest a reading course may be more useful first.'],
   ['What should I write in a correction log?', 'Record the verse, the exact word, what your teacher heard and the cue that helped. Add a second example from another passage and leave space for the date it was checked.'],
   ['How can I review my own recitation?', 'With permission, record your own reading of one line before and after a correction. Listen for just the feature you worked on. Take any difference you cannot explain back to the teacher.']
  ],
  related:'ijazah'
 },
 'ten-qiraat':{
  preview:'Prepare a study record and questions for your Qira’at teacher.',
  prepare:'Gather the names of the readings, narrations and texts you have studied. Include the last passage you recited to a teacher. Leave uncertain details blank and ask the prospective teacher to help you identify them.',
  title:'Keep two listening notes separate',
  lesson:'Suppose your teacher has demonstrated two assigned readings of a passage. On Monday you wrote “the second word sounded different”. On Thursday you find the note again, but there is no verse number or reference to the demonstration.',
  prompt:'Could another learner tell which example you heard? What would you add before practising it again?',
  reveal:'Build a useful study record',
  answer:'Start each entry with the surah and verse, the assigned reading, the narration and the route as confirmed by the teacher. Record the word and the listening cue in that entry. Keep a separate entry for the other demonstration. Ask the teacher to check both before you rehearse them.',
  questions:[
   ['Can I begin with a single narration?', 'Tell the teacher exactly what you have studied so far. Ask which reading they recommend you consolidate, what they will assess and how they decide when to introduce another narration.'],
   ['Can I learn a reading by comparing recordings?', 'Recordings can help you revisit a model selected in class. If you hear a difference, note the verse and time in the recording. Confirm what you heard with a qualified teacher before changing your recitation.'],
   ['What should I confirm before enrolling in Qira’at?', 'Ask who will supervise your study, which readings and routes they teach, what texts they use and how they check oral work. Confirm availability for the specific narration you want to study.']
  ],
  related:'advanced-tajweed'
 },
 ijazah:{
  preview:'See how to document corrections and plan an assessment.',
  prepare:'Prepare a short account of your previous study, including teachers, texts, narration and passages assessed. Bring one recent correction that you can demonstrate. Ask whether a suitably authorised teacher is available for the reading you wish to pursue.',
  title:'Show how a correction held up',
  lesson:'Imagine your notes say “verse checked on Tuesday”. You recited it correctly after hearing a model. A week later the teacher asks you to start one verse earlier and you need the same prompt again.',
  prompt:'What would you record so the teacher can distinguish a correction you can repeat immediately from one you can recall independently?',
  reveal:'Read a sample portfolio entry',
  answer:'“Tuesday — corrected after the teacher’s model. Friday — recalled from the beginning with no prompt. Following Tuesday — needed help when starting earlier.” Add the verse reference and the teacher’s cue. Leave the next review date open until you agree on a new starting point.',
  questions:[
   ['Does finishing the preparation course guarantee an Ijazah?', 'No. Authorisation is a separate decision made by the qualified supervising teacher. Confirm the scope of any assessment, who conducts it and what the teacher is authorised to grant before enrolling.'],
   ['What if my earlier study records are incomplete?', 'Write down what you can confirm, including the most recent passage you recited under supervision. Mark uncertain details clearly. Ask whether the teacher can assess your current reading and what documentation they require.'],
   ['How should I plan the assessment timeline?', 'Ask the supervisor to explain the amount of recitation expected, how corrections are revisited and when progress is reviewed. Use the first review to plan your workload. A completion date depends on the assessment.']
  ],
  related:'ten-qiraat'
 },
 'islamic-studies-kids':{
  preview:'Try a story about a borrowed pencil and practise a dua with your child.',
  prepare:'Ask your child to choose a moment from their day, such as sharing a toy or visiting a friend. Bring a simple question about that moment. Younger children can draw what happened and tell the story from the picture.',
  title:'The pencil that came home',
  lesson:'A child opens a school bag and finds a favourite blue pencil. It belongs to a classmate who lent it to them yesterday. The classmate is absent today. Tell the story up to this point and let your child decide what happens next.',
  prompt:'How can the child take care of the pencil and remember to give it back? Ask your child to act out what they would say.',
  reveal:'Try a conversation together',
  answer:'One child might put the pencil in a separate pocket and write the owner’s name on a reminder. A younger child could draw the pencil on a note. Play the classmate and ask, “What did you do with my pencil?” Then swap roles and try a different ending.',
  questions:[
   ['Can my child take part before they can read?', 'A child can listen to a short story, point to a picture or act out a response. Let the teacher know which language your child understands best and ask what support is available.'],
   ['How can we practise a dua during the week?', 'Choose one daily moment with the teacher. Practise a short phrase together and talk about what it means. At the next opportunity, pause and let your child begin before offering a prompt.'],
   ['How can I tell what my child understood?', 'Change one detail in the story. A borrowed pencil might become a library book. Ask what the child would do now and why. Their explanation gives you something specific to share at the next lesson.']
  ],
  related:'ramadan-kids'
 },
 'ramadan-kids':{
  preview:'Try a five-minute family activity and print a weekly Ramadan checklist.',
  prepare:'Choose a familiar surah with your child and find a quiet moment in the family routine. Note which days have school, visits or later evenings. Ask about the dates and times available for this seasonal programme.',
  title:'Make a plan for a busy evening',
  lesson:'Your child wants to revise a surah, help prepare iftar and make a card for a relative. Guests arrive early and the usual reading time disappears. Offer a choice between a short activity now and a longer one at another time.',
  prompt:'What could your child finish in five minutes? Which activity would they like to move to a quieter part of the day?',
  reveal:'See a family example',
  answer:'A child might listen to one familiar verse with a parent, then put dates on the table for the guests. Leave the card for the weekend. At bedtime, ask which part they would like to do again. Use their answer when planning the next day.',
  questions:[
   ['Can a child who is not fasting join the activities?', 'The reading, listening, storytelling and kindness activities can all be done without fasting. Choose one your child enjoys and ask the teacher how to adapt it to their age.'],
   ['How can siblings at different levels practise together?', 'Let one child read a familiar line while another follows the words on the page. A younger sibling might choose the act of kindness for the day. Rotate the roles that both children can manage.'],
   ['What should we keep doing after Ramadan?', 'Ask your child to pick one habit that fit easily into the family routine. Give it a regular place in the week, such as a short reading together after breakfast on Saturday.']
  ],
  related:'islamic-studies-kids'
 },
 'arabic-language':{
  preview:'Try a question and answer in Arabic using objects on your desk.',
  prepare:'Put a pen, a book and a key on your desk. Decide whether your first goal is to understand a question, answer it aloud or write a short sentence. Your teacher can use the same objects for all three skills.',
  title:'Ask for something you can see',
  lesson:'Hold up a pen and ask “What is this?” Answer “This is a pen.” Read the exchange below, then cover the answer. Take turns asking and answering while you change the object in your hand.',
  arabic:['مَا هَذَا؟','هَذَا قَلَمٌ.'],
  prompt:'The teacher holds up a book. Which word in your answer changes? Try the sentence aloud before you check it.',
  reveal:'Check the new sentence',
  answer:'Keep the first word and replace qalam (pen) with kitaab (book). Now hide the text, switch roles and ask the question yourself. Try the exchange again with miftaah (key).',
  answerArabic:'هَذَا كِتَابٌ.',
  questions:[
   ['Do I need to read Arabic before learning to speak?', 'You can begin with listening and a short spoken exchange. Keep a written version nearby and ask the teacher to point to a word as you hear it. Add a little reading each time the exchange becomes familiar.'],
   ['I understand the question but freeze when I answer. What can I do?', 'Prepare the opening words of one answer. Ask a partner to change only the object. Once you can finish the sentence without a long pause, try answering without the opening words in front of you.'],
   ['Should I choose Arabic Language or Quranic Arabic?', 'Choose Arabic Language to practise conversations, listening and everyday writing. Choose Quranic Arabic if your main question is how the words in a verse fit together.']
  ],
  related:'quranic-arabic'
 }
}
