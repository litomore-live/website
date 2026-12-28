import { Link, useLocation } from 'react-router';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, CalendarDays, ExternalLink } from 'lucide-react';
import { NoteParagraph } from './NoteVideo';
import { NotFound } from './App';
import { content, organization, paths } from './content';
import { useLocale } from './locale';

export function NotePage() {
  const { pathname } = useLocation();
  const { locale, zh, t, href } = useLocale();
  const note = content[locale].notes.find(note => note.url === href(pathname));
  if (!note) return <NotFound/>;

  const source = organization + '/notes/blob/main/' + note.file;
  function link(target: string) {
    if (target.startsWith('#')) return target;
    const url = new URL(target, source);
    if (url.hostname === 'voices.litomore.me') return href('/voices/') + url.search + url.hash;
    if (url.origin === 'https://litomore.live' && paths.includes(href(url.pathname))) return href(url.pathname) + url.search + url.hash;
    return url.href;
  }
  return <main id="main" tabIndex={-1} className="inner-page wrap article-wrap">
    <Link className="back" to={href('/notes/')}><ArrowLeft size={16}/> {t('All stream notes')}</Link>
    <article className="note-article"><header>
      <div className="note-date">
        <CalendarDays size={16}/><time dateTime={note.date}>{note.date}</time>
        <a className="source-link" href={source}>{t('Read on GitHub')} <ExternalLink size={14}/></a>
      </div>
      <h1>{note.title}</h1><p className="article-summary">{note.summary}</p>
    </header>
      <div className="prose" lang={locale}><Markdown remarkPlugins={[remarkGfm]} components={{
        p: ({ children }) => <NoteParagraph file={note.file}>{children}</NoteParagraph>,
        a: ({ href, children }) => {
          const target = href ? link(href) : undefined;
          return target?.startsWith('/') ? <Link to={target}>{children}</Link> : <a href={target}>{children}</a>;
        },
      }}>{note.body}</Markdown></div>
      <footer className="note-credit">{t('Written by LitoMore')}{zh && ' · 简体中文译文'} · <a href="/licenses/notes.txt">CC BY-NC-SA 4.0</a></footer>
    </article></main>;
}
