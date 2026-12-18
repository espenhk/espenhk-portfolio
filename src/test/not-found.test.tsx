import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import NotFound from '@/pages/NotFound';

describe('NotFound', () => {
  it('shows a themed message with a link home', () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/nope']}>
          <NotFound />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /home page/i }).getAttribute('href')).toBe('/');
    expect(document.documentElement.getAttribute('data-theme')).toMatch(/light|dark/);
  });
});
