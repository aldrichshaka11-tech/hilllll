'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const messages = [
  { text: 'A little care can change a life.', lang: 'en' },
  { text: 'அன்பை பகிர்வோம். வாழ்வை உயர்த்துவோம்.', lang: 'ta' },
  { text: 'Help a child learn. Help hope grow.', lang: 'en' },
  { text: 'ஒரு சிறு உதவி. ஒரு புதிய நம்பிக்கை.', lang: 'ta' },
  { text: 'Make room for kindness today.', lang: 'en' },
  { text: 'A warm meal. A little more hope.', lang: 'en' },
];

export function DonationRibbon() {
  const [hovered, setHovered] = useState(false);

  return (
    <aside
      className={`donation-ribbon${hovered ? ' is-paused' : ''}`}
      aria-label="Support Hill Charity"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="ribbon-accessible">Small acts of kindness make a difference. Support Hill Charity.</span>
      <div className="ribbon-window">
        <div className="ribbon-track">
          {[0, 1].map(group => (
            <div className="ribbon-group" key={group} aria-hidden={group === 1}>
              {messages.map((message, item) => (
                <div className="ribbon-item" key={item}>
                  <span className="ribbon-quote" lang={message.lang}>{message.text}</span>
                  <Link href="/donate" className="ribbon-donate-inline" tabIndex={group === 1 ? -1 : undefined}>
                    <span>Donate now</span>
                    <ArrowUpRight size={13} strokeWidth={2.2} />
                  </Link>
                  <span className="ribbon-bullet" aria-hidden="true">•</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
