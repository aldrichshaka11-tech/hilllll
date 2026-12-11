import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import type { Site } from '@/lib/model';
import { WhatsAppIcon } from './kindness-effects';

export function SiteFooter({ site, children }: { site: Site; children?: React.ReactNode }) {
  const s = site.settings;
  const programmes = site.pages.filter(page => page.kind === 'programme');
  return <footer className="site-footer charity-footer editable">
    <div className="container">
      <div className="footer-overview">
        <div className="footer-identity">
          <Link href="/" className="brand" aria-label="Hill Charity home"><Image src={s.logo} alt={s.name} width={313} height={75} unoptimized/></Link>
          <p>{s.footerText}</p>
          <div className="footer-social-links">{s.social.map((link, index) => <a key={index} className={/whatsapp/i.test(link.label) || /(?:wa\.me|whatsapp\.com|wasap\.my)/i.test(link.href) ? "whatsapp-link" : undefined} href={link.href} target={link.href.startsWith('https:') ? '_blank' : undefined} rel={link.href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{/whatsapp/i.test(link.label) || /(?:wa\.me|whatsapp\.com)/i.test(link.href) ? <WhatsAppIcon/> : <ArrowUpRight size={18}/>}<span>{link.label}</span></a>)}</div>
          <span className="footer-registration">Registration no. {s.registration}</span>
        </div>
        <div className="footer-community">
          <div className="footer-actions">
            <div>
              <h2>Make a donation to Hill Charity</h2>
              <p>Your support makes a difference.</p>
              <form action="/donate" method="get" className="footer-giving">
                <label><span aria-hidden="true">₹</span><input aria-label="Donation amount in rupees" name="amount" type="number" inputMode="numeric" min="1" max="1000000" step="1" placeholder="Amount" required onWheel={e => e.currentTarget.blur()}/></label>
                <button type="submit">Donate now<ArrowUpRight size={16}/></button>
              </form>
            </div>
            <div className="footer-reach">
              <h2>Let’s stay connected</h2>
              <p>We’d love to hear from you.</p>
              <a href={`mailto:${s.email}`}><Mail size={17}/><span>{s.email}</span></a>
              {s.phones.map(phone => <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`}><Phone size={16}/>{phone}</a>)}
            </div>
          </div>
          <div className="footer-offices">
            {[{ title: 'Head office', address: s.address }, { title: 'Regional office', address: s.regionalAddress }].filter(office => office.address).map(office => <div className="footer-office" key={office.title}>
              <div><span className="office-pin"><MapPin size={19}/></span><h3>{office.title}</h3></div>
              <address>{office.address}</address>
            </div>)}
          </div>
        </div>
      </div>
      <nav className="footer-navigation" aria-label="Footer navigation">
        <div><h3>Our work</h3>{programmes.map(page => <Link key={page.path} href={page.path}>{page.title}</Link>)}</div>
        <div><h3>Get involved</h3><Link href="/volunteer">Volunteer</Link><Link href="/individual">Individual support</Link><Link href="/corporate">Corporate partnership</Link><Link href="/contact">Contact us</Link></div>
        <div><h3>Explore</h3><Link href="/faq">Frequently asked questions</Link><Link href="/gallery">Gallery</Link>{site.pages.some(page => page.path === '/annual') && <Link href="/annual">Annual reports</Link>}{site.pages.some(page => page.path === '/news') && <Link href="/news">Newsletters</Link>}<Link href="/causes">Our programmes</Link></div>
      </nav>
      <div className="footer-legal"><nav aria-label="Policies"><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms &amp; conditions</Link><Link href="/refund-policy">Donation enquiries</Link></nav><span>© {new Date().getFullYear()} {s.legalName}</span></div>
    </div>
    {children}
  </footer>;
}
