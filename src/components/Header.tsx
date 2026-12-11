import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../lib/urls.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { Icon } from './Icon.tsx';

export function Header() {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const header = useRef<HTMLElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const mobile = useMediaQuery('(max-width: 600px)');

  useEffect(() => { setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'); }, []);
  useEffect(() => {
    if (theme === null) return;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* Storage can be unavailable. */ }
  }, [theme]);
  useEffect(() => { setOpen(false); }, [mobile]);
  useEffect(() => { if (open) navigation.current?.querySelector('a')?.focus(); }, [open]);
  useEffect(() => {
    const outside = (event: globalThis.MouseEvent) => { if (header.current && !event.composedPath().includes(header.current)) setOpen(false); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (navigation.current?.contains(document.activeElement)) menu.current?.focus();
      setOpen(false);
    };
    document.addEventListener('click', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('click', outside); document.removeEventListener('keydown', escape); };
  }, []);
  useEffect(() => {
    let height = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = height - innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)) : 0})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = 'ResizeObserver' in window ? new ResizeObserver(([entry]) => { height = entry?.contentRect.height ?? 0; schedule(); }) : null;
    resize?.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const sections = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-15% 0px -55% 0px' }) : null;
    document.querySelectorAll('main > section').forEach((section) => sections?.observe(section));
    return () => { resize?.disconnect(); sections?.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, []);

  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return <header className="site-header" ref={header}>
    <div className="header-inner">
      <a className="brand" href="#home" aria-label="ym: Yahya Menkari, home"><span className="monogram" aria-hidden="true">ym<span>:</span></span><span className="brand-name">Yahya Menkari</span></a>
      <nav id="main-nav" className={`main-nav${open ? ' is-open' : ''}`} aria-label="Main navigation" ref={navigation}>
        {([['projects', 'Work', '01'], ['expertise', 'Expertise', '02'], ['about', 'About', '03'], ['contact', 'Contact', '04']] as const).map(([id, label, number]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label} <span>{number}</span></a>)}
      </nav>
      <div className="header-actions">
        <a className="header-cv" href={assetUrl('YahyaMenkari-CV-2026-ATS.pdf')} target="_blank" rel="noreferrer">Resume <Icon name="download" /></a>
        <button className="icon-button theme-toggle enhanced-only" type="button" aria-label={themeLabel} title={themeLabel} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Icon name="moon" className="icon moon-icon" /><Icon name="sun" className="icon sun-icon" /></button>
        <button className="icon-button menu-toggle enhanced-only" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="main-nav" aria-expanded={open} ref={menu} onClick={() => setOpen((value) => !value)}><Icon name={open ? 'close' : 'menu'} /></button>
      </div>
    </div>
    <div className="reading-progress" aria-hidden="true" ref={progress} />
  </header>;
}
