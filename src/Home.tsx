import { Link } from 'react-router';
import { BookOpen, Camera, ChevronRight, Headphones, Notebook, Tv } from './Icons';
import { Wordmark } from './Wordmark';
import { HeroArt, PixelHeart } from './Art';
import { SamplePlayer } from './Audio';
import { NoteRows } from './Notes';
import { content, liveRoom } from './content';
import { useLocale } from './locale';

export function Homepage() {
  const { locale, zh, t, href } = useLocale();
  const { voices } = content[locale];
  return <main id="main" tabIndex={-1} className="home-page"><section className="hero"><div className="wrap hero-inner">
    <div className="hero-copy"><span className="broadcast-tag"><Camera size={16}/> {t('Open source on Bilibili')}</span>
      <h1>
        <span className="sr-only">LitoMore Live</span>
        <Wordmark text="LitoMore" shadow="#ff5bbd"/>
        <span className="hero-live"><Wordmark text="Live" shadow="var(--ink)"/><PixelHeart className="title-heart"/></span>
      </h1>
      <p>{t('Come hang out while I work on open source.')}<br/>{t('Catch up on stream notes or pick a voice for your chat messages.')}</p>
      <div className="hero-actions"><a className="btn primary" href={liveRoom}><Tv/> {t('Watch on Bilibili')}</a>
        <Link className="btn secondary" to={href('/notes/')}><BookOpen/> {t('Read the notes')}</Link></div>
    </div><HeroArt/></div></section>
    <div className="wrap dashboard">
      <section className="module notes-module"><div className="module-heading"><div className="module-icon"><Notebook/></div>
        <h2>{t('Stream notes')}</h2>
        <Link className="view-all" to={href('/notes/')} aria-label={t('Browse all stream notes')}>{t('View all')} <ChevronRight size={16}/></Link></div>
        <p className="module-desc">{t('Projects, tools, and links from recent streams.')}</p><NoteRows latest/></section>
      <section className="module voices-module"><div className="module-heading"><div className="module-icon"><Headphones/></div>
        <h2>{t('Chat voices')}</h2>
        <Link className="view-all" to={href('/voices/')} aria-label={t('Browse all chat voices')}>{t('View all')} <ChevronRight size={16}/></Link></div>
        <p className="module-desc">{zh ? `试听这 ${voices.length} 个可以朗读弹幕的声音。` : `Try one of ${voices.length} voices that can read your messages aloud.`}</p><SamplePlayer/>
      </section>
    </div></main>;
}
