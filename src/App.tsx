import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { basePath, languages, localeOf, locales, LocaleContext, localPath, useLocale } from './locale';
import { ArrowUpRight, Check, ChevronDown, Headphones, Home, Languages, NotebookText } from 'lucide-react';
import { BrandIcon } from './Art';
import { organization } from './content';
import { updatePageHead } from './metadata';

function GitHubMark() {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.17 1.73 1.17 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.55 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.61 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.31-2.64 5.26-5.15 5.54.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/></svg>;
}
function Brand() {
  const { t, href } = useLocale();
  return <Link to={href('/')} className="brand" aria-label={t('LitoMore Live home')}><BrandIcon/><span>LitoMore<span className="brand-live">.live</span></span></Link>;
}
function LanguagePicker({ page }: { page: string }) {
  const { locale, t } = useLocale();
  const { search, hash } = useLocation();
  const [hydrated, setHydrated] = useState(false);
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  useEffect(() => {
    setHydrated(true);
    function closeOutside(event: PointerEvent) {
      const menu = picker.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  function close() {
    if (picker.current) picker.current.open = false;
    trigger.current?.focus();
  }
  return <details className="language-picker" ref={picker}
    onKeyDown={event => { if (event.key === 'Escape' && picker.current?.open) close(); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}>
    <summary ref={trigger} aria-label={t('Choose language')} title={t('Choose language')}>
      <Languages size={19} aria-hidden="true"/><ChevronDown size={13} aria-hidden="true"/>
    </summary>
    <ul>{locales.map(language => <li key={language}>
      <Link to={localPath(page, language) + (hydrated ? search + hash : '')} hrefLang={language} lang={language} aria-current={language === locale ? 'page' : undefined}
        onClick={event => {
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (language === locale) {
            event.preventDefault();
            close();
          } else if (picker.current) {
            picker.current.open = false;
          }
        }}>
        {languages[language].name}{language === locale && <Check size={16} aria-hidden="true"/>}
      </Link>
    </li>)}</ul>
  </details>;
}
function Header({ page }: { page: string }) {
  const { t, href } = useLocale();
  const items = [{ href: '/', label: 'Home', icon: Home }, { href: '/notes/', label: 'Notes', icon: NotebookText }, { href: '/voices/', label: 'Voices', icon: Headphones }] as const;
  return <header className="site-header"><div className="wrap header-row"><Brand/><nav aria-label={t('Main navigation')}>
    {items.map(({ href: target, label, icon: Icon }) => <Link key={target} to={href(target)} aria-current={(target === '/' ? page === '/' : page.startsWith(target)) ? 'page' : undefined}><Icon/>{t(label)}</Link>)}
  </nav><div className="header-links">
    <LanguagePicker page={page}/>
    <a className="github-link" href={organization} aria-label="LitoMore Live GitHub"><GitHubMark/><span>GitHub</span><ArrowUpRight size={14}/></a>
  </div></div></header>;
}
function Footer() {
  const { t } = useLocale();
  return <footer className="site-footer"><div className="wrap footer-row">
    <div className="footer-brand">
      <Brand/>
      <span>{t('Styled with')} <a href="https://litomore-live.github.io/ui/">LitoMore Live UI</a></span>
    </div>
    <div className="footer-links">
      <a href="https://discord.gg/XAEpsV3vQA">Discord</a><a href="https://qm.qq.com/q/annZa9CiTC">{t('QQ group')}</a>
      <a href={organization + '/assets'}>{t('Pixel art')}</a><a href={organization}>GitHub</a>
    </div>
  </div></footer>;
}
export function NotFound() {
  const { t, href } = useLocale();
  return <main id="main" tabIndex={-1} className="wrap inner-page"><h1>{t('Page not found')}</h1><Link to={href('/')}>{t('Back to home')}</Link></main>;
}

export function RouteError() {
  const { t } = useLocale();
  const { pathname, search, hash } = useLocation();
  return <main id="main" tabIndex={-1} className="wrap inner-page"><h1>{t('This page could not be loaded.')}</h1>
    <Link to={{ pathname, search, hash }} reloadDocument>{t('Reload page')}</Link></main>;
}

export function App() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => { updatePageHead(pathname); }, [pathname]);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    const anchor = hash ? document.getElementById(hash.slice(1)) : null;
    const target = anchor ?? document.getElementById('main');
    if (target && target.tabIndex < 0) target.tabIndex = -1;
    target?.focus({ preventScroll: true });
  }, [pathname, hash]);
  return <LocaleContext.Provider value={localeOf(pathname)}><Page page={basePath(pathname)} pathname={pathname}/></LocaleContext.Provider>;
}

function Page({ page, pathname }: { page: string; pathname: string }) {
  const { t } = useLocale();
  return <><a className="skip-link" href="#main">{t('Skip to content')}</a><Header page={page}/>
    <Outlet key={pathname}/><Footer/><ScrollRestoration/></>;
}
