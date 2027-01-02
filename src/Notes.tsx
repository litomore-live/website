import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { notesFeedPath, useLocale } from './locale';
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, ChevronLeft, ChevronRight, Rss } from './Icons';
import { NotFound } from './App';
import { archives, archiveUrl, content, type Archive, type Note, type Project } from './content';

export function NoteRows({ latest = false, items }: { latest?: boolean; items?: Note[] }) {
  const { locale, t } = useLocale();
  const { notes } = content[locale];
  return <ol className="note-rows">{(latest ? notes.slice(0, 3) : items ?? notes).map(note =>
    <li key={note.date}><Link to={note.url}>
      <div><div className="note-date"><Calendar size={16}/><time dateTime={note.date}>{note.date.replaceAll('-', '.')}</time>
        {note === notes[0] && <span className="latest">{t('Latest')}</span>}</div><strong>{note.title}</strong>{!latest && <p className="note-summary">{note.summary}</p>}</div>
      <ChevronRight size={16}/></Link></li>)}</ol>;
}

export function ProjectLinks({ note }: { note: Note }) {
  const { t, locale } = useLocale();
  const projects = content[locale].projects.filter(project => note.projects.includes(project.id));
  if (!projects.length) return null;
  return <nav className="project-links" aria-label={t('Browse by project')}>
    {projects.map(project => <Link key={project.id} to={project.url}>
      {project.name} <span>{project.notes.length}</span>
    </Link>)}
  </nav>;
}

function ProjectIntro({ project }: { project: Project }) {
  const { t, href } = useLocale();
  return <div className="page-intro">
    <Link className="back" to={href('/notes/')}><ArrowLeft/> {t('All stream notes')}</Link>
    <h1>{t('Stream notes for {project}').replace('{project}', project.name)}</h1>
    <p>{project.description}</p>
    <div className="project-resources">
      {project.site && <a className="feed-link" href={project.site}>{t('Project website')} <ArrowUpRight size={16}/></a>}
      <a className="feed-link" href={'https://github.com/' + project.repo}>{t('Source code')} <ArrowUpRight size={16}/></a>
      {project.id === 'blivechat-say' && <Link className="feed-link" to={href('/voices/')}>{t('Chat voices')} <ArrowRight size={16}/></Link>}
    </div>
  </div>;
}

function NoteCalendar({ archive, compact }: { archive: Archive; compact: boolean | undefined }) {
  const { t, zh, locale } = useLocale();
  const [params, setParams] = useSearchParams();
  // The static HTML always shows the month of the first entry on this page.
  const months = [...new Set(archive.notes.map(note => note.date.slice(0, 7)))];
  const selected = compact !== undefined && params.get('month');
  const month = selected && months.includes(selected) ? selected : archive.items[0].date.slice(0, 7);
  const index = months.indexOf(month);
  const [year, number] = month.split('-').map(Number);
  const offset = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const entries = new Map(archive.notes.filter(note => note.date.startsWith(month)).map(note => [note.date, note]));
  const formatter = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const label = (value: string) => formatter.format(new Date(value + '-01'));
  function changeMonth(value: string) {
    setParams({ month: value }, { preventScrollReset: true, replace: true });
  }
  return <details className="note-calendar" open={!compact} name={compact ? 'archive' : undefined}>
    <summary>{months.length > 1 ? t('Browse by date') : label(month)}</summary>
    {months.length > 1 && <div className="month-picker">
      <button aria-label={t('Previous month with notes')} disabled={index === months.length - 1}
        onClick={() => changeMonth(months[index + 1])}><ChevronLeft size={16}/></button>
      <select aria-label={t('Choose month')} value={month} onChange={event => changeMonth(event.target.value)}>
        {months.map(value => <option key={value} value={value}>{label(value)}</option>)}
      </select>
      <button aria-label={t('Next month with notes')} disabled={index === 0}
        onClick={() => changeMonth(months[index - 1])}><ChevronRight size={16}/></button>
    </div>}
    <div className="calendar-days">
      {(zh ? [...'一二三四五六日'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']).map(day => <b key={day}>{day}</b>)}
      {Array.from({ length: days }, (_, i) => {
        const date = month + '-' + String(i + 1).padStart(2, '0');
        const note = entries.get(date);
        const style = i === 0 ? { gridColumnStart: offset + 1 } : undefined;
        return note ? <Link key={date} style={style} to={note.url} title={note.title} aria-label={date + ' · ' + note.title}>{i + 1}</Link>
          : <span key={date} style={style}>{i + 1}</span>;
      })}
    </div>
  </details>;
}

function ArchiveSidebar({ archive }: { archive: Archive }) {
  const { locale, t, href } = useLocale();
  const { projects, notes } = content[locale];
  const [compact, setCompact] = useState<boolean>();
  useEffect(() => {
    const media = matchMedia('(max-width: 900px)');
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <aside className="archive-sidebar" data-pending={compact === undefined ? '' : undefined}>
    {!!archive.items.length && <NoteCalendar archive={archive} compact={compact}/>}
    {!!projects.length && <details open={!compact} name={compact ? 'archive' : undefined}>
      <summary>{t('Browse by project')}</summary>
      <nav aria-label={t('Browse by project')}>
        {[{ url: href('/notes/'), name: t('All notes'), notes }, ...projects].map(item =>
          <Link key={item.url} to={item.url} aria-current={archive.base === item.url ? 'true' : undefined}>
            {item.name} <span>{item.notes.length}</span>
          </Link>)}
      </nav>
    </details>}
  </aside>;
}

function Pagination({ base, page, pages }: Archive) {
  const { t } = useLocale();
  if (pages < 2) return null;
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  return <nav className="pagination" aria-label={t('Note pages')}>
    {page > 1 ? <Link to={archiveUrl(base, page - 1)} rel="prev" aria-label={t('Previous page')}><ChevronLeft size={16}/></Link>
      : <span aria-hidden="true"><ChevronLeft size={16}/></span>}
    {Array.from({ length: Math.min(5, pages) }, (_, i) => first + i).map(n =>
      <Link key={n} to={archiveUrl(base, n)} aria-label={t('Page {page}').replace('{page}', String(n))}
        aria-current={n === page ? 'page' : undefined}>{n}</Link>)}
    {page < pages ? <Link to={archiveUrl(base, page + 1)} rel="next" aria-label={t('Next page')}><ChevronRight size={16}/></Link>
      : <span aria-hidden="true"><ChevronRight size={16}/></span>}
  </nav>;
}

export function NotesPage() {
  const { locale, t, zh, href } = useLocale();
  const archive = archives.get(href(useLocation().pathname));
  if (!archive) return <NotFound/>;
  const { project, start, items, notes, pages } = archive;
  const count = zh ? notes.length + ' 篇' : notes.length + (notes.length === 1 ? ' note' : ' notes');
  return <main id="main" tabIndex={-1} className="inner-page wrap notes-page">
    {project ? <ProjectIntro project={project}/> : <div className="page-intro archive-intro">
      <h1>{t('Stream notes')}</h1>
      <a className="feed-link" aria-label={t('Subscribe via RSS')} href={notesFeedPath(locale)} type="application/rss+xml">
        <Rss/> <span>{t('Subscribe via RSS')}</span>{!zh && <span className="short-rss">RSS</span>}
      </a>
    </div>}
    <div className="archive-layout">
      <ArchiveSidebar archive={archive}/>
      <section>
        <div className="archive-panel">
          <div className="archive-heading">
            <h2>{project?.name ?? t('All notes')}</h2>
            <span>{pages > 1 && (start + 1) + '–' + (start + items.length) + ' / '}{count}</span>
          </div>
          <NoteRows items={items}/>
        </div>
        <Pagination {...archive}/>
      </section>
    </div>
  </main>;
}
