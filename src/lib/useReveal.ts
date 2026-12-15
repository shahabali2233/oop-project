import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Reveals `.reveal` elements as they scroll into view. Re-runs on every route
 * change so newly mounted sections are observed too.
 */
export function useReveal(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );

    elements.forEach((element) => {
      if (!element.classList.contains('is-in')) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [pathname]);
}
