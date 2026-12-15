'use client'
import {useRef,useState,useEffect} from 'react'
const rates=[1,0.85,0.75,1.15]
const duration=58.7755
const format=n=>'0:'+String(Math.floor(n)).padStart(2,'0')
export default function Recitation(){
 const audio=useRef(null)
 const [playing,setPlaying]=useState(false)
 const [speed,setSpeed]=useState(1)
 const [error,setError]=useState(false)
 const [time,setTime]=useState(0)
 const [open,setOpen]=useState(false)
 const follow=useRef(null)
 function toggleReading(active){
   document.getElementById('read-along').hidden=!active
   setOpen(active)
   follow.current.closest('.tilawah').scrollIntoView({block:'start'})
 }
 useEffect(()=>{
   const close=document.getElementById('close-reading')
   const hide=()=>{toggleReading(false);follow.current.focus({preventScroll:true})}
   close.addEventListener('click',hide)
   return ()=>close.removeEventListener('click',hide)
 },[])
 async function toggle(){
   if(!audio.current.paused){audio.current.pause();return}
   setError(false)
   try{await audio.current.play()}catch{setError(true)}
 }
 function changeSpeed(){
   const next=rates[(rates.indexOf(speed)+1)%rates.length]
   audio.current.playbackRate=next
   setSpeed(next)
 }
 return <section id="listen" className="tilawah" aria-label="Listen to a Quran recitation">
  <div className="wrap player">
    <audio ref={audio} preload="none" src="/assets/al-fatiha.mp3" aria-label="Surah Al-Fatihah recited by Aaqib Azeez"
      onTimeUpdate={e=>setTime(e.currentTarget.ended?59:e.currentTarget.currentTime)}
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setError(true)}/>
    <button className={playing?'play playing':'play'} type="button" aria-label={(playing?'Pause':'Play')+' Surah Al-Fatihah'} onClick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L21 12 7 20Z"/><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>
    </button>
    <div className="track"><h2>Surah Al-Fatihah</h2><a href="https://commons.wikimedia.org/wiki/File%3AChapter_1%2C_Al-Fatiha_%28Murattal%29_-_Recitation_of_the_Holy_Qur%27an.mp3" target="_blank" rel="noopener" aria-label="Aaqib Azeez, recording and licence">Aaqib Azeez</a></div>
    <div className="scrub">
      <span id="elapsed">{format(time)}</span>
      <div className="wave" style={{'--played':Math.min(100,100*time/duration)+'%'}}>
        <input type="range" min="0" max={duration} value={Math.min(duration,time)} step="0.1" aria-label="Seek recitation" aria-valuetext={format(time)+' of 0:59'}
         onChange={e=>{audio.current.currentTime=Number(e.target.value);setTime(Number(e.target.value))}}/>
      </div><span>0:59</span>
    </div>
    <button className="speed" type="button" aria-label={'Playback speed '+speed+'×. Click to change.'} onClick={changeSpeed}>{speed}×</button>
    <button className="follow" ref={follow} onClick={()=>toggleReading(!open)} aria-expanded={open} aria-controls="read-along"><svg className="icon book" aria-hidden="true"><use href="#book"/></svg> <span>{open?'Hide text':'Read along'}</span> <svg className="icon arrow" aria-hidden="true"><use href="#arrow"/></svg></button>
  </div>
  <p className="audio-error wrap" role="status">{error?'Audio is unavailable. Open Read along to see the text.':''}</p>
 </section>
}
