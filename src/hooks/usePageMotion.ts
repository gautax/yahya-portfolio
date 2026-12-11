import { useEffect } from 'react';

export function usePageMotion(enhanced: boolean, reducedMotion: boolean) {
  useEffect(() => {
    if (!enhanced || reducedMotion) return;
    const animations: Animation[] = [];
    const enter = (element: Element, delay = 0) => {
      if (typeof element.animate !== 'function') return;
      animations.push(element.animate([{ opacity: .2, transform: 'translateY(22px)' }, { opacity: 1, transform: 'translateY(0)' }], {
        duration: 600, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)',
      }));
    };
    document.querySelectorAll('.hero-topline, .hero h1, .hero-intro').forEach((element, i) => enter(element, i * 75));
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer?.unobserve(entry.target);
        enter(entry.target);
      });
    }, { threshold: .15 }) : null;
    document.querySelectorAll('.reveal').forEach((element) => observer?.observe(element));
    return () => { observer?.disconnect(); animations.forEach((animation) => animation.cancel()); };
  }, [enhanced, reducedMotion]);
}
