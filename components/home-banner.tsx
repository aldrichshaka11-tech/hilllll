'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, HandHeart, Pause, Play, Users, X } from 'lucide-react';
import type { Page, Site } from '@/lib/model';
import { homeSlides } from '@/lib/site-content';
import { videoEmbed } from '@/lib/hero-media';

// Apply the restored versions only to these three legacy carousel photos.
const carouselPhotos: Record<string, string> = {
  '/media/legacy/img-img-slider2.png': '/media/legacy/home-school-supplies.webp',
  '/media/legacy/img-img-home.png': '/media/legacy/home-classroom.webp',
  '/media/legacy/img-img-slider8.jpg': '/media/legacy/home-community.webp',
};
export function HomeBanner({ page, settings, editing = false, snowfall = false }: {
  page: Page;
  settings: Site['settings'];
  editing?: boolean;
  snowfall?: boolean;
}) {
  const configuredSlides = homeSlides(page).filter(slide => slide.image);
  const slides = configuredSlides.length ? configuredSlides : page.heroImage ? [{ image: page.heroImage, alt: page.heroAlt, title: '', summary: '', video: '' }] : [];
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [video, setVideo] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = Math.min(index, Math.max(0, slides.length - 1));
  const slide = slides[current];
  const showSnow = snowfall && !reduced && !editing;
  const motionLabel = slides.length > 1 ? 'slideshow' : 'snowfall';
  const rotating = slides.length > 1 && !paused && !hovered && !focused && !reduced && !hidden && !video && !editing;
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReduced(motion.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion(); updateVisibility();
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => { motion.removeEventListener('change', updateMotion); document.removeEventListener('visibilitychange', updateVisibility); };
  }, []);
  useEffect(() => {
    if (!rotating) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % slides.length), 8000);
    return () => clearInterval(timer);
  }, [rotating, slides.length]);
  useEffect(() => {
    if (!video) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal();
    return () => { document.body.style.overflow = oldOverflow; trigger.current?.focus(); };
  }, [video]);
  const choose = (next: number) => { setIndex((next + slides.length) % slides.length); };
  return <>
    <div className="home-banner" role="region" aria-roledescription="carousel" aria-label="Hill Charity stories"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="banner-images" aria-live="off">
        {slides.map((item, i) => <div key={`${item.image}-${i}`} className={`banner-image ${i === current ? 'is-active' : ''}`} aria-hidden={i !== current}>
          <Image src={carouselPhotos[item.image] ?? item.image} alt={item.alt} fill sizes="100vw" quality={100} priority={i === 0} unoptimized={item.image.startsWith('https:') || item.image.endsWith('.gif')} style={{ objectFit: 'cover' }}/>
        </div>)}
      </div>
      <div className="banner-shade"/>
      {showSnow && <div className="christmas-snow" aria-hidden="true" data-paused={paused || hidden || !!video}/>}
      <div className="container banner-content">
        <div className="banner-copy" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
          <div className="eyebrow">{page.eyebrow}</div>
          <h1>{slide?.title || page.heroTitle}</h1>
          <p>{slide?.summary || page.heroSummary}</p>
          <div className="banner-actions"><form action="/donate" method="get" className="banner-giving"><label><span aria-hidden="true">₹</span><input aria-label="Donation amount in rupees" name="amount" type="number" inputMode="numeric" min="1" max="1000000" step="1" placeholder="Amount" required onWheel={e => e.currentTarget.blur()}/></label><button type="submit">{settings.donateLabel || 'Donate now'}<ArrowRight size={18}/></button></form><Link href={settings.homeSecondaryHref || '/causes'} className="banner-secondary">{settings.homeSecondaryLabel || 'Explore our work'}<ArrowRight size={17}/></Link></div>
        </div>
        {slide?.video && videoEmbed(slide.video) && <button ref={trigger} className="banner-play" aria-label="Play story video" onClick={() => { setVideo(videoEmbed(slide.video)); }}><Play size={28} fill="currentColor"/><span>Watch our story</span></button>}
      </div>
      <div className="container banner-bottom">{(slides.length > 1 || showSnow) && <div className="banner-controls">
        {slides.length > 1 && <>
        <button aria-label="Previous slide" onClick={() => choose(current - 1)}><ChevronLeft size={19}/></button>
        <div className="banner-dots">{slides.map((_, i) => <button key={i} aria-label={`Show slide ${i + 1}`} aria-pressed={i === current} onClick={() => choose(i)}><span/></button>)}</div>
        <span className="banner-count">{String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
        <button aria-label="Next slide" onClick={() => choose(current + 1)}><ChevronRight size={19}/></button>
        </>}
        <button aria-label={`${paused ? 'Resume' : 'Pause'} ${motionLabel}`} aria-pressed={paused}
          aria-description={showSnow && slides.length > 1 ? 'Also controls snowfall' : undefined}
          onClick={() => setPaused(value => !value)}>{paused ? <Play size={17}/> : <Pause size={17}/>}</button>
      </div>}</div>
    </div>
    <nav className="container home-pathways" aria-label="Ways to help">
      <Link href="/donate">
        <span className="pathway-icon"><HandHeart aria-hidden="true"/></span>
        <div><h2>Make a donation</h2><p>Support everyday care.</p></div>
        <ArrowRight size={20} aria-hidden="true"/>
      </Link>
      <Link href="/volunteer">
        <span className="pathway-icon"><Users aria-hidden="true"/></span>
        <div><h2>Give your time</h2><p>Volunteer with us.</p></div>
        <ArrowRight size={20} aria-hidden="true"/>
      </Link>
      <Link href="/causes">
        <span className="pathway-icon"><BookOpen aria-hidden="true"/></span>
        <div><h2>See our work</h2><p>Explore our programmes.</p></div>
        <ArrowRight size={20} aria-hidden="true"/>
      </Link>
    </nav>
    {video && <dialog ref={dialog} className="story-dialog" aria-label="Hill Charity story video" onCancel={() => setVideo(null)} onClose={() => setVideo(null)} onClick={e => { if (e.target === e.currentTarget) setVideo(null); }}>
      <div className="story-video"><button autoFocus aria-label="Close video" onClick={() => setVideo(null)}><X size={24}/></button><iframe src={video} title="Hill Charity story" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div>
    </dialog>}
  </>;
}
