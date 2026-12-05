import { ArrowUpRight, BookOpen, Camera, ChevronRight, Headphones, Home, NotebookText, Tv } from 'lucide-react';
import { BrandIcon, HeroArt, PixelHeart } from './Art';
import { SamplePlayer } from './Audio';
import { NotePage, NoteRows, NotesPage } from './Notes';
import { VoicesPage } from './Voices';
import { liveRoom, normalize, notes, organization, paths, voices } from './content';

function GitHubMark() {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.17 1.73 1.17 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.55 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.61 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.31-2.64 5.26-5.15 5.54.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/></svg>;
}
function Brand() {
  return <a href="/" className="brand" aria-label="LitoMore Live home"><BrandIcon/><span>LitoMore<span className="brand-live">.live</span></span></a>;
}
function Header({ page }: { page: string }) {
  const items = [{ href: '/', label: 'Home', icon: Home }, { href: '/notes/', label: 'Notes', icon: NotebookText }, { href: '/voices/', label: 'Voices', icon: Headphones }];
  return <header className="site-header"><div className="wrap header-row"><Brand/><nav aria-label="Main navigation">
    {items.map(({ href, label, icon: Icon }) => <a key={href} href={href} aria-current={(href === '/' ? page === '/' : page.startsWith(href)) ? 'page' : undefined}><Icon/>{label}</a>)}
  </nav><a className="github-link" href={organization} aria-label="LitoMore Live GitHub"><GitHubMark/><span>GitHub</span><ArrowUpRight size={14}/></a></div></header>;
}
function Footer() {
  return <footer className="site-footer"><div className="wrap footer-row"><Brand/><div>
    <a href="https://discord.gg/XAEpsV3vQA">Discord</a><a href="https://qm.qq.com/q/annZa9CiTC">QQ group</a>
    <a href={organization + '/assets'}>Pixel art</a><a href={organization}>GitHub</a></div></div></footer>;
}
function Homepage() {
  return <main id="main" className="home-page"><section className="hero"><div className="wrap hero-inner">
    <div className="hero-copy"><span className="broadcast-tag"><Camera size={15}/> Open source on Bilibili</span>
      <h1>LitoMore<br/><span>Live</span><PixelHeart className="title-heart"/></h1>
      <p>Come hang out while I work on open source.<br/>Catch up on stream notes or pick a voice for your chat messages.</p>
      <div className="hero-actions"><a className="btn primary" href={liveRoom}><Tv size={19}/> Watch on Bilibili</a>
        <a className="btn secondary" href="/notes/"><BookOpen size={18}/> Read the notes</a></div>
    </div><HeroArt/></div></section>
    <div className="wrap dashboard">
      <section className="module notes-module"><div className="module-heading"><div className="module-icon"><NotebookText/></div>
        <h2>Stream notes</h2>
        <a className="view-all" href="/notes/" aria-label="Browse all stream notes">View all <ChevronRight size={14}/></a></div>
        <p className="module-desc">Projects, tools, and links from recent streams.</p><NoteRows latest/></section>
      <section className="module voices-module"><div className="module-heading"><div className="module-icon"><Headphones/></div>
        <h2>Chat voices</h2>
        <a className="view-all" href="/voices/" aria-label="Browse all chat voices">View all <ChevronRight size={14}/></a></div>
        <p className="module-desc">Try one of {voices.length} voices that can read your messages aloud.</p><SamplePlayer/>
      </section>
    </div></main>;
}

export function App({ path }: { path: string }) {
  const page = normalize(path);
  const note = notes.find(note => note.url === page);
  return <><a className="skip-link" href="#main">Skip to content</a><Header page={paths.includes(page) ? page : ''}/>
    {page === '/' ? <Homepage/> : page === '/notes/' ? <NotesPage/> : page === '/voices/' ? <VoicesPage/> :
      note ? <NotePage note={note}/> : <main id="main" className="wrap inner-page"><h1>Page not found</h1><a href="/">Back to home</a></main>}
    <Footer/></>;
}
