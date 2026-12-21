import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Gift, TreePine } from 'lucide-react';
import './christmas.css';

export function ChristmasRibbon() {
  return (
    <a className="christmas-ribbon" href="#christmas-appeal">
      <Gift size={17} aria-hidden="true"/>
      <span>Share a meal this Christmas</span>
      <ArrowDown size={15} aria-hidden="true"/>
    </a>
  );
}

// Folded stars echo the paper lantern in the celebration photo.
function PaperStar({ size, drop }: { size: number; drop: number }) {
  const thread = 100 * drop / size;
  return (
    <svg width={size} height={size + drop} viewBox={`0 0 100 ${100 + thread}`} aria-hidden="true">
      <path d={`M50 0v${thread}`} stroke="currentColor" strokeWidth="2"/>
      <g transform={`translate(50 ${50 + thread})`} fill="currentColor">
        {[0, 72, 144, 216, 288].map(angle => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M0 0V-50L11-15Z"/>
            <path d="M0 0V-50L-11-15Z" opacity=".65"/>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function ChristmasAppeal() {
  return (
    <section id="christmas-appeal" className="container christmas-appeal" aria-labelledby="christmas-title" tabIndex={-1}>
      <Image src="/media/legacy/img-img-event2.jpg" width={1200} height={857}
        alt="Children gathered beneath a Christmas star at Hill Charity"
        sizes="(max-width: 760px) 100vw, (max-width: 1340px) 44vw, 546px"/>
      <div className="christmas-copy">
        <div className="christmas-stars" aria-hidden="true">
          <PaperStar size={26} drop={24}/>
          <PaperStar size={42} drop={46}/>
          <PaperStar size={20} drop={14}/>
        </div>
        <span className="christmas-label"><TreePine size={18} aria-hidden="true"/>Christmas appeal</span>
        <h2 id="christmas-title">Share a <em>Christmas</em> meal</h2>
        <p>Help provide a festive meal, new clothes and sweets for children and elders at Hill Charity.</p>
        <Link href="/donate?package=christmas-appeal">Give this Christmas <ArrowRight size={18} aria-hidden="true"/></Link>
      </div>
    </section>
  );
}
