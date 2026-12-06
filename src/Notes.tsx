import { useLocale } from './locale';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, CalendarDays, ChevronRight, ExternalLink } from 'lucide-react';
import { content, organization, paths, type Note } from './content';

export function NoteRows({ latest = false }: { latest?: boolean }) {
  const { locale, t } = useLocale();
  const { notes } = content[locale];
  return <ol className="note-rows">{(latest ? notes.slice(0, 3) : notes).map((note, index) =>
    <li key={note.date}><a href={note.url}>
      <div><div className="note-date"><CalendarDays size={13}/><time dateTime={note.date}>{note.date.replaceAll('-', '.')}</time>
        {index === 0 && <span className="latest">{t('Latest')}</span>}</div><strong>{note.title}</strong>{!latest && <p className="note-summary">{note.summary}</p>}</div>
      <ChevronRight size={18}/></a></li>)}</ol>;
}

export function NotesPage() {
  const { t } = useLocale();
  return <main id="main" className="inner-page wrap"><div className="page-intro">
    <h1>{t('Stream notes')}</h1><p>{t('Browse by date to find the projects, tools, and links from each stream.')}</p>
  </div><div className="archive-panel"><NoteRows/></div></main>;
}

export function NotePage({ note }: { note: Note }) {
  const { locale, zh, t, href } = useLocale();
  const source = organization + '/notes/blob/main/' + note.file;
  function link(target: string) {
    if (target.startsWith('#')) return target;
    const url = new URL(target, source);
    if (url.hostname === 'voices.litomore.me') return href('/voices/') + url.hash;
    if (url.origin === 'https://litomore.live' && paths.includes(href(url.pathname))) return href(url.pathname) + url.search + url.hash;
    return url.href;
  }
  return <main id="main" className="inner-page wrap article-wrap">
    <a className="back" href={href('/notes/')}><ArrowLeft size={16}/> {t('All stream notes')}</a>
    <article className="note-article"><header><div className="note-date"><CalendarDays size={16}/><time dateTime={note.date}>{note.date}</time></div>
      <h1>{note.title}</h1><p className="article-summary">{note.summary}</p><a className="source-link" href={source}>{t('Read on GitHub')} <ExternalLink size={14}/></a></header>
      <div className="prose" lang={locale}><Markdown remarkPlugins={[remarkGfm]} components={{
        a: ({ href, children }) => <a href={href ? link(href) : undefined}>{children}</a>,
      }}>{note.body}</Markdown></div>
      <footer className="note-credit">{t('Written by LitoMore')}{zh && ' · 简体中文译文'} · <a href="/licenses/notes.txt">CC BY-NC-SA 4.0</a></footer>
    </article></main>;
}
