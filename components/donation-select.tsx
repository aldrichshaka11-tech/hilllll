'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export function DonationSelect({ value, options, disabled, onChange }: { value: string; options: {id:string; name:string}[]; disabled:boolean; onChange:(id:string)=>void }) {
  const id=useId();
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const search=useRef({text:'',at:0});
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(0);
  const items=[{id:'',name:'General Support Donation'},...options];
  const selected=Math.max(0,items.findIndex(item=>item.id===value));
  useEffect(()=>{ if(disabled) setOpen(false); },[disabled]);
  useEffect(()=>{
    if(!open)return;
    const close=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener('pointerdown',close);
    return ()=>document.removeEventListener('pointerdown',close);
  },[open]);
  useEffect(()=>{if(open)root.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({block:'nearest'});},[open,active]);
  return <div className="donation-select" ref={root} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
    <span id={`${id}-label`} className="donation-select-label">Donation cause</span>
    <button ref={trigger} type="button" className="donation-select-trigger" role="combobox" aria-labelledby={`${id}-label ${id}-value`} aria-expanded={open} aria-controls={`${id}-options`} aria-haspopup="listbox" aria-activedescendant={open?`${id}-option-${active}`:undefined} disabled={disabled}
      onClick={()=>{setActive(selected);setOpen(!open);}}
      onKeyDown={event=>{
        if(['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape'].includes(event.key))event.preventDefault();
        if(event.key==='Escape'){setOpen(false);return;}
        if(event.key==='Tab'){setOpen(false);return;}
        if(event.key==='Enter'||event.key===' '){if(open){onChange(items[active].id);setOpen(false);}else{setActive(selected);setOpen(true);}return;}
        if(event.key==='ArrowDown'||event.key==='ArrowUp'){setActive(open?(active+(event.key==='ArrowDown'?1:-1)+items.length)%items.length:selected);setOpen(true);return;}
        if(event.key==='Home'||event.key==='End'){setActive(event.key==='Home'?0:items.length-1);setOpen(true);return;}
        if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){search.current={text:(Date.now()-search.current.at<700?search.current.text:'')+event.key.toLowerCase(),at:Date.now()};const index=items.findIndex(item=>item.name.toLowerCase().startsWith(search.current.text));if(index>=0){setActive(index);setOpen(true);}}
      }}><span id={`${id}-value`}>{items[selected].name}</span><ChevronDown size={17} aria-hidden="true"/></button>
    {open&&<div id={`${id}-options`} className="donation-select-options" role="listbox" aria-labelledby={`${id}-label`}>{items.map((item,index)=><div key={item.id} id={`${id}-option-${index}`} role="option" aria-selected={value===item.id} data-index={index} data-active={active===index} onPointerMove={()=>setActive(index)} onMouseDown={event=>event.preventDefault()} onClick={()=>{onChange(item.id);setOpen(false);trigger.current?.focus();}}><span>{item.name}</span>{value===item.id&&<Check size={16} aria-hidden="true"/>}</div>)}</div>}
  </div>;
}
