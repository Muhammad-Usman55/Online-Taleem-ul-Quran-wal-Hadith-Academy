'use client'

import {useId,useState} from 'react'
import {Icon} from './Brand'

export default function FooterGroup({title,children}){
  const id=useId()
  const [open,setOpen]=useState(false)
  return (
    <section className="footer-group">
      <h2>
        <span>{title}</span>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>
          {title}<Icon name="plus"/>
        </button>
      </h2>
      <div id={id} className={open?'footer-items expanded':'footer-items'}>
        <div>{children}</div>
      </div>
    </section>
  )
}
