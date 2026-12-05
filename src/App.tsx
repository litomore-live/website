import { useEffect, useRef } from 'react';
import { basePath, languages, localeOf, locales, LocaleContext, localPath, useLocale } from './locale';
import { ArrowUpRight, BookOpen, Camera, Check, ChevronDown, ChevronRight, Headphones, Home, Languages, NotebookText, Tv } from 'lucide-react';
import { BrandIcon, HeroArt, PixelHeart } from './Art';
import { SamplePlayer } from './Audio';
import { NotePage, NoteRows, NotesPage } from './Notes';
import { VoicesPage } from './Voices';
import { content, liveRoom, organization } from './content';

function GitHubMark() {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.17 1.73 1.17 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.55 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.61 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.31-2.64 5.26-5.15 5.54.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/></svg>;
}
function Brand() {
  const { t, href } = useLocale();
  return <a href={href('/')} className="brand" aria-label={t('LitoMore Live home')}><BrandIcon/><span>LitoMore<span className="brand-live">.live</span></span></a>;
}
function LanguagePicker({ page }: { page: string }) {
  const { locale, t } = useLocale();
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  useEffect(() => {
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
      <a href={localPath(page, language)} hrefLang={language} lang={language} aria-current={language === locale ? 'page' : undefined}
        onClick={event => {
          event.currentTarget.search = window.location.search;
          event.currentTarget.hash = window.location.hash;
          if (language === locale && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            close();
          }
        }}>
        {languages[language].name}{language === locale && <Check size={16} aria-hidden="true"/>}
      </a>
    </li>)}</ul>
  </details>;
}
function Header({ page }: { page: string }) {
  const { t, href } = useLocale();
  const items = [{ href: '/', label: 'Home', icon: Home }, { href: '/notes/', label: 'Notes', icon: NotebookText }, { href: '/voices/', label: 'Voices', icon: Headphones }] as const;
  return <header className="site-header"><div className="wrap header-row"><Brand/><nav aria-label={t('Main navigation')}>
    {items.map(({ href: target, label, icon: Icon }) => <a key={target} href={href(target)} aria-current={(target === '/' ? page === '/' : page.startsWith(target)) ? 'page' : undefined}><Icon/>{t(label)}</a>)}
  </nav><div className="header-links">
    <LanguagePicker page={page}/>
    <a className="github-link" href={organization} aria-label="LitoMore Live GitHub"><GitHubMark/><span>GitHub</span><ArrowUpRight size={14}/></a>
  </div></div></header>;
}
function Footer() {
  const { t } = useLocale();
  return <footer className="site-footer"><div className="wrap footer-row"><Brand/><div>
    <a href="https://discord.gg/XAEpsV3vQA">Discord</a><a href="https://qm.qq.com/q/annZa9CiTC">{t('QQ group')}</a>
    <a href={organization + '/assets'}>{t('Pixel art')}</a><a href={organization}>GitHub</a></div></div></footer>;
}
function Homepage() {
  const { locale, zh, t, href } = useLocale();
  const { voices } = content[locale];
  return <main id="main" className="home-page"><section className="hero"><div className="wrap hero-inner">
    <div className="hero-copy"><span className="broadcast-tag"><Camera size={15}/> {t('Open source on Bilibili')}</span>
      <h1>LitoMore<br/><span>Live</span><PixelHeart className="title-heart"/></h1>
      <p>{t('Come hang out while I work on open source.')}<br/>{t('Catch up on stream notes or pick a voice for your chat messages.')}</p>
      <div className="hero-actions"><a className="btn primary" href={liveRoom}><Tv size={19}/> {t('Watch on Bilibili')}</a>
        <a className="btn secondary" href={href('/notes/')}><BookOpen size={18}/> {t('Read the notes')}</a></div>
    </div><HeroArt/></div></section>
    <div className="wrap dashboard">
      <section className="module notes-module"><div className="module-heading"><div className="module-icon"><NotebookText/></div>
        <h2>{t('Stream notes')}</h2>
        <a className="view-all" href={href('/notes/')} aria-label={t('Browse all stream notes')}>{t('View all')} <ChevronRight size={14}/></a></div>
        <p className="module-desc">{t('Projects, tools, and links from recent streams.')}</p><NoteRows latest/></section>
      <section className="module voices-module"><div className="module-heading"><div className="module-icon"><Headphones/></div>
        <h2>{t('Chat voices')}</h2>
        <a className="view-all" href={href('/voices/')} aria-label={t('Browse all chat voices')}>{t('View all')} <ChevronRight size={14}/></a></div>
        <p className="module-desc">{zh ? `试听这 ${voices.length} 个可以朗读弹幕的声音。` : `Try one of ${voices.length} voices that can read your messages aloud.`}</p><SamplePlayer/>
      </section>
    </div></main>;
}

export function App({ path }: { path: string }) {
  return <LocaleContext.Provider value={localeOf(path)}><Page path={path}/></LocaleContext.Provider>;
}
function Page({ path }: { path: string }) {
  const { locale, t, href } = useLocale();
  const page = basePath(path);
  const { notes } = content[locale];
  const note = notes.find(note => note.url === href(page));
  return <><a className="skip-link" href="#main">{t('Skip to content')}</a><Header page={page}/>
    {page === '/' ? <Homepage/> : page === '/notes/' ? <NotesPage/> : page === '/voices/' ? <VoicesPage/> :
      note ? <NotePage note={note}/> : <main id="main" className="wrap inner-page"><h1>{t('Page not found')}</h1><a href={href('/')}>{t('Back to home')}</a></main>}
    <Footer/></>;
}
