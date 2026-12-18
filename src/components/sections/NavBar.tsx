import { useTheme } from '@/context/ThemeContext';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

const navItems = [
  { label: 'Stats', id: 'character-sheet' },
  { label: 'Posts', id: 'publications' },
  { label: 'Contact', id: 'contact' },
  { label: 'Repos', id: 'projects' },
  { label: 'Work', id: 'experience' },
];

export default function NavBar() {
  const { theme, isDark, toggleDark, palette: p } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);

      // Find active section
      let current = '';
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) current = item.id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const bg = scrolled ? p.navScrolled : 'transparent';
  const fg2 = p.navInk;
  const fgActive = p.navActive;

  return (
    <motion.header
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4, delay: 0.8 }}
      className="site-header"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 900,
        height: p.isStarfleet ? 'var(--nav-height)' : 48,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        background: bg,
        backdropFilter: scrolled ? 'blur(12px)' : undefined,
        WebkitBackdropFilter: scrolled ? 'blur(12px)' : undefined,
        borderBottom: scrolled
          ? `1px solid ${p.hairline}`
          : '1px solid transparent',
        transition: 'background 0.3s, border-color 0.3s',
      }}
    >
      <nav aria-label="Sections" className="site-nav" style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
        {navItems.map(item => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="tap-target"
              aria-current={isActive ? 'location' : undefined}
              style={{
                textDecoration: 'none',
                fontFamily: theme.fonts.mono,
                fontSize: '0.68rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: isActive ? fgActive : fg2,
                padding: '6px 10px',
                borderRadius: theme.radii.sm,
                transition: 'color 0.2s',
                fontWeight: isActive ? 700 : 400,
              }}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Dark mode toggle */}
      <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 4 }}>
        <button
          type="button"
          onClick={toggleDark}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="tap-target"
          style={{
            background: 'none',
            border: `1px solid ${p.controlEdge}`,
            borderRadius: theme.radii.sm,
            padding: '4px 6px',
            cursor: 'pointer',
            color: p.navInk,
          }}
        >
          {isDark ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
        </button>
      </div>
    </motion.header>
  );
}
