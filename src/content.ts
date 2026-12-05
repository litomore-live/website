import notesData from './data/notes.json';
import voicesData from './data/voices.json';

export const notes = notesData.map(note => ({
  ...note,
  url: '/notes/' + note.date + '/',
}));
export type Note = (typeof notes)[number];

export const dialects: Record<string, string> = {
  mandarin: 'Mandarin', northeastern: 'Northeastern Mandarin (Liaoning)', shaanxi: 'Shaanxi dialect',
  sichuan: 'Sichuan dialect', cantonese: 'Cantonese', 'taiwan-mandarin': 'Taiwanese Mandarin',
};
export const qualities: Record<string, string> = {
  standard: 'Standard', enhanced: 'Enhanced', premium: 'Premium', neural: 'Neural',
};
export const voices = voicesData.map(voice => ({
  ...voice,
  // The upstream displayName is the exact argument used by the chat command.
  label: voice.name.startsWith('edge:')
    ? voice.name.match(/-([A-Za-z]+)Neural$/)?.[1] ?? voice.name
    : voice.name.startsWith('Siri ') ? voice.name : voice.name.split(' (')[0],
  audio: '/' + voice.audio,
  region: voice.locale === 'zh_TW' ? 'Taiwan' : voice.locale === 'zh_HK' ? 'Hong Kong' : 'Mainland China',
  series: voice.id.startsWith('edge-') ? 'Edge TTS' : voice.id.startsWith('siri-') ? 'Siri' : 'macOS',
  dialect: dialects[voice.dialect] ?? voice.dialect,
  quality: qualities[voice.quality] ?? voice.quality,
}));
export type Voice = (typeof voices)[number];
export const liveRoom = 'https://live.bilibili.com/21532777';
export const organization = 'https://github.com/litomore-live';

export function normalize(path: string) {
  return path.replace(/\/+$/, '') + '/';
}
export function pageTitle(path: string) {
  const page = normalize(path);
  if (page === '/') return 'LitoMore Live';
  const name = notes.find(note => note.url === page)?.title ?? ({ '/notes/': 'Stream notes', '/voices/': 'Chat voices' }[page] ?? 'Page not found');
  return name + ' · LitoMore Live';
}
export const paths = ['/', '/notes/', '/voices/', ...notes.map(note => note.url)];
