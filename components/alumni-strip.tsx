'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { GraduationCap, Pencil } from 'lucide-react';
import type { AlumniStory } from '@/lib/model';

interface AlumniStripProps {
  stories: AlumniStory[];
  onEdit?: () => void;
}

export function AlumniStrip({ stories, onEdit }: AlumniStripProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(motionQuery.matches);
    const updateMotion = () => setReduced(motionQuery.matches);
    motionQuery.addEventListener('change', updateMotion);
    return () => motionQuery.removeEventListener('change', updateMotion);
  }, []);

  if (!stories.length && !onEdit) return null;

  // Repeat stories to create seamless continuous horizontal roll
  const base = stories.length > 0 ? stories : [];
  let repeated = [...base];
  while (repeated.length < 8 && repeated.length > 0) {
    repeated = [...repeated, ...base];
  }
  const trackItems = [...repeated, ...repeated];

  return (
    <section className="alumni-section" aria-labelledby="alumni-title">
      <div className="container">
        <div className="alumni-header-center">
          <div className="eyebrow">
            OUR ALUMNI &amp; PROOF OF IMPACT
          </div>
          <h2 id="alumni-title">Stories of Achievement</h2>
          <p>
            Children and young adults raised and educated at Hill Charity who completed their studies
            and now work in healthcare, teaching, engineering, and community service.
          </p>
        </div>
      </div>

      {stories.length === 0 ? (
        <div className="container">
          <div className="alumni-empty">
            <GraduationCap size={40} strokeWidth={1.5} />
            <p>No alumni stories have been added yet.</p>
            {onEdit && (
              <button className="button" onClick={onEdit}>
                <Pencil size={15} /> Add first alumni story
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="alumni-carousel-wrapper">
            <div
              className={`alumni-track-container ${hoveredId ? 'has-hover' : ''} ${reduced ? 'is-reduced' : ''}`}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div className="alumni-track">
                {trackItems.map((story, idx) => {
                  const uniqueKey = `${story.id}-${idx}`;
                  const isHovered = hoveredId === uniqueKey;
                  const isDimmed = hoveredId !== null && !isHovered;

                  return (
                    <article
                      key={uniqueKey}
                      data-repeat={idx >= stories.length ? 'true' : undefined}
                      aria-hidden={idx >= stories.length ? true : undefined}
                      className={`alumni-card ${isHovered ? 'is-focused' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                      onMouseEnter={() => setHoveredId(uniqueKey)}
                      tabIndex={idx < stories.length ? 0 : -1}
                      onFocus={() => setHoveredId(uniqueKey)}
                      onBlur={() => setHoveredId(null)}
                      aria-label={`${story.name}, ${story.role}`}
                    >
                      <div className="alumni-photo-box">
                        {story.image ? (
                          <Image
                            src={story.image}
                            alt={story.imageAlt || story.name}
                            fill
                            sizes="(max-width: 768px) 360px, 520px"
                            quality={100}
                            className="alumni-photo"
                            unoptimized={story.image.startsWith('https:')}
                          />
                        ) : (
                          <div className="alumni-photo-placeholder">
                            <GraduationCap size={44} strokeWidth={1.2} />
                          </div>
                        )}
                        <div className="alumni-card-overlay" />
                      </div>

                      <div className="alumni-card-content">
                        {story.year && <span className="alumni-badge">{story.year}</span>}
                        <h3 className="alumni-name">{story.name}</h3>
                        {story.role && <p className="alumni-role">{story.role}</p>}
                        {story.achievement && (
                          <p className="alumni-story-text">{story.achievement}</p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="container">
            <div className="alumni-grid-section">
              <div className="alumni-grid-header">
                <div className="eyebrow">
                  AUTHENTIC IMPACT
                </div>
                <h3>Where They Are Today</h3>
              </div>

              <div className="alumni-profiles-grid">
                {stories.map((story) => (
                  <article key={story.id} className="alumni-profile-card">
                    <div className="alumni-profile-image-wrap">
                      {story.image ? (
                        <Image
                          src={story.image}
                          alt={story.imageAlt || story.name}
                          fill
                          sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 480px"
                          quality={100}
                          className="alumni-profile-photo"
                          unoptimized={story.image.startsWith('https:')}
                        />
                      ) : (
                        <div className="alumni-profile-placeholder">
                          <GraduationCap size={44} strokeWidth={1.2} />
                        </div>
                      )}
                      {story.year && (
                        <span className="alumni-profile-year">{story.year}</span>
                      )}
                    </div>

                    <div className="alumni-profile-body">
                      <h4 className="alumni-profile-name">{story.name}</h4>
                      {story.role && <p className="alumni-role">{story.role}</p>}
                      {story.achievement && (
                        <p className="alumni-profile-achievement">{story.achievement}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {onEdit && (
        <div className="container alumni-edit-bar">
          <button className="edit-marker inline-edit" onClick={onEdit}>
            <Pencil size={14} /> Edit alumni stories
          </button>
        </div>
      )}
    </section>
  );
}
