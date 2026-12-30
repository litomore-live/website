import { summaries, samples } from './generated/catalog.json';
import registry from './projects.json';
import { basePath, localeOf, locales, localPath, translate, type Locale, type Message } from './locale';

const dialects: Record<string, Message> = {
  mandarin: 'Mandarin', northeastern: 'Northeastern Mandarin (Liaoning)', shaanxi: 'Shaanxi dialect',
  sichuan: 'Sichuan dialect', cantonese: 'Cantonese', 'taiwan-mandarin': 'Taiwanese Mandarin',
};
function contentFor(locale: Locale) {
  const zh = locale === 'zh-CN';
  const notes = summaries.map(note => ({
    date: note.date, file: note.file, published: note.published, modified: note.modified,
    title: zh ? note.titleZh : note.titleEn,
    summary: (zh ? note.summaryZh : note.summaryEn).replaceAll('`', ''),
    projects: note.projects as string[], keywords: zh ? note.keywordsZh : note.keywordsEn,
    url: localPath('/notes/' + note.date + '-' + note.slug, locale),
  }));
  const projects = Object.entries(registry).map(([id, project]) => ({
    ...project, id, site: 'site' in project ? project.site : undefined,
    description: zh ? project.zh : project.en,
    url: localPath('/projects/' + id, locale),
    notes: notes.filter(note => note.projects.includes(id)),
  })).filter(project => project.notes.length >= 2);
  const voices = samples.map(voice => {
    const englishName = voice.name.startsWith('edge:')
      ? voice.name.match(/-([A-Za-z]+)Neural$/)?.[1] ?? voice.name
      : voice.name.startsWith('Siri ') ? voice.name : voice.name.split(' (')[0];
    return {
      ...voice, label: zh ? voice.labelZh : englishName, englishName, chineseName: voice.labelZh,
      audio: '/' + voice.audio,
      series: voice.id.startsWith('edge-') ? 'Edge TTS' : voice.id.startsWith('siri-') ? 'Siri' : 'macOS',
      dialect: dialects[voice.dialect] ? translate(locale, dialects[voice.dialect]) : voice.dialect,
    };
  });
  return { notes, voices, projects };
}
export const content = { en: contentFor('en'), 'zh-CN': contentFor('zh-CN') };
export type Sample = (typeof content.en.voices)[number];
export const liveRoom = 'https://live.bilibili.com/21532777';
export const organization = 'https://github.com/litomore-live';

export type Note = typeof content.en.notes[number];
export const projectFor = (path: string) => content[localeOf(path)].projects.find(project => project.url === path);
export function pageTitle(path: string) {
  const page = basePath(path);
  const locale = localeOf(path);
  if (page === '/') return translate(locale, 'LitoMore Live — Open Source Development on Bilibili');
  const project = projectFor(path);
  if (project) return translate(locale, 'Stream notes for {project}').replace('{project}', project.name) + ' · LitoMore Live';
  const name = content[locale].notes.find(note => note.url === localPath(page, locale))?.title
    ?? translate(locale, page === '/notes/' ? 'Open Source Development Notes'
        : page === '/voices/' ? 'Bilibili Chat Voice Samples & TTS' : 'Page not found');
  return name + ' · LitoMore Live';
}
export const paths = locales.flatMap(locale => [
  ...['/', '/notes/', '/voices/'].map(path => localPath(path, locale)),
  ...content[locale].notes.map(note => note.url),
  ...content[locale].projects.map(project => project.url),
]);
export const legacyPaths = new Map(locales.flatMap(locale => content[locale].notes.map(note =>
  [localPath('/notes/' + note.date, locale), note.url] as const)));

export function relatedNotes(note: Note, notes: Note[]) {
  return notes.filter(other => other !== note).map(other => ({
    other, score: note.projects.filter(id => other.projects.includes(id)).length * 3
      + note.keywords.filter(word => other.keywords.includes(word)).length,
  })).filter(item => item.score).sort((a, b) => b.score - a.score).slice(0, 3).map(({ other }) => other);
}
