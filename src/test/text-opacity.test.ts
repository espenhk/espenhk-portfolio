import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

// Dimming text with `opacity` multiplies its contrast down, and the token
// contrast test cannot see it (it checks colour pairs only). Dim text by
// choosing a colour token instead.

const SRC = path.resolve(__dirname, '..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Inline `opacity: 0.x`, hover handlers assigning `style.opacity`, and the
// Tailwind `opacity-NN` / `text-*/NN` forms. Animation props are matched out
// below because they fade whole elements in and out, not text at rest.
const DIMMING = /\bopacity:\s*['"]?(?:[^,}]*?(?<![\d.])0?\.\d+|0\b)|style\.opacity\s*=\s*['"](?:0?\.\d+|0)['"]|(?<![\w-])opacity-(?!100\b)\d+|\btext-[a-z-]+\/\d+/;
const ANIMATION = /\b(?:initial|animate|exit|whileInView|whileHover|variants)\b/;

// Each entry is a line fragment that dims something that is not body text.
const ALLOWED: { file: string; fragment: string; why: string }[] = [
  { file: 'components/mwe/HeroSection.tsx', fragment: "pointerEvents: 'none', opacity: 0.6", why: 'decorative background layer, no text' },
  { file: 'components/sections/Publications.tsx', fragment: 'size={32}', why: 'decorative placeholder icon (aria-hidden)' },
  { file: 'components/sections/Publications.tsx', fragment: "style.opacity = '0.8'", why: 'scroll-arrow glyph at rest (graphic, 3:1 applies), full opacity on hover' },
  { file: 'components/sections/BeyondTheCode.tsx', fragment: 'marginLeft: 4, color: colorInk, opacity: 0.8', why: 'icon-only link glyph (graphic, 3:1 applies)' },
  { file: 'pages/HowIDidIt.tsx', fragment: '<Quote size={14}', why: 'decorative quote-mark icon' },
  { file: 'pages/HowIDidIt.tsx', fragment: '% opacity', why: 'design-spec prose shown to the reader, not a style' },
  { file: 'index.css', fragment: '50% { opacity: 0.4; }', why: 'keyframe of a pulse animation, not a resting style' },
  { file: 'pages/admin/AdminPage.tsx', fragment: "s.visible ? '' : 'opacity-50'", why: 'admin-only marker for a hidden section (inactive state)' },
];

// shadcn primitives are third-party defaults; their dimming is disabled
// states (exempt from WCAG 1.4.3) and is not rendered by the public pages.
const SKIPPED_DIRS = [path.join(SRC, 'components', 'ui'), path.join(SRC, 'test')];

function findTextDimming(source: string, rel: string): string[] {
  return source.split('\n').flatMap((line, i) => {
    if (!DIMMING.test(line) || ANIMATION.test(line)) return [];
    if (ALLOWED.some(a => a.file === rel && line.includes(a.fragment))) return [];
    return [`${rel}:${i + 1}: ${line.trim()}`];
  });
}

describe('text is not dimmed with opacity', () => {
  it('flags inline opacity, Tailwind opacity and alpha text colours', () => {
    expect(findTextDimming("<span style={{ opacity: 0.6 }}>", 'x.tsx')).toHaveLength(1);
    expect(findTextDimming("style={{ fontSize: 1, opacity: .7 }}", 'x.tsx')).toHaveLength(1);
    expect(findTextDimming('<p className="text-sm opacity-60">', 'x.tsx')).toHaveLength(1);
    expect(findTextDimming("style={{ opacity: ok ? 1 : 0.85 }}", 'x.tsx')).toHaveLength(1);
    expect(findTextDimming('<p className="text-foreground/50">', 'x.tsx')).toHaveLength(1);
  });

  it('ignores animation fades and full opacity', () => {
    expect(findTextDimming('initial={{ opacity: 0, y: 15 }}', 'x.tsx')).toEqual([]);
    expect(findTextDimming("style={{ opacity: 1 }}", 'x.tsx')).toEqual([]);
    expect(findTextDimming('<p className="opacity-100">', 'x.tsx')).toEqual([]);
  });

  it('finds none in the app source outside the allowlist', () => {
    const offenders = walk(SRC)
      .filter(f => /\.(tsx|ts|css)$/.test(f) && !SKIPPED_DIRS.some(d => f.startsWith(d)) && !f.endsWith('tokens.css'))
      .flatMap(f => findTextDimming(readFileSync(f, 'utf8'), path.relative(SRC, f)));
    expect(offenders).toEqual([]);
  });

  it('keeps every allowlist entry live', () => {
    for (const a of ALLOWED) {
      expect(readFileSync(path.join(SRC, a.file), 'utf8'), `${a.file}: ${a.fragment}`).toContain(a.fragment);
    }
  });
});
