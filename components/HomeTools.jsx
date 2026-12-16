'use client'
import {useEffect} from 'react'

const feedback={
 ba:'That’s “ba”. The stroke is above the letter. Try the one with a stroke below.',
 bi:'Yes, this is “bi”. The little stroke below the dot is called a kasra.',
 bu:'That’s “bu”. Look for a small straight stroke below the dot and try again.'
}

export default function HomeTools(){
 useEffect(()=>{
  const controller=new AbortController()
  const {signal}=controller
  const estimate=document.querySelector('.fee-preview')
  if(estimate){
   const refresh=()=>{
    const choice=estimate.querySelector('#frequency').selectedOptions[0]
    const currency=estimate.querySelector('#unit').value
    const minutes=estimate.querySelector('#lesson-length').value
    const quote=JSON.parse(choice.dataset.fees)[currency]*Number(minutes)/30
    estimate.querySelector('output').textContent=currency+' '+quote.toLocaleString('en-US')+' / month'
    estimate.querySelector('a').href='/contact?'+new URLSearchParams({plan:choice.value,currency,minutes,billing:'monthly'})
   }
   estimate.addEventListener('change',refresh,{signal})
   window.addEventListener('pageshow',refresh,{signal})
   refresh()
  }
  const sounds=document.querySelectorAll('.sound-choices button')
  for(const option of sounds)option.addEventListener('click',()=>{
   for(const other of sounds)other.setAttribute('aria-pressed',String(other===option))
   document.querySelector('.sound-answer').textContent=feedback[option.dataset.sound]
  },{signal})
  return ()=>controller.abort()
 },[])
 return null
}
