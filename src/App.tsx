import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { basePath, languages, localeOf, locales, LocaleContext, localPath, useLocale } from './locale';
import { Wordmark } from './Wordmark';
import { ArrowUpRight, Blocks, Check, ChevronDown, DiscordMark, GitHubMark, Headphones, Home, Languages, Notebook, Palette, QQMark } from './Icons';
import { BrandIcon } from './Art';
import { organization } from './content';
import { updatePageHead } from './metadata';

function Brand() {
  const { t, href } = useLocale();
  return <Link to={href('/')} className="brand" aria-label={t('LitoMore Live home')}><BrandIcon/><Wordmark text="LitoMore.live" shadow="#ff5bbd"/></Link>;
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
      <Languages/><ChevronDown size={13}/>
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
        {languages[language].name}{language === locale && <Check/>}
      </Link>
    </li>)}</ul>
  </details>;
}
function Header({ page }: { page: string }) {
  const { t, href } = useLocale();
  const section = page.startsWith('/projects/') ? '/notes/' : page;
  const items = [{ href: '/', label: 'Home', icon: Home }, { href: '/notes/', label: 'Notes', icon: Notebook }, { href: '/voices/', label: 'Voices', icon: Headphones }] as const;
  return <header className="site-header"><div className="wrap header-row"><Brand/><nav aria-label={t('Main navigation')}>
    {items.map(({ href: target, label, icon: Icon }) => <Link key={target} to={href(target)} aria-current={(target === '/' ? section === '/' : section.startsWith(target)) ? 'page' : undefined}><Icon/>{t(label)}</Link>)}
  </nav><div className="header-links">
    <LanguagePicker page={page}/>
    <a className="github-link" href={organization} aria-label="LitoMore Live GitHub"><GitHubMark/><span>GitHub</span><ArrowUpRight size={16}/></a>
  </div></div></header>;
}
function Footer() {
  const { t } = useLocale();
  return <footer className="site-footer"><div className="wrap footer-row">
    <div className="footer-brand">
      <Brand/>
      <div className="footer-credit">
        <Blocks/>
        <span>{t('Styled with')} <a href="https://litomore-live.github.io/ui/">LitoMore Live UI</a></span>
      </div>
    </div>
    <div className="footer-links">
      <a href="https://discord.gg/XAEpsV3vQA"><DiscordMark/>Discord</a>
      <a href="https://qm.qq.com/q/annZa9CiTC"><QQMark/>{t('QQ group')}</a>
      <a href={organization + '/assets'}><Palette/>{t('Pixel art')}</a>
      <a href={organization}><GitHubMark/>GitHub</a>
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
