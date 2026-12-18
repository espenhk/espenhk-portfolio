import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import FallbackImage from '@/components/FallbackImage';

const fallback = <div data-testid="fallback" />;

describe('FallbackImage', () => {
  it('renders the image until it errors, then the fallback', () => {
    render(<FallbackImage src="a.png" alt="pic" fallback={fallback} />);
    const img = screen.getByAltText('pic');
    expect(screen.queryByTestId('fallback')).toBeNull();
    fireEvent.error(img);
    expect(screen.queryByAltText('pic')).toBeNull();
    expect(screen.getByTestId('fallback')).toBeInTheDocument();
  });

  it('tries again when src changes', () => {
    const { rerender } = render(<FallbackImage src="a.png" alt="pic" fallback={fallback} />);
    fireEvent.error(screen.getByAltText('pic'));
    expect(screen.getByTestId('fallback')).toBeInTheDocument();
    rerender(<FallbackImage src="b.png" alt="pic" fallback={fallback} />);
    expect(screen.getByAltText('pic')).toHaveAttribute('src', 'b.png');
    expect(screen.queryByTestId('fallback')).toBeNull();
  });

  it('calls a caller-supplied onError', () => {
    let called = false;
    render(<FallbackImage src="a.png" alt="pic" fallback={fallback} onError={() => { called = true; }} />);
    fireEvent.error(screen.getByAltText('pic'));
    expect(called).toBe(true);
  });
});
