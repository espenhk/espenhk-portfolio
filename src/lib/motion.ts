import { MotionGlobalConfig } from 'framer-motion';

const QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;
}

/** Programmatic scrolls ignore CSS `scroll-behavior`, so they have to ask. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

/**
 * Keeps framer-motion in step with the OS setting: `skipAnimations` jumps every
 * animation (opacity fades included, which MotionConfig's "user" mode keeps) to
 * its end state, so content that animates in is simply shown.
 */
export function syncMotionPreference(): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const mql = window.matchMedia(QUERY);
  const apply = () => {
    MotionGlobalConfig.skipAnimations = mql.matches;
  };
  apply();
  mql.addEventListener('change', apply);
  return () => mql.removeEventListener('change', apply);
}
