import { Link, useLoaderData, useLocation, type LoaderFunctionArgs } from 'react-router';
import Markdown, { type Components } from 'react-markdown';
import { ProjectLinks } from './Notes';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, Calendar, ExternalLink } from './Icons';
import { NoteParagraph } from './NoteVideo';
import { NotFound } from './App';
import { content, legacyPaths, organization, paths, relatedNotes } from './content';
import { localeOf, localPath, useLocale } from './locale';

type Article = { body: string; sections: Record<number, string> };
export const noteBodies = import.meta.glob<Article>('./generated/*.note.json', { import: 'default' });
export async function loader({ request }: LoaderFunctionArgs) {
  const path = new URL(request.url).pathname;
  const locale = localeOf(path);
  const note = content[locale].notes.find(note => note.url === localPath(path, locale));
  return note ? noteBodies['./generated/' + note.date + '.' + locale + '.note.json']() : null;
}

export function NotePage() {
  const { pathname } = useLocation();
  const { locale, zh, t, href } = useLocale();
  const article = useLoaderData<typeof loader>();
  const { notes } = content[locale];
  const index = notes.findIndex(note => note.url === href(pathname));
  const note = notes[index];
  if (!note || !article) return <NotFound/>;
  const { body, sections } = article;
  const related = relatedNotes(note, notes);
  const heading = (Tag: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'): Components['h2'] =>
    ({ node, children }) => {
      const id = sections[node?.position?.start.offset ?? -1];
      return <Tag id={id}>{children}{id && <a className="section-link" href={'#' + id}
        aria-label={t('Link to this section')}>#</a>}</Tag>;
    };

  const source = organization + '/notes/blob/main/' + note.file;
  function link(target: string) {
    if (target.startsWith('#')) return target;
    const url = new URL(target, source);
    if (url.hostname === 'voices.litomore.me') return href('/voices/') + url.search + url.hash;
    if (url.origin === 'https://litomore.live') {
      const path = legacyPaths.get(href(url.pathname)) ?? href(url.pathname);
      if (paths.includes(path)) return path + url.search + url.hash;
    }
    return url.href;
  }
  return <main id="main" tabIndex={-1} className="inner-page wrap article-wrap">
    <Link className="back" to={href('/notes/')}><ArrowLeft/> {t('All stream notes')}</Link>
    <article className="note-article"><header>
      <div className="note-date">
        <Calendar size={16}/><time dateTime={note.date}>{note.date}</time>
        <a className="source-link" href={source}>{t('Read on GitHub')} <ExternalLink size={16}/></a>
      </div>
      <h1>{note.title}</h1><ProjectLinks note={note}/><p className="article-summary">{note.summary}</p>
    </header>
      <div className="prose" lang={locale}><Markdown remarkPlugins={[remarkGfm]} components={{
        h2: heading('h2'), h3: heading('h3'), h4: heading('h4'), h5: heading('h5'), h6: heading('h6'),
        p: ({ children }) => <NoteParagraph file={note.file}>{children}</NoteParagraph>,
        a: ({ href, children }) => {
          const target = href ? link(href) : undefined;
          return target?.startsWith('/') ? <Link to={target}>{children}</Link> : <a href={target}>{children}</a>;
        },
      }}>{body}</Markdown></div>
      <footer className="note-credit">{t('Written by LitoMore')}{zh && ' · 简体中文译文'} · <a href="/licenses/notes.txt">CC BY-NC-SA 4.0</a></footer>
    </article>
    {!!related.length && <section className="related">
      <h2>{t('Related notes')}</h2>
      {related.map(item => <Link key={item.url} to={item.url}><time>{item.date}</time>{item.title}</Link>)}
    </section>}
    <nav className="note-neighbors" aria-label={t('Stream notes')}>
      {notes[index + 1] && <Link rel="prev" to={notes[index + 1].url}><span><ArrowLeft size={16}/> {t('Previous note')}</span>{notes[index + 1].title}</Link>}
      {notes[index - 1] && <Link rel="next" to={notes[index - 1].url}><span>{t('Next note')} <ArrowRight size={16}/></span>{notes[index - 1].title}</Link>}
    </nav>
  </main>;
}
