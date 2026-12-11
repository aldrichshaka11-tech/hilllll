'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { CareGlobe } from './care-globe';
import {
  GraduationCap,
  HeartHandshake,
  Home,
  Heart,
  Utensils,
  Gift,
  Sparkles,
  PartyPopper,
  Users,
  HeartPulse,
  MapPin,
  ArrowRight
} from 'lucide-react';

export interface OrbitItem {
  id: string;
  title: string;
  category: string;
  description: string;
  href: string;
  color: string;
  iconBg: string;
  icon: React.ReactNode;
}

const DONATION_ORBIT_ITEMS: OrbitItem[] = [
  {
    id: 'one-day-lunch',
    title: 'For One Day Lunch',
    category: 'SPONSOR MEALS',
    description: 'Midday meal for all 50+ children & elders',
    href: '/donate?package=one-day-lunch',
    color: '#ea580c',
    iconBg: '#fff7ed',
    icon: <Utensils size={20} color="#ea580c" />
  },
  {
    id: 'birthday',
    title: 'Birthday Celebration',
    category: 'SHARE THE JOY',
    description: 'Celebrate special birthdays with gifts & sweets',
    href: '/donate?package=birthday',
    color: '#db2777',
    iconBg: '#fdf2f8',
    icon: <Gift size={20} color="#db2777" />
  },
  {
    id: 'memorial',
    title: 'Memorial Donation',
    category: 'LOVING TRIBUTE',
    description: 'Honor departed loved ones with living care',
    href: '/donate?package=memorial',
    color: '#dc2626',
    iconBg: '#fef2f2',
    icon: <Heart size={20} color="#dc2626" />
  },
  {
    id: 'prayer',
    title: 'Prayer Donation',
    category: 'FAMILY BLESSINGS',
    description: 'Prayers for peace, health & recovery',
    href: '/donate?package=prayer',
    color: '#7c3aed',
    iconBg: '#f5f3ff',
    icon: <Sparkles size={20} color="#7c3aed" />
  },
  {
    id: 'festival',
    title: 'Festival Donation',
    category: 'FESTIVE CHEER',
    description: 'Festival clothes & treats for children',
    href: '/donate?package=festival',
    color: '#d97706',
    iconBg: '#fffbeb',
    icon: <PartyPopper size={20} color="#d97706" />
  },
  {
    id: 'full-child-care',
    title: 'Full Child Care',
    category: 'COMPREHENSIVE CARE',
    description: 'Monthly shelter, 3 meals, schooling & medical',
    href: '/donate?package=full-child-care',
    color: '#0891b2',
    iconBg: '#ecfeff',
    icon: <Home size={20} color="#0891b2" />
  },
  {
    id: 'education',
    title: 'Education Donation',
    category: 'BOOKS & TUITION',
    description: 'School fees, uniforms & stationery kit',
    href: '/donate?package=education',
    color: '#2563eb',
    iconBg: '#eff6ff',
    icon: <GraduationCap size={20} color="#2563eb" />
  },
  {
    id: 'health-support',
    title: 'Health Support',
    category: 'MEDICAL RELIEF',
    description: 'Doctor checkups, medicines & nutrition aid',
    href: '/donate?package=health-support',
    color: '#059669',
    iconBg: '#ecfdf5',
    icon: <HeartPulse size={20} color="#059669" />
  },
  {
    id: 'welfare',
    title: 'Welfare Donation',
    category: 'COMMUNITY CARE',
    description: 'Support for destitute elders & emergency relief',
    href: '/donate?package=welfare',
    color: '#4f46e5',
    iconBg: '#eef2ff',
    icon: <Users size={20} color="#4f46e5" />
  }
];

export function OrbitingShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);
  useEffect(() => { const media=matchMedia('(prefers-reduced-motion: reduce)'); const update=()=>setReduced(media.matches); update(); media.addEventListener('change',update); return ()=>media.removeEventListener('change',update); }, []);
  const [angle, setAngle] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 600 });
  const animFrameId = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Measure container dimensions for responsive orbit radii
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { clientWidth } = containerRef.current;
        setDimensions({
          width: clientWidth,
          height: Math.min(680, Math.max(520, clientWidth * 0.58))
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Continuous smooth orbit animation - ONLY pauses when hovering a specific card
  const animate = useCallback((currentTime: number) => {
    if (lastTimeRef.current !== null && !hoveredCard) {
      const delta = currentTime - lastTimeRef.current;
      // Smooth continuous orbit: ~360 degrees every 38 seconds
      const speed = 0.00035; 
      setAngle(prev => (prev + delta * speed) % (Math.PI * 2));
    }
    lastTimeRef.current = currentTime;
    animFrameId.current = requestAnimationFrame(animate);
  }, [hoveredCard]);

  useEffect(() => {
    if(reduced || dimensions.width < 640) return;
    lastTimeRef.current=null;
    animFrameId.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [animate, reduced, dimensions.width]);

  // Orbit radius scaled by container width
  const isMobile = dimensions.width < 640;
  const isTablet = dimensions.width < 960;

  const radiusX = isMobile ? dimensions.width * 0.42 : isTablet ? dimensions.width * 0.45 : 430;
  const radiusY = isMobile ? 120 : isTablet ? 170 : 210;
  const tiltAngle = -0.22; // slight tilted angle for 3D orbital plane

  const items = DONATION_ORBIT_ITEMS;
  const total = items.length;

  return (
    <section className="orbit-showcase-section" aria-label="Interactive Donation Schemes">
      <div className="orbit-section-header">
        <div className="orbit-badge">
          <span className="orbit-badge-dot" />
          <span className="orbit-badge-text">WAYS TO SUPPORT &amp; CELEBRATE</span>
        </div>
        <p className="orbit-section-sub">
          Food, learning, and care for our community.
        </p>
      </div>

      <div
        ref={containerRef}
        className="orbit-universe"
        style={{ height: `${dimensions.height}px` }}
        suppressHydrationWarning
      >
        {/* Orbital SVG Track Lines */}
        <svg className="orbit-svg-tracks" aria-hidden="true" viewBox="-500 -300 1000 600">
          <defs>
            <linearGradient id="orbitStroke1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="orbitStroke2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          {/* Elliptical orbit path 1 (tilted) */}
          <ellipse
            cx="0"
            cy="0"
            rx={radiusX}
            ry={radiusY}
            fill="none"
            stroke="url(#orbitStroke1)"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            transform="rotate(-12)"
          />

          {/* Secondary subtle orbital track */}
          <ellipse
            cx="0"
            cy="0"
            rx={radiusX * 0.88}
            ry={radiusY * 1.15}
            fill="none"
            stroke="url(#orbitStroke2)"
            strokeWidth="1.2"
            strokeDasharray="3 7"
            transform="rotate(18)"
          />

          {/* Orbit decorative accent points */}
          <circle cx={-radiusX * 0.7} cy={-radiusY * 0.45} r="3.5" fill="#f97316" opacity="0.8" />
          <circle cx={radiusX * 0.65} cy={radiusY * 0.55} r="3" fill="#3b82f6" opacity="0.75" />
          <circle cx={-radiusX * 0.45} cy={radiusY * 0.8} r="3" fill="#ea580c" opacity="0.7" />
          <circle cx={radiusX * 0.82} cy={-radiusY * 0.3} r="3.5" fill="#f97316" opacity="0.85" />
        </svg>

        {/* Central 3D Globe / Sphere */}
        <Link href="/donate" className="orbit-central-globe care-globe" aria-label="Support food, education, and shelter"><CareGlobe/></Link>

        {/* Orbiting Cards - ONLY pause when hovered/touched */}
        {items.map((item, index) => {
          const itemAngle = angle + (index * 2 * Math.PI) / total;
          
          // Parametric ellipse calculation with tilt
          const rawX = Math.cos(itemAngle) * radiusX;
          const rawY = Math.sin(itemAngle) * radiusY;
          
          // Rotate coordinates by tilt angle
          const cosT = Math.cos(tiltAngle);
          const sinT = Math.sin(tiltAngle);
          const x = rawX * cosT - rawY * sinT;
          const y = rawX * sinT + rawY * cosT;

          // 3D Depth effect: cards in front (sin > 0) appear above the central globe (z-index > 10)
          // cards at back (sin < 0) appear behind the globe (z-index < 6)
          const zDepth = Math.sin(itemAngle);
          const isFront = zDepth >= -0.05;
          const scale = isFront ? 0.96 + (zDepth + 1) * 0.05 : 0.82 + (zDepth + 1) * 0.06;
          const opacity = isFront ? 1 : 0.68 + (zDepth + 1) * 0.15;
          const zIndex = isFront ? 20 + Math.round((zDepth + 1) * 5) : 3;

          const isCardHovered = hoveredCard === item.id;

          return (
            <Link
              key={item.id}
              href={item.href}
              className={`orbit-card ${isCardHovered ? 'orbit-card-hovered' : ''}`}
              suppressHydrationWarning
              style={{
                transform: `translate3d(calc(-50% + ${x.toFixed(3)}px), calc(-50% + ${y.toFixed(3)}px), 0) scale(${(isCardHovered ? 1.08 : scale).toFixed(3)})`,
                opacity: isCardHovered ? 1 : Number(opacity.toFixed(3)),
                zIndex: isCardHovered ? 50 : zIndex
              }}
              onFocus={() => setHoveredCard(item.id)}
              onBlur={() => setHoveredCard(null)}
              onMouseEnter={() => setHoveredCard(item.id)}
              onMouseLeave={() => setHoveredCard(null)}
              onTouchStart={() => setHoveredCard(item.id)}
              onTouchEnd={() => setHoveredCard(null)}
              aria-label={`${item.title} - ${item.category}`}
            >
              <div
                className="orbit-card-icon"
                style={{ backgroundColor: item.iconBg }}
              >
                {item.icon}
              </div>
              <div className="orbit-card-text">
                <div className="orbit-card-meta">
                  <span className="orbit-card-category">{item.category}</span>
                </div>
                <span className="orbit-card-title">{item.title}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Section Footer */}
      <div className="orbit-section-footer">
        <div className="orbit-footer-location">
          <MapPin size={15} className="orbit-pin-icon" />
          <span>Thoothukudi &amp; Tirunelveli</span>
          <span className="orbit-footer-dot">•</span>
          <span>Care for children and elders</span>
        </div>
      </div>
    </section>
  );
}
