import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Keep browser back/forward positions without intercepting scrolling or keys.
export default function PageEffects() {
  const location = useLocation();
  const navigation = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const previousPath = useRef<string>(undefined);
  useLayoutEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const main = document.querySelector('main');
    main?.setAttribute('id', 'main-content');
    main?.setAttribute('tabindex', '-1');
    const restoring =
      navigation === 'POP' && positions.current.has(location.key);
    const preserveInitialBrowserPosition =
      navigation === 'POP' && !restoring && !location.hash;
    const persistedScrollKey = `public-scroll:${location.pathname}${location.search}`;
    const samePage = previousPath.current === location.pathname;
    previousPath.current = location.pathname;
    const target =
      location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    else if (preserveInitialBrowserPosition) {
      try {
        const saved = sessionStorage.getItem(persistedScrollKey);
        if (saved !== null) {
          const top = Number(saved);
          if (Number.isFinite(top))
            window.scrollTo({ top, behavior: 'instant' });
          sessionStorage.removeItem(persistedScrollKey);
        }
      } catch {
        // Browser storage may be unavailable; leave its initial position alone.
      }
    } else if (!samePage || navigation === 'POP')
      window.scrollTo({
        top:
          navigation === 'POP' ? (positions.current.get(location.key) ?? 0) : 0,
        behavior: 'instant',
      });
    const remember = () => {
      positions.current.set(location.key, window.scrollY);
      try {
        sessionStorage.setItem(persistedScrollKey, String(window.scrollY));
      } catch {
        // Keep in-memory route restoration when browser storage is unavailable.
      }
    };
    const persistOnHide = () => {
      try {
        sessionStorage.setItem(persistedScrollKey, String(window.scrollY));
      } catch {
        // Ignore unavailable browser storage.
      }
    };
    window.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('pagehide', persistOnHide);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations: Animation[] = [];
    let observer: IntersectionObserver | undefined;
    if (!motion.matches && typeof IntersectionObserver !== 'undefined') {
      const reveal = (element: Element) => {
        if (typeof element.animate === 'function')
          animations.push(
            element.animate(
              [
                { opacity: 0.45, transform: 'translateY(14px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' },
            ),
          );
      };
      // Elements are visible by default: no observer/JS means no hidden content.
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              reveal(entry.target);
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 },
      );
      main
        ?.querySelectorAll('[data-reveal], .story-page figure')
        .forEach((element) => {
          if (!restoring) observer?.observe(element);
        });
      if (!restoring && !location.hash && main) {
        if (location.pathname === '/') {
          const opening = document.querySelectorAll('[data-opening]');
          opening.forEach((element, index) => {
            if (typeof element.animate === 'function')
              animations.push(
                element.animate(
                  element.getAttribute('data-opening') === 'image'
                    ? [{ transform: 'scale(1.035)' }, { transform: 'scale(1)' }]
                    : [
                        { opacity: 0.3, transform: 'translateY(16px)' },
                        { opacity: 1, transform: 'translateY(0)' },
                      ],
                  {
                    duration:
                      element.getAttribute('data-opening') === 'image'
                        ? 1200
                        : 750,
                    delay: index * 90,
                    easing: 'cubic-bezier(.2,.7,.2,1)',
                  },
                ),
              );
          });
        } else if (!samePage)
          reveal(
            main.querySelector('header') ?? main.firstElementChild ?? main,
          );
      }
    }
    const stopMotion = () => {
      if (motion.matches) {
        animations.forEach((animation) => animation.cancel());
        observer?.disconnect();
      }
    };
    motion.addEventListener('change', stopMotion);
    return () => {
      window.removeEventListener('scroll', remember);
      window.removeEventListener('pagehide', persistOnHide);
      motion.removeEventListener('change', stopMotion);
      observer?.disconnect();
      animations.forEach((animation) => animation.cancel());
      history.scrollRestoration = previousRestoration;
    };
  }, [
    location.key,
    location.hash,
    location.pathname,
    location.search,
    navigation,
  ]);
  return null;
}
