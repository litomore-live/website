import notesData from './data/notes.json';
import voicesData from './data/voices.json';
import translations from './data/localization.json';
import { basePath, localeOf, locales, localPath, translate, type Locale, type Message } from './locale';

const localized: {
  notes: Record<string, { titleEn: string; titleZh: string; summaryEn: string; summaryZh: string; bodyZh: string }>;
  voices: Record<string, { labelZh: string; greetingEn: string }>;
} = translations;

const dialects: Record<string, Message> = {
  mandarin: 'Mandarin', northeastern: 'Northeastern Mandarin (Liaoning)', shaanxi: 'Shaanxi dialect',
  sichuan: 'Sichuan dialect', cantonese: 'Cantonese', 'taiwan-mandarin': 'Taiwanese Mandarin',
};
const qualities: Record<string, Message> = {
  standard: 'Standard', enhanced: 'Enhanced', premium: 'Premium', neural: 'Neural',
};
function contentFor(locale: Locale) {
  const zh = locale === 'zh-CN';
  const notes = notesData.map(note => {
    const copy = localized.notes[note.date];
    return {
      ...note, title: zh ? copy.titleZh : copy.titleEn,
      body: zh ? copy.bodyZh : note.body, summary: zh ? copy.summaryZh : copy.summaryEn,
      url: localPath('/notes/' + note.date, locale),
    };
  });
  const voices = voicesData.map(voice => {
    const copy = localized.voices[voice.id];
    const englishName = voice.name.startsWith('edge:')
      ? voice.name.match(/-([A-Za-z]+)Neural$/)?.[1] ?? voice.name
      : voice.name.startsWith('Siri ') ? voice.name : voice.name.split(' (')[0];
    return {
      ...voice, label: zh ? copy.labelZh : englishName, englishName, chineseName: copy.labelZh,
      greetingEn: copy.greetingEn, audio: '/' + voice.audio,
      region: translate(locale, voice.locale === 'zh_TW' ? 'Taiwan' : voice.locale === 'zh_HK' ? 'Hong Kong' : 'Mainland China'),
      series: voice.id.startsWith('edge-') ? 'Edge TTS' : voice.id.startsWith('siri-') ? 'Siri' : 'macOS',
      dialect: dialects[voice.dialect] ? translate(locale, dialects[voice.dialect]) : voice.dialect,
      quality: qualities[voice.quality] ? translate(locale, qualities[voice.quality]) : voice.quality,
    };
  });
  return { notes, voices };
}
export const content = { en: contentFor('en'), 'zh-CN': contentFor('zh-CN') };
export type Note = (typeof content.en.notes)[number];
export type Voice = (typeof content.en.voices)[number];
export const liveRoom = 'https://live.bilibili.com/21532777';
export const organization = 'https://github.com/litomore-live';

export function pageTitle(path: string) {
  const page = basePath(path);
  const locale = localeOf(path);
  if (page === '/') return 'LitoMore Live';
  const name = content[locale].notes.find(note => note.url === localPath(page, locale))?.title
    ?? translate(locale, page === '/notes/' ? 'Stream notes' : page === '/voices/' ? 'Chat voices' : 'Page not found');
  return name + ' · LitoMore Live';
}
export const paths = locales.flatMap(locale => [
  ...['/', '/notes/', '/voices/'].map(path => localPath(path, locale)),
  ...content[locale].notes.map(note => note.url),
]);
