import { useTheme } from '@/context/ThemeContext';
import { motion } from 'framer-motion';
import { scrollBehavior } from '@/lib/motion';
import { useEffect, useRef, useState } from 'react';
import { publications as fallbackPubs, type Publication } from '@/data/experience';
import { linkedInPosts } from '@/data/linkedInPosts';
import { fetchMediumArticles, fetchYouTubeVideos } from '@/lib/feeds';
import { defaultSectionData } from '@/cms/defaults';
import type { PublicationsData } from '@/cms/types';
import { ExternalLink, BookOpen, Layers, ThumbsUp, MessageCircle } from 'lucide-react';
import { tint, type Palette } from '@/design-system/palette';
import FallbackImage from '@/components/FallbackImage';

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  return match ? match[1] : null;
}

/** Category colour per publication type: `flat` for tints/surfaces, `ink` for text and icons. */
const typeColor = (p: Palette, type: string) =>
  type === 'video' ? { flat: p.highlight, ink: p.highlightInk }
  : type === 'series' ? { flat: p.secondary, ink: p.secondaryInk }
  : { flat: p.accent, ink: p.accentInk };

const liTypeColor = (p: Palette, type: string) =>
  type === 'comment' ? { flat: p.success, ink: p.success }
  : type === 'article' ? { flat: p.accent, ink: p.accentInk }
  : { flat: p.linkedin, ink: p.linkedin };

function LinkedInIcon({ size = 14, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

const SCROLL_HIDE_CSS = `
.transmissions-scroll::-webkit-scrollbar { display: none; }
.li-scroll::-webkit-scrollbar { display: none; }
@media (min-width: 768px) {
  .transmissions-scroll > div { min-width: 38vw !important; max-width: 38vw !important; }
  .scroll-arrow { display: flex !important; }
  .li-arrow { display: flex !important; }
}
`;

export default function Publications({ data = defaultSectionData.publications, anchorId = 'publications' }: { data?: PublicationsData; anchorId?: string }) {
  const { theme, isDark, palette: p } = useTheme();
  const fg = p.fg;
  const fg2 = p.fg2;
  const border = p.border;
  const arrowBg = tint(p.fg, isDark ? 15 : 12);
  const arrowInk = tint(p.fg, isDark ? 80 : 60);
  const linkedInInk = isDark ? p.tertiaryInk : p.linkedin;
  const [visible, setVisible] = useState(false);
  const [publications, setPublications] = useState<Publication[]>(fallbackPubs);
  const ref = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const liScrollRef = useRef<HTMLDivElement>(null);
  const [transScrolled, setTransScrolled] = useState(false);
  const [liScrolled, setLiScrolled] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setTransScrolled(el.scrollLeft > 10);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = liScrollRef.current;
    if (!el) return;
    const onScroll = () => setLiScrolled(el.scrollLeft > 10);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    (async () => {
      const [medium, youtube] = await Promise.all([
        data.showMedium ? fetchMediumArticles(data.mediumUsername) : Promise.resolve([]),
        data.showYouTube ? fetchYouTubeVideos(data.youtubeChannelId) : Promise.resolve([]),
      ]);
      const live = [...medium, ...youtube];
      if (live.length > 0) {
        const stripQs = (u: string) => u.split('?')[0];
        const seen = new Set(live.map(p => stripQs(p.url)));
        const extra = fallbackPubs.filter(p => !seen.has(stripQs(p.url)));
        const all = [...live, ...extra];
        all.sort((a, b) => {
          const parse = (d: string) => {
            const [m, y] = d.split('.');
            return new Date(`${y}-${m}-01`).getTime();
          };
          return parse(b.date) - parse(a.date);
        });
        setPublications(all);
      }
    })();
  }, [data.showMedium, data.showYouTube, data.mediumUsername, data.youtubeChannelId]);

  const shownPubs = publications
    .filter(p => (p.type === 'video' ? data.showYouTube : data.showMedium))
    .slice(0, Math.max(1, data.maxItems || 20));

  const panelBg = p.panelBg;

  return (
    <>
      <style>{SCROLL_HIDE_CSS}</style>
      <section
        id={anchorId}
        ref={ref}
        style={{
          padding: '60px 24px',
          backgroundImage: p.flourish ? p.sectionBg : undefined,
          background: p.flourish ? undefined : p.sectionBg,
          position: 'relative',
          overflow: 'visible',
        }}
      >
      {p.flourish && <div style={p.rail(p.highlight)} />}

      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: theme.fonts.display,
          fontSize: '1.8rem',
          color: fg,
          marginBottom: 24,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          textAlign: 'center',
        }}>
          {data.heading}
        </h2>

        {/* === Medium / YouTube carousel — fixed offset === */}
        <div style={{ position: 'relative' }}>
        <div ref={scrollRef} className="transmissions-scroll" style={{
          display: 'flex',
          gap: 16,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          scrollPaddingLeft: 32,
          scrollPaddingRight: 24,
          paddingBottom: 8,
          marginLeft: -24,
          marginRight: -24,
          paddingLeft: 32,
          paddingRight: 24,
          WebkitOverflowScrolling: 'touch',
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}>
          {shownPubs.map((pub, i) => {
            const { flat: color, ink: colorInk } = typeColor(p, pub.type);
            const ytId = pub.type === 'video' ? getYouTubeId(pub.url) : null;
            const isVideo = !!ytId;
            const hasHero = !!pub.heroImage;
            const placeholderBg = isDark
              ? `linear-gradient(135deg, ${tint(color, 8)}, ${tint(color, 3)})`
              : `linear-gradient(135deg, ${tint(color, 6)}, ${tint(color, 2)})`;
            const placeholderIcon = (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {pub.type === 'series' ? <Layers size={32} color={colorInk} style={{ opacity: 0.4 }} /> : <BookOpen size={32} color={colorInk} style={{ opacity: 0.4 }} />}
              </div>
            );

            return (
              <motion.div
                key={pub.title}
                initial={{ opacity: 0, x: 30 }}
                animate={visible ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                style={{
                  background: p.flourish ? undefined : panelBg,
                  backgroundImage: p.flourish ? panelBg : undefined,
                  borderRadius: theme.radii.md,
                  border: `1px solid ${p.flourish ? tint(color, 8) : border}`,
                  boxShadow: p.shadowJob,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  minWidth: '78vw',
                  maxWidth: '78vw',
                  scrollSnapAlign: 'start',
                  flexShrink: 0,
                }}
              >
                {/* Preview area */}
                {isVideo ? (
                  <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}`}
                      title={pub.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                    />
                  </div>
                ) : hasHero ? (
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={-1}
                    aria-hidden="true"
                    style={{
                      display: 'block',
                      height: 160,
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <FallbackImage
                      src={pub.heroImage ?? ''}
                      fallback={<div style={{ position: 'absolute', inset: 0, background: placeholderBg }}>{placeholderIcon}</div>}
                      alt={pub.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                      }}
                    />
                    {/* Gradient overlay at bottom */}
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: 40,
                      background: `linear-gradient(transparent, ${p.panelSolid})`,
                    }} />
                    <div style={{
                      position: 'absolute',
                      top: 8, right: 8,
                      width: 24, height: 24,
                      borderRadius: '50%',
                      background: p.scrim,
                      backdropFilter: 'blur(4px)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <ExternalLink size={12} color={p.onScrim} />
                    </div>
                  </a>
                ) : (
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={-1}
                    aria-hidden="true"
                    style={{
                      display: 'block', height: 120,
                      background: placeholderBg,
                      position: 'relative', overflow: 'hidden',
                    }}
                  >
                    {placeholderIcon}
                    <div style={{ position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: '50%', background: p.scrim, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ExternalLink size={12} color={p.onScrim} />
                    </div>
                  </a>
                )}

                {/* Info */}
                <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span style={{ fontFamily: theme.fonts.mono, fontSize: '0.6rem', color: colorInk, textTransform: 'uppercase', letterSpacing: '0.05em', background: tint(color, 7), padding: '2px 6px', borderRadius: theme.radii.sm }}>{pub.type}</span>
                    <span style={{ fontFamily: theme.fonts.mono, fontSize: '0.6rem', color: fg2 }}>{pub.date}</span>
                    {pub.readTimeMin && <span style={{ fontFamily: theme.fonts.mono, fontSize: '0.6rem', color: fg2 }}>· {pub.readTimeMin} min read</span>}
                    {pub.durationSec && <span style={{ fontFamily: theme.fonts.mono, fontSize: '0.6rem', color: fg2 }}>· {Math.floor(pub.durationSec / 60)}:{String(pub.durationSec % 60).padStart(2, '0')}</span>}
                  </div>
                  <a href={pub.url} target="_blank" rel="noopener noreferrer" className="tap-target-text" style={{ textDecoration: 'none' }}>
                    <h3 style={{ fontFamily: theme.fonts.sans, fontSize: '0.82rem', fontWeight: 600, color: fg, lineHeight: 1.35, marginBottom: 4 }}>{pub.title}</h3>
                  </a>
                  <p style={{ fontFamily: theme.fonts.sans, fontSize: '0.72rem', color: fg2, lineHeight: 1.45, flex: 1 }}>{pub.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Scroll arrows */}
        {transScrolled && (
        <button
          type="button"
          aria-label="Scroll posts left"
          onClick={() => scrollRef.current?.scrollBy({ left: -300, behavior: scrollBehavior() })}
          style={{
            position: 'absolute', left: -4, top: '50%', transform: 'translateY(-50%)',
            width: 36, height: 36, borderRadius: '50%',
            background: arrowBg,
            border: 'none', cursor: 'pointer', display: 'none',
            alignItems: 'center', justifyContent: 'center',
            color: arrowInk, transition: 'opacity 0.2s',
          }}
          className="scroll-arrow tap-target"
          onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        )}
        <button
          type="button"
          aria-label="Scroll posts right"
          onClick={() => scrollRef.current?.scrollBy({ left: 300, behavior: scrollBehavior() })}
          style={{
            position: 'absolute', right: -4, top: '50%', transform: 'translateY(-50%)',
            width: 36, height: 36, borderRadius: '50%',
            background: arrowBg,
            border: 'none', cursor: 'pointer', display: 'none',
            alignItems: 'center', justifyContent: 'center',
            color: arrowInk, transition: 'opacity 0.2s',
          }}
          className="scroll-arrow tap-target"
          onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
        </button>
        </div>

        {/* === LinkedIn subsection === */}
        {data.showLinkedIn && (<>
        <div style={{ marginTop: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, justifyContent: 'center' }}>
            <LinkedInIcon size={18} color={linkedInInk} />
            <h3 style={{
              fontFamily: theme.fonts.display,
              fontSize: '1.1rem',
              color: linkedInInk,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}>
              {data.linkedInHeading}
            </h3>
          </div>

          <div style={{ position: 'relative' }}>
          <div ref={liScrollRef} className="li-scroll" style={{
            display: 'flex',
            gap: 10,
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            scrollPaddingLeft: 32,
            scrollPaddingRight: 24,
            paddingBottom: 6,
            marginLeft: -24,
            marginRight: -24,
            paddingLeft: 32,
            paddingRight: 24,
            WebkitOverflowScrolling: 'touch',
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
          }}>
            {linkedInPosts.map((post, i) => {
              const { flat: typeCol, ink: typeInk } = liTypeColor(p, post.type);
              return (
                <motion.a
                  key={i}
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: 20 }}
                  animate={visible ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.3, delay: 0.3 + i * 0.06 }}
                  whileHover={{ y: -2 }}
                  style={{
                    background: p.flourish ? undefined : panelBg,
                    backgroundImage: p.flourish ? panelBg : undefined,
                    borderRadius: theme.radii.md,
                    border: `1px solid ${p.flourish ? tint(typeCol, 9.4) : border}`,
                    boxShadow: p.shadowJob,
                    padding: '12px 14px',
                    minWidth: 180,
                    maxWidth: 180,
                    scrollSnapAlign: 'start',
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      fontFamily: theme.fonts.mono, fontSize: '0.55rem', color: typeInk,
                      textTransform: 'uppercase', letterSpacing: '0.06em',
                      background: tint(typeCol, 7), padding: '1px 5px', borderRadius: theme.radii.sm,
                    }}>
                      {post.type === 'comment' ? '💬 comment' : post.type === 'article' ? '📝 article' : '📣 post'}
                    </span>
                    <span style={{ fontFamily: theme.fonts.mono, fontSize: '0.52rem', color: fg2 }}>{post.date}</span>
                  </div>

                  <p style={{
                    fontFamily: theme.fonts.sans, fontSize: '0.68rem', color: fg,
                    lineHeight: 1.4, flex: 1, overflow: 'hidden',
                    display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical',
                  }}>
                    {post.text}
                  </p>

                  <div style={{
                    display: 'flex', gap: 10, alignItems: 'center',
                    borderTop: `1px solid ${p.hairline}`,
                    paddingTop: 6,
                  }}>
                    {post.likes != null && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontFamily: theme.fonts.mono, fontSize: '0.58rem', color: fg2 }}>
                        <ThumbsUp size={10} /> {post.likes}
                      </span>
                    )}
                    {post.comments != null && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontFamily: theme.fonts.mono, fontSize: '0.58rem', color: fg2 }}>
                        <MessageCircle size={10} /> {post.comments}
                      </span>
                    )}
                  </div>
                </motion.a>
              );
            })}
          </div>

          {/* LinkedIn scroll arrows */}
          {liScrolled && (
          <button
            type="button"
            aria-label="Scroll LinkedIn activity left"
            onClick={() => liScrollRef.current?.scrollBy({ left: -200, behavior: scrollBehavior() })}
            style={{
              position: 'absolute', left: -4, top: '50%', transform: 'translateY(-50%)',
              width: 28, height: 28, borderRadius: '50%',
              background: arrowBg,
              border: 'none', cursor: 'pointer', display: 'none',
              alignItems: 'center', justifyContent: 'center',
              color: arrowInk, transition: 'opacity 0.2s',
            }}
            className="li-arrow tap-target"
            onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
          >
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          )}
          <button
            type="button"
            aria-label="Scroll LinkedIn activity right"
            onClick={() => liScrollRef.current?.scrollBy({ left: 200, behavior: scrollBehavior() })}
            style={{
              position: 'absolute', right: -4, top: '50%', transform: 'translateY(-50%)',
              width: 28, height: 28, borderRadius: '50%',
              background: arrowBg,
              border: 'none', cursor: 'pointer', display: 'none',
              alignItems: 'center', justifyContent: 'center',
              color: arrowInk, transition: 'opacity 0.2s',
            }}
            className="li-arrow tap-target"
            onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
          >
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
          </div>
        </div>
        </>)}
      </div>
    </section>
    </>
  );
}
