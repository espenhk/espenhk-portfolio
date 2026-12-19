import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionGlobalConfig } from 'framer-motion';
import { scrollBehavior, syncMotionPreference } from '@/lib/motion';

function mockMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const mql = {
    matches,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  vi.stubGlobal('matchMedia', () => mql);
  return {
    set(next: boolean) {
      mql.matches = next;
      listeners.forEach((fn) => fn());
    },
    listeners,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  MotionGlobalConfig.skipAnimations = false;
});

describe('reduced motion', () => {
  it('scrolls instantly under reduce and smoothly otherwise', () => {
    mockMedia(true);
    expect(scrollBehavior()).toBe('auto');
    mockMedia(false);
    expect(scrollBehavior()).toBe('smooth');
  });

  it('skips framer-motion animations and follows later changes', () => {
    const media = mockMedia(true);
    const stop = syncMotionPreference();
    expect(MotionGlobalConfig.skipAnimations).toBe(true);
    media.set(false);
    expect(MotionGlobalConfig.skipAnimations).toBe(false);
    stop();
    expect(media.listeners.size).toBe(0);
  });
});
