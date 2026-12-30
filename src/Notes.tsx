import { Link, useLocation } from 'react-router';
import { notesFeedPath, useLocale } from './locale';
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, ChevronRight, Rss } from './Icons';
import { NotFound } from './App';
import { content, projectFor, type Note } from './content';

export function NoteRows({ latest = false, items }: { latest?: boolean; items?: Note[] }) {
  const { locale, t } = useLocale();
  const { notes } = content[locale];
  return <ol className="note-rows">{(latest ? notes.slice(0, 3) : items ?? notes).map((note, index) =>
    <li key={note.date}><Link to={note.url}>
      <div><div className="note-date"><Calendar size={16}/><time dateTime={note.date}>{note.date.replaceAll('-', '.')}</time>
        {!items && index === 0 && <span className="latest">{t('Latest')}</span>}</div><strong>{note.title}</strong>{!latest && <p className="note-summary">{note.summary}</p>}</div>
      <ChevronRight size={16}/></Link></li>)}</ol>;
}

export function NotesPage() {
  const { locale, t } = useLocale();
  return <main id="main" tabIndex={-1} className="inner-page wrap"><div className="page-intro">
    <h1>{t('Stream notes')}</h1><p>{t('Browse by date to find the projects, tools, and links from each stream.')}</p>
    <a className="feed-link" href={notesFeedPath(locale)} type="application/rss+xml"><Rss/> {t('Subscribe via RSS')}</a>
  </div>
    <ProjectLinks/>
    <div className="archive-panel"><NoteRows/></div></main>;
}

export function ProjectLinks({ note }: { note?: Note }) {
  const { t, locale } = useLocale();
  const projects = content[locale].projects.filter(project => !note || note.projects.includes(project.id));
  if (!projects.length) return null;
  return <nav className="project-links" aria-label={t('Browse by project')}>
    {!note && <h2>{t('Browse by project')}</h2>}
    {projects.map(project => <Link key={project.id} to={project.url}>
      {project.name} <span>{project.notes.length}</span>
    </Link>)}
  </nav>;
}

export function ProjectPage() {
  const { t, href } = useLocale();
  const project = projectFor(href(useLocation().pathname));
  if (!project) return <NotFound/>;
  return <main id="main" tabIndex={-1} className="inner-page wrap">
    <div className="page-intro">
      <Link className="back" to={href('/notes/')}><ArrowLeft/> {t('All stream notes')}</Link>
      <h1>{t('Stream notes for {project}').replace('{project}', project.name)}</h1>
      <p>{project.description}</p>
      <div className="project-resources">
        {project.site && <a className="feed-link" href={project.site}>{t('Project website')} <ArrowUpRight size={16}/></a>}
        <a className="feed-link" href={'https://github.com/' + project.repo}>{t('Source code')} <ArrowUpRight size={16}/></a>
        {project.id === 'blivechat-say' && <Link className="feed-link" to={href('/voices/')}>{t('Chat voices')} <ArrowRight size={16}/></Link>}
      </div>
    </div>
    <div className="archive-panel"><NoteRows items={project.notes}/></div>
  </main>;
}
