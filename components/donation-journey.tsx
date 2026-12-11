'use client';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Check } from 'lucide-react';

export function DonationJourney({ name, testMode, onComplete }: { name: string; testMode: boolean; onComplete: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) { onComplete(); return; }
    const node = dialog.current;
    node?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timers = [setTimeout(() => setPhase(1), 2100), setTimeout(() => setPhase(2), 5300), setTimeout(onComplete, 7800)];
    const change = () => { if (motion.matches) onComplete(); };
    motion.addEventListener('change', change);
    return () => { timers.forEach(clearTimeout); motion.removeEventListener('change', change); node?.close(); document.body.style.overflow = previousOverflow; };
  }, [onComplete]);
  return createPortal(<dialog ref={dialog} className={`gift-journey journey-phase-${phase}`} aria-labelledby="gift-journey-title" aria-describedby="gift-journey-description" onCancel={e => { e.preventDefault(); onComplete(); }}>
    <div className="journey-celebration" aria-hidden="true">{Array.from({length:18},(_,i)=><i key={i} style={{'--piece-x':`${5+(i*17)%90}%`,'--piece-delay':`${(i%6)*.12}s`,'--piece-drift':`${(i%2?1:-1)*(14+i%5*7)}px`,'--piece-turn':`${(i%2?1:-1)*(100+i*13)}deg`} as CSSProperties}/>)}</div>
    <div className="journey-top"><span><Check size={15}/>Payment confirmed</span><button type="button" autoFocus onClick={onComplete}>View receipt <ArrowUpRight size={16}/></button></div>
    <div className="journey-heading" aria-live="polite"><span className="journey-success-seal" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="21"/><path d="m15 24 6 6 13-13"/></svg></span><p className="journey-kicker">A LITTLE KINDNESS. A LASTING DIFFERENCE.</p><h2 id="gift-journey-title" key={phase}>{phase === 0 ? 'A gift from you.' : phase === 1 ? 'Care for our community.' : `Thank you, ${name}.`}</h2><p id="gift-journey-description">{phase === 2 ? 'A little of your kindness. A world of possibility.' : 'Helping provide food, learning, and a place to belong.'}</p></div>
    <div className="journey-art" aria-hidden="true">
      <svg viewBox="0 0 900 390" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gift-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffe6a1"/><stop offset=".5" stopColor="#e5b954"/><stop offset="1" stopColor="#ba8528"/></linearGradient>
          <linearGradient id="gift-skin" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#eec5a6"/><stop offset="1" stopColor="#cf9678"/></linearGradient>
          <linearGradient id="gift-bowl" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8fb7b2"/><stop offset="1" stopColor="#3c7974"/></linearGradient>
          <radialGradient id="gift-light"><stop stopColor="#e5c97d" stopOpacity=".5"/><stop offset="1" stopColor="#e5c97d" stopOpacity="0"/></radialGradient>
        </defs>
        <ellipse cx="450" cy="220" rx="355" ry="150" fill="#edf4fb"/>
        <g className="journey-ripples"><circle cx="450" cy="145" r="35"/><circle cx="450" cy="145" r="35"/></g>
        <g className="journey-sparkles">{[{x:224,y:222},{x:310,y:246},{x:410,y:244},{x:497,y:227},{x:593,y:235},{x:677,y:217}].map((point,i)=><g key={i} transform={`translate(${point.x} ${point.y})`}><path style={{animationDelay:`${3.5+i*.17}s`}} d="M0-7Q0 0 7 0Q0 0 0 7Q0 0-7 0Q0 0 0-7Z"/></g>)}</g>
        <path className="journey-trail" d="M180 145 Q450 12 720 145" stroke="#c6d7e8" strokeWidth="2" strokeDasharray="5 9"/>
        <g className="journey-donor"><circle cx="166" cy="107" r="65" fill="#dce9f7"/><circle cx="166" cy="85" r="20" fill="url(#gift-skin)"/><path d="M132 142C132 111 144 108 166 108C188 108 201 119 201 142" fill="#3269a3"/><path d="M109 179L151 168C163 165 174 166 181 170L206 181C213 185 209 194 201 192L177 187L213 196C220 199 215 208 207 206L162 198L118 218Z" fill="url(#gift-skin)" stroke="#bf876d" strokeWidth="1.4"/><path d="M89 179L115 174L126 218L103 224Z" fill="#205e9b"/></g>
        <g className="journey-charity"><circle cx="724" cy="107" r="65" fill="#dcece5"/><path d="M679 99L724 65L769 99" stroke="#356d68" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/><path d="M688 99H760V151H688Z" fill="#fffdf6"/><path d="M713 122H735V151H713Z" fill="#84aaa5"/><path d="M701 105H710V115H701ZM739 105H748V115H739Z" fill="#b3ced0"/><path d="M724 82C714 70 704 85 724 96C744 85 734 70 724 82Z" fill="#c47772"/><path d="M777 179L735 168C723 165 712 166 705 170L680 181C673 185 677 194 685 192L709 187L673 196C666 199 671 208 679 206L724 198L768 218Z" fill="url(#gift-skin)" stroke="#bf876d" strokeWidth="1.4"/><path d="M797 179L771 174L760 218L783 224Z" fill="#467b73"/></g>
        <g className="journey-coin"><ellipse cy="27" rx="20" ry="4" fill="#14324f" opacity=".1"/><circle r="24" fill="url(#gift-gold)" stroke="#fff0bc" strokeWidth="2"/><circle r="18" stroke="#b7852c" strokeOpacity=".6"/><text x="0" y="9" textAnchor="middle" fill="#805c1b" fontSize="27" fontFamily="Arial,sans-serif">₹</text></g>
        <circle className="journey-glow" cx="450" cy="145" r="105" fill="url(#gift-light)"/>
        <g className="journey-giving"><path d="M450 168Q320 200 264 245M450 168V245M450 168Q580 200 636 245" stroke="#d7b665" strokeWidth="2" strokeDasharray="4 7"/><circle cx="450" cy="145" r="26" fill="#fff"/><path d="M450 137C438 123 425 142 450 157C475 142 462 123 450 137Z" fill="#ca827c"/></g>
        <g className="journey-care care-meal"><ellipse cx="264" cy="340" rx="74" ry="8" fill="#14324f" opacity=".07"/><path d="M201 291H327C321 334 301 342 264 342C227 342 207 334 201 291Z" fill="url(#gift-bowl)"/><ellipse cx="264" cy="290" rx="63" ry="15" fill="#e4efdc"/><path d="M213 286C229 254 287 247 311 286Z" fill="#fff9df"/>{Array.from({length:18},(_,i)=><ellipse key={i} cx={228+i%6*13} cy={274+Math.floor(i/6)*5} rx="4" ry="1.5" fill="#e4d9b1" transform={`rotate(${i%2?24:-18} ${228+i%6*13} ${274+Math.floor(i/6)*5})`}/>)}<circle cx="307" cy="280" r="9" fill="#d99564"/><path d="M211 280C198 262 214 253 227 272C232 252 246 258 236 278Z" fill="#7b9b54"/><path className="journey-steam" d="M249 249C237 236 259 233 251 219M272 246C260 233 282 230 274 216" stroke="#93a6b3" strokeWidth="2" strokeLinecap="round"/></g>
        <g className="journey-care care-learning"><ellipse cx="450" cy="340" rx="69" ry="8" fill="#14324f" opacity=".07"/><path d="M393 287L446 299L502 284V326L447 341L393 329Z" fill="#d4a65e"/><path d="M398 280L447 292L497 279V319L447 333L398 321Z" fill="#fff9e9"/><path d="M394 280L447 292L502 278V321L447 336L394 324Z" stroke="#bd985b" strokeWidth="3"/><path d="M447 293V331M405 292L437 301M405 301L437 309M458 303L489 294M458 312L489 303" stroke="#d4c5a5" strokeWidth="2"/><path d="M476 266L493 231L500 235L483 270L475 275Z" fill="#ce8c78"/><path d="M475 275L476 266L483 270Z" fill="#645442"/></g>
        <g className="journey-care care-home"><ellipse cx="636" cy="340" rx="72" ry="8" fill="#14324f" opacity=".07"/><path d="M588 287L636 251L684 287V337H588Z" fill="#e7c8a4"/><path d="M578 290L636 245L694 290" stroke="#758fa5" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/><path d="M625 300H647V337H625Z" fill="#fff4cf"/><path d="M599 294H614V309H599ZM658 294H673V309H658Z" fill="#fff8e9"/><path d="M627 273Q636 259 645 273Q651 284 636 292Q621 284 627 273Z" fill="#bf7973"/></g>
      </svg>
      <div className="journey-labels"><span>A warm meal</span><span>A chance to learn</span><span>A place to belong</span></div>
    </div>
    <div className="journey-bottom"><span>From kindness to possibility.</span><div aria-hidden="true"><i/><i/><i/></div></div>
  </dialog>, document.body);
}
