import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, CalendarDays, ChevronRight, ExternalLink } from 'lucide-react';
import { notes, organization, type Note } from './content';

export function NoteRows({ latest = false }: { latest?: boolean }) {
  return <ol className="note-rows">{(latest ? notes.slice(0, 3) : notes).map((note, index) =>
    <li key={note.date}><a href={note.url}>
      <div><div className="note-date"><CalendarDays size={13}/><time dateTime={note.date}>{note.date.replaceAll('-', '.')}</time>
        {index === 0 && <span className="latest">Latest</span>}</div><strong>{note.title}</strong></div>
      <ChevronRight size={18}/></a></li>)}</ol>;
}

export function NotesPage() {
  return <main id="main" className="inner-page wrap"><div className="page-intro">
    <h1>Stream notes</h1><p>Browse by date to find the projects, tools, and links from each stream.</p>
  </div><div className="archive-panel"><NoteRows/></div></main>;
}

export function NotePage({ note }: { note: Note }) {
  const source = organization + '/notes/blob/main/' + note.file;
  function link(href: string) {
    if (href.startsWith('#')) return href;
    const url = new URL(href, source);
    return url.hostname === 'voices.litomore.me' ? '/voices/' + url.hash : url.href;
  }
  return <main id="main" className="inner-page wrap article-wrap">
    <a className="back" href="/notes/"><ArrowLeft size={16}/> All stream notes</a>
    <article className="note-article"><header><div className="section-label"><CalendarDays size={16}/>{note.date}</div>
      <h1>{note.title}</h1><a className="source-link" href={source}>Read on GitHub <ExternalLink size={14}/></a></header>
      <div className="prose" lang="en"><Markdown remarkPlugins={[remarkGfm]} components={{
        a: ({ href, children }) => <a href={href ? link(href) : undefined}>{children}</a>,
      }}>{note.body}</Markdown></div>
      <footer className="note-credit">Written by LitoMore · <a href="/licenses/notes.txt">CC BY-NC-SA 4.0</a></footer>
    </article></main>;
}
