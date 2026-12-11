import { Link } from 'react-router';
import { notesFeedPath, useLocale } from './locale';
import { CalendarDays, ChevronRight, Rss } from 'lucide-react';
import { content } from './content';

export function NoteRows({ latest = false }: { latest?: boolean }) {
  const { locale, t } = useLocale();
  const { notes } = content[locale];
  return <ol className="note-rows">{(latest ? notes.slice(0, 3) : notes).map((note, index) =>
    <li key={note.date}><Link to={note.url}>
      <div><div className="note-date"><CalendarDays size={13}/><time dateTime={note.date}>{note.date.replaceAll('-', '.')}</time>
        {index === 0 && <span className="latest">{t('Latest')}</span>}</div><strong>{note.title}</strong>{!latest && <p className="note-summary">{note.summary}</p>}</div>
      <ChevronRight size={18}/></Link></li>)}</ol>;
}

export function NotesPage() {
  const { locale, t } = useLocale();
  return <main id="main" tabIndex={-1} className="inner-page wrap"><div className="page-intro">
    <h1>{t('Stream notes')}</h1><p>{t('Browse by date to find the projects, tools, and links from each stream.')}</p>
    <a className="feed-link" href={notesFeedPath(locale)} type="application/rss+xml"><Rss size={16} aria-hidden="true"/> {t('Subscribe via RSS')}</a>
  </div><div className="archive-panel"><NoteRows/></div></main>;
}
