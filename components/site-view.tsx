'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Heart, HeartHandshake, Mail, MapPin, Menu, Pencil, Phone, Users, X, MoveLeft, MoveRight, Plus } from 'lucide-react';
import type { Page, Section, Site } from '@/lib/model';
import { DEFAULT_COPY } from '@/lib/model';
import { HomeBanner } from './home-banner';
import { OrbitingShowcase } from './orbiting-showcase';
import { DonationRibbon } from './donation-ribbon';
import { DonationNotice } from './donation-notice';
import { WhatsAppChat, whatsappNumber } from './giving-contact';
import { TreePine } from 'lucide-react';
import './christmas.css';
import { SiteFooter } from './site-footer';
import { LocationsSection } from './locations-section';
import { AlumniStrip } from './alumni-strip';
import { BackToTop } from './back-to-top';
import { SponsorshipForm } from './sponsorship-form';
import { DonationForm, EnquiryForm } from './forms';
import { KindnessHeart, WhatsAppIcon } from './kindness-effects';
import { PACKAGE_BACKGROUND_IMAGES } from '@/lib/donation-package';

function Photo({ src, alt, priority = false, className = '', sizes = '(max-width: 700px) 100vw, (max-width: 1100px) 60vw, 900px' }: { src: string; alt: string; priority?: boolean; className?: string; sizes?: string }) {
  if (!src) return <div className={`photo empty-photo ${className}`}/>;
  return <div className={`photo ${className}`}><Image src={src} alt={alt} fill sizes={sizes} quality={100} priority={priority} unoptimized={src.startsWith('https:') || src.endsWith('.gif')} style={{ objectFit: 'cover' }}/></div>;
}
function SiteLink({ href, children, className = '', onClick }: { href: string; children: React.ReactNode; className?: string; onClick?: () => void }) {
  return <Link href={href || '/contact'} className={className} onClick={onClick} {...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</Link>;
}
export function SiteView({ site, page, onEdit, onAdd, children }: { children?: React.ReactNode; site: Site; page: Page; onEdit?: (id: string) => void; onAdd?: (afterId: string | null) => void }) {
  const lightboxTrigger = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false); const [lightbox, setLightbox] = useState<{ images: Section['images']; index: number } | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const cancelHover = () => {
    if (hoverTimer.current !== null) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  const closeNavigation = () => { cancelHover(); setOpenDropdown(null); setMobile(false); };
  const s = site.settings; const copy = { ...DEFAULT_COPY, ...s.copy }; const home = page.path === '/';
  const phone = whatsappNumber(s.social);
  const leadingDonation = page.kind === 'donate' ? page.sections.find(section => section.type === 'donation') : undefined;
  const dynamicBackdrop = (selectedPackageId && PACKAGE_BACKGROUND_IMAGES[selectedPackageId]) || page.heroImage;

  useEffect(() => {
    cancelHover(); setOpenDropdown(null); setMobile(false); setLightbox(null);
    return cancelHover;
  }, [page.path]);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!headerRef.current?.contains(e.target as Node)) closeNavigation();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const summary = headerRef.current?.querySelector<HTMLDetailsElement>('details[open]')?.querySelector('summary');
      if (headerRef.current?.contains(document.activeElement)) {
        const toggle = headerRef.current?.querySelector<HTMLButtonElement>('.mobile-toggle');
        (toggle && toggle.getClientRects().length ? toggle : summary)?.focus();
      }
      closeNavigation();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  useEffect(() => {
    if (!lightbox) return;
    const old = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox(l => l && ({ ...l, index: (l.index + 1) % l.images.length }));
      if (e.key === 'ArrowLeft') setLightbox(l => l && ({ ...l, index: (l.index - 1 + l.images.length) % l.images.length }));
    };
    document.addEventListener('keydown', fn); return () => { document.body.style.overflow = old; document.removeEventListener('keydown', fn); lightboxTrigger.current?.focus(); };
  }, [!!lightbox]);
  const edit = (id: string) => onEdit && <button className="edit-marker" onClick={() => onEdit(id)} aria-label={`Edit ${id === 'hero' ? 'page introduction' : 'section'}`}><Pencil size={14}/><span>Edit</span></button>;
  return <div className={`site-view ${onEdit ? 'editing' : ''}`} data-theme={s.theme || 'blue'}>
    <a href="#main" className="skip-link">Skip to content</a>
    {!leadingDonation && <DonationRibbon/>}
    <header ref={headerRef} className="site-header"><div className="container header-inner">
      <Link href="/" className="brand" onClick={closeNavigation} aria-label={`${s.name} home`}><Image src={s.logo} alt={s.name} width={313} height={75} quality={100} priority unoptimized/></Link>
      <nav aria-label="Main navigation" className={mobile ? 'main-nav open' : 'main-nav'}>
        <Link href="/" onClick={closeNavigation} className={home ? 'active' : ''} aria-current={home ? 'page' : undefined}>Home</Link>
        {s.navigation.filter(nav => nav.href !== '/').map((nav, i) => nav.children.length && !/^about(?: us)?$/i.test(nav.label.trim()) ? <details key={i} className="nav-dropdown" open={openDropdown === i}
          onPointerEnter={e => {
            cancelHover();
            if (e.pointerType !== 'mouse' || mobile || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
            setOpenDropdown(i);
          }}
          onPointerLeave={e => {
            cancelHover();
            if (e.pointerType === 'mouse' && !mobile) hoverTimer.current = setTimeout(() => { setOpenDropdown(current => current === i ? null : current); hoverTimer.current = null; }, 150);
          }}>
          <summary aria-expanded={openDropdown === i} onClick={e => {
            e.preventDefault(); cancelHover(); setOpenDropdown(current => current === i ? null : i);
          }}>{nav.label}<ChevronDown size={13}/></summary>
          <div className="dropdown-menu"><SiteLink href={nav.href} onClick={closeNavigation}>{nav.label}<ArrowUpRight size={13} aria-hidden="true"/></SiteLink>{nav.children.filter(child => child.href !== nav.href).map((child,j) => <SiteLink key={j} href={child.href} onClick={closeNavigation}>{child.label}<ArrowUpRight size={13} aria-hidden="true"/></SiteLink>)}</div>
        </details> : <SiteLink key={i} href={nav.href} onClick={closeNavigation} className={`${page.path === nav.href ? 'active' : ''} ${nav.href === '/contact' ? 'nav-contact' : ''}`}>{nav.href === '/contact' ? 'Contact us' : nav.label}</SiteLink>)}
        <Link className="button nav-donate" href="/donate" onClick={closeNavigation}>{s.donateLabel}<Heart size={15}/></Link>
      </nav>
      {leadingDonation && !onEdit && phone && !mobile && !lightbox && <WhatsAppChat phone={phone}/>}
      <button className="mobile-toggle" aria-expanded={mobile} aria-label={mobile ? 'Close navigation' : 'Open navigation'} onClick={() => { cancelHover(); setOpenDropdown(null); setMobile(!mobile); }}>{mobile ? <X/> : <Menu/>}</button>
    </div></header>
    {!onEdit && !leadingDonation && <DonationNotice/>}
    <main id="main" className="page-enter" key={page.path}>
      {home ? <>
        <section className="home-hero editable"><HomeBanner page={page} settings={s} editing={!!onEdit}/>{edit('hero')}</section>
        {s.packages?.some(p => p.id === 'christmas-appeal' && p.active) && (
          <section className="container christmas-appeal">
            <Photo src="/media/legacy/img-img-event2.jpg" alt="Christmas celebration at Hill Charity" sizes="(max-width: 680px) 100vw, 44vw"/>
            <div>
              <span><TreePine aria-hidden="true" size={20}/>Christmas appeal</span>
              <h2>Share a Christmas meal</h2>
              <p>Help bring new clothes, sweets and a festive meal to children and elders at Hill Charity.</p>
              <Link href="/donate?package=christmas-appeal">Give this Christmas <ArrowRight size={18}/></Link>
            </div>
          </section>
        )}
        <OrbitingShowcase />
      </> : leadingDonation ? <section id={leadingDonation.id} className="give-stage">
        <div className="give-layout">
          <div className="give-story">
            <Photo src={dynamicBackdrop} alt="" priority sizes="(max-width: 760px) 100vw, 480px"/>
            <div>
              <h1>{selectedPackageId === 'christmas-appeal' ? 'Share a Christmas meal' : page.heroTitle}</h1>
              <p>{page.heroSummary}</p>
              {page.sections.some(section => section.type === 'sponsorship') && <a href="#sponsorship">Sponsor a child <ArrowUpRight size={16}/></a>}
            </div>
          </div>
          <DonationForm packages={s.packages || []} onPackageChange={setSelectedPackageId}/>
        </div>
      </section> : <section className={`inner-hero editable ${page.path === '/faq' ? 'faq-hero' : ''} ${page.kind === 'donate' ? 'donate-hero' : ''}`}><div className="container inner-hero-grid"><div><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{page.navLabel}</span></div><div className="eyebrow">{page.eyebrow}</div><h1>{page.heroTitle}</h1>{page.heroSummary && <p>{page.heroSummary}</p>}{page.kind === 'donate' && <div className="giving-links">{page.sections.find(s=>s.type==='donation')&&<a href={`#${page.sections.find(s=>s.type==='donation')!.id}`} className="text-link">Give once<ArrowRight size={16}/></a>}{page.sections.find(s=>s.type==='sponsorship')&&<a href={`#${page.sections.find(s=>s.type==='sponsorship')!.id}`} className="text-link">Sponsor a child<ArrowRight size={16}/></a>}</div>}{page.eventDate && <p><time dateTime={page.eventDate}>{new Date(page.eventDate+'T12:00:00').toLocaleDateString('en-IN',{dateStyle:'long'})}</time></p>}</div><Photo src={page.heroImage} alt={page.heroAlt} priority/></div>{edit('hero')}</section>}
      {onAdd && <div className="insert-first"><button className="insert-section-button" onClick={() => onAdd(leadingDonation?.id ?? null)}><Plus size={15}/>Add section</button></div>}
      {['/volunteer', '/individual', '/corporate'].includes(page.path) && <GetInvolvedPathways currentPath={page.path}/>}
      {page.sections.filter(section => section.id !== leadingDonation?.id).map((section,index) => <section key={section.id} id={section.id} className={`content-section section-${section.type} editable ${section.type === 'split' && index % 2 ? 'reverse' : ''}`}>
        {section.type === 'highlights' ? <div className="container highlights">{section.text.split('\n').filter(Boolean).map((line,i) => { const emphasis = line.match(/\b\d{4}\b|Thoothukudi|Seven/i); return <div key={i}>{emphasis ? <p aria-label={line}><small aria-hidden="true">{line.replace(emphasis[0], '').trim()}</small><strong aria-hidden="true">{emphasis[0]}</strong></p> : <p>{line}</p>}</div>; })}</div> : section.type === 'split' ? <div className="container split-grid"><div className="split-visual"><Photo src={section.image} alt={section.imageAlt}/><span className="image-corner"/></div><div className="section-copy"><div className="eyebrow">{section.eyebrow || 'OUR COMMUNITY'}</div><h2>{section.title}</h2><Text text={section.text}/>{section.buttonLabel && <SiteLink className="text-link underline-link" href={section.buttonHref}>{section.buttonLabel}<ArrowUpRight size={18}/></SiteLink>}</div></div> : section.type === 'programmes' ? <div className="container"><div className="section-heading"><div><div className="eyebrow">{section.eyebrow || 'OUR WORK'}</div><h2>{section.title}</h2></div><div><p>{section.text}</p>{home && <Link href="/causes" className="text-link">{copy.allProgrammes}<ArrowUpRight size={17}/></Link>}</div></div><div className="programme-grid">{site.pages.filter(p => p.kind === 'programme').slice(0, home ? 3 : 100).map((p,i) => <Link href={p.path} key={p.path} className="programme-card"><div className="card-photo-wrap"><Photo src={p.heroImage} alt={p.heroAlt}/><span className="programme-number">0{i+1}</span></div><div className="programme-copy"><h3>{p.title}</h3><p>{p.heroSummary}</p><span className="card-link">{s.programmeLabel}<ArrowUpRight size={18}/></span></div></Link>)}</div></div> : section.type === 'sponsorship' ? <div className="container sponsorship-grid"><div className="sponsorship-story"><div className="eyebrow">{section.eyebrow || 'CHILD SPONSORSHIP'}</div><h2>{section.title}</h2><Text text={section.text}/><Photo src={section.image} alt={section.imageAlt}/><Link href="/child" className="text-link">Our children’s home<ArrowUpRight size={17}/></Link></div><SponsorshipForm/></div> : section.type === 'donation' ? <div className="container donation-grid"><div className="section-copy"><div className="eyebrow">{copy.donationEyebrow}</div><h2>{section.title}</h2><Text text={section.text}/>{!home && <CharityQuote text={copy.charityQuote} author={copy.charityQuoteAuthor}/>}<div className="donation-note"><Heart size={23} strokeWidth={1.3}/><span>{copy.donationNote}</span></div></div><DonationForm compact={home} packages={s.packages || []} onPackageChange={setSelectedPackageId}/></div> : ['contact','volunteer','corporate'].includes(section.type) ? <div className="container contact-grid"><div className="section-copy"><div className="eyebrow">GET IN TOUCH</div><h2>{section.title}</h2>{section.text && <Text text={section.text}/>}<ContactDetails site={site}/></div><div className="form-card"><EnquiryForm kind={section.type as 'contact'|'volunteer'|'corporate'}/></div></div> : section.type === 'gallery' ? <div className="container"><div className="section-heading"><div><div className="eyebrow">{copy.galleryEyebrow}</div><h2>{section.title}</h2></div><div><p>{section.text}</p>{section.buttonLabel && <SiteLink className="text-link" href={section.buttonHref}>{section.buttonLabel}<ArrowUpRight size={17}/></SiteLink>}</div></div><div className={`gallery-grid ${home ? 'home-gallery' : ''}`}>{section.images.map((im,i) => <figure key={`${im.src}-${i}`}><button className="gallery-button" aria-label={`View photograph ${i+1}: ${im.alt}`} onClick={e => { lightboxTrigger.current=e.currentTarget; setLightbox({images:section.images,index:i}); }}><Photo src={im.src} alt={im.alt}/><span className="gallery-expand"><ArrowUpRight size={20}/></span></button>{im.caption && <figcaption>{im.caption}</figcaption>}</figure>)}</div></div> : section.type === 'updates' ? <div className="container"><div className="eyebrow">LATEST UPDATES</div><h2>{section.title}</h2><Text text={section.text}/><div className="programme-grid">{site.pages.filter(p => p.kind==='event').map(p => <Link href={p.path} className="programme-card" key={p.path}><Photo src={p.heroImage} alt={p.heroAlt}/><div className="programme-copy"><time>{p.eventDate}</time><h3>{p.title}</h3><p>{p.heroSummary}</p></div></Link>)}</div></div> : <div className="container prose-section"><div className="eyebrow">{section.eyebrow || 'HILL CHARITY'}</div><h2>{section.title}</h2><Text text={section.text}/>{section.images.map((im,i) => <Photo key={i} src={im.src} alt={im.alt} className="document-photo" sizes="(max-width: 700px) 100vw, 900px"/>)}{section.links.length > 0 && <div className="resource-links">{section.links.map((link,i) => <SiteLink key={i} href={link.href}>{link.label}<ArrowUpRight size={18}/></SiteLink>)}</div>}{section.buttonLabel && <SiteLink className="button" href={section.buttonHref}>{section.buttonLabel}<ArrowUpRight size={18}/></SiteLink>}</div>}
        {edit(section.id)}
        {onAdd && <button className="insert-section-button section-boundary" aria-label={`Add section after ${section.title || section.type}`} onClick={() => onAdd(section.id)}><Plus size={15}/>Add section</button>}
      </section>)}
      {children}
      {page.path === '/contact' && <LocationsSection locations={s.locations || []} onEdit={onEdit ? () => onEdit('settings') : undefined}/>}
      {page.path === '/alumni' && <AlumniStrip stories={s.alumni || []} onEdit={onEdit ? () => onEdit('alumni') : undefined}/>}
      {page.kind !== 'donate' && <section className="support-banner editable"><div className="container"><KindnessHeart/><div><div className="eyebrow">{copy.volunteerEyebrow}</div><h2>{s.supportTitle}</h2><p>{s.supportText}</p></div><Link href="/volunteer" className="button cream-button">{s.volunteerLabel}<ArrowUpRight size={18}/></Link></div>{edit('settings')}</section>}
    </main>
    <SiteFooter site={site}>{edit('settings')}</SiteFooter>
    {!leadingDonation && !onEdit && phone && !mobile && !lightbox && <WhatsAppChat phone={phone}/>}
    {!onEdit && <BackToTop/>}
    {lightbox && <Lightbox images={lightbox.images} index={lightbox.index} close={() => setLightbox(null)} move={delta => setLightbox(l => l && ({ ...l, index: (l.index+delta+l.images.length)%l.images.length }))}/>}
  </div>;
}

function Text({ text }: { text: string }) { return <>{text.split('\n\n').filter(Boolean).map((p,i) => <p className="body-copy" key={i}>{p}</p>)}</>; }
function ContactDetails({ site }: { site: Site }) {
  const s=site.settings;
  return <div className="contact-details"><div><MapPin/><div><h3>Head office</h3><p>{s.address}</p></div></div><div><MapPin/><div><h3>Regional office</h3><p>{s.regionalAddress}</p></div></div><div><Phone/><div>{s.phones.map(p => <a key={p} href={`tel:${p.replace(/\s/g,'')}`}>{p}</a>)}</div></div><div><Mail/><a href={`mailto:${s.email}`}>{s.email}</a></div>{s.social.map((link,i) => <SiteLink className={/whatsapp/i.test(link.label) || /(?:wa\.me|whatsapp\.com)/i.test(link.href) ? "contact-whatsapp" : "text-link"} key={i} href={link.href}>{(/whatsapp/i.test(link.label) || /(?:wa\.me|whatsapp\.com)/i.test(link.href)) && <WhatsAppIcon/>}{link.label}<ArrowUpRight size={16}/></SiteLink>)}</div>;
}
function Lightbox({images,index,close,move}:{images:Section['images'];index:number;close:()=>void;move:(d:number)=>void}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" tabIndex={-1} ref={ref} onClick={close} onKeyDown={e => { if(e.key==='Tab'){e.preventDefault();const buttons=Array.from(e.currentTarget.querySelectorAll('button'));const current=buttons.indexOf(document.activeElement as HTMLButtonElement);buttons[(current+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();} }}><button className="lightbox-close" onClick={close} aria-label="Close photo viewer"><X/></button><button className="lightbox-prev" onClick={e=>{e.stopPropagation();move(-1);}} aria-label="Previous photo"><MoveLeft/></button><figure onClick={e=>e.stopPropagation()}><img src={images[index].src} alt={images[index].alt}/><figcaption>{images[index].caption || images[index].alt}<span>{index+1} / {images.length}</span></figcaption></figure><button className="lightbox-next" onClick={e=>{e.stopPropagation();move(1);}} aria-label="Next photo"><MoveRight/></button></div>;
}

function CharityQuote({text,author}:{text:string;author:string}) { return text ? <figure className="charity-quote"><blockquote lang="ta">{text}</blockquote>{author&&<figcaption>- <cite>{author}</cite></figcaption>}</figure> : null; }

function GetInvolvedPathways({ currentPath }: { currentPath: string }) {
  const pathways = [
    {
      title: 'Volunteer Care',
      summary: 'Teach in study circles, mentor youth, or support elder care initiatives.',
      href: '/volunteer',
      action: 'Volunteer with us',
      icon: <Users size={20} />
    },
    {
      title: 'Individual Giving',
      summary: 'Sponsor one-day meals, child development, or festive support packages.',
      href: '/donate',
      action: 'Donate online',
      icon: <Heart size={20} />
    },
    {
      title: 'Corporate Partnerships',
      summary: 'Sponsor infrastructure, CSR projects, and education programmes.',
      href: '/corporate',
      action: 'Partner with us',
      icon: <HeartHandshake size={20} />
    }
  ];

  return (
    <section className="pathways-section" aria-label="Ways to get involved">
      <div className="container">
        <div className="pathways-header">
          <div className="eyebrow">GET INVOLVED</div>
          <h2>Pathways to Support</h2>
          <p>Choose the support avenue that matches your capacity and commitment.</p>
        </div>
        <div className="pathways-grid">
          {pathways.map(p => {
            const isCurrent = p.href === currentPath || (p.href === '/donate' && currentPath === '/individual');
            return (
              <div key={p.href} className={`pathway-card ${isCurrent ? 'is-current' : ''}`}>
                <div className="pathway-icon-wrap">{p.icon}</div>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <Link href={p.href} className={`pathway-link ${isCurrent ? 'pathway-active' : ''}`}>
                  <span>{p.action}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
