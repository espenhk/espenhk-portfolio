import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@/context/ThemeContext';
import NavBar from '@/components/sections/NavBar';
import FooterSection from '@/components/mwe/FooterSection';

const wrap = (ui: React.ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);

describe('icon-only controls have accessible names', () => {
  it('names the theme toggle after what it does', () => {
    wrap(<NavBar />);
    expect(screen.getByRole('button', { name: /switch to (light|dark) mode/i })).toBeTruthy();
  });

  it('names every footer social link', () => {
    wrap(<FooterSection />);
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link.getAttribute('aria-label')).toBeTruthy();
  });
});

describe('nav', () => {
  it('is a banner landmark whose items are #section links', () => {
    wrap(<NavBar />);
    expect(screen.getByRole('banner')).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    const links = nav.querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
    for (const a of links) expect(a.getAttribute('href')).toMatch(/^#[a-z-]+$/);
    expect(nav.querySelectorAll('button').length).toBe(0);
  });
});
