import { useLocale } from './locale';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Pause, Play, Search } from 'lucide-react';
import { usePlayer } from './Audio';
import { content, type Voice } from './content';

const dimensions = { series: 'Source', region: 'Region', dialect: 'Dialect', quality: 'Quality' } as const;
type Dimension = keyof typeof dimensions;
const keys = Object.keys(dimensions) as Dimension[];
const all = { series: '', region: '', dialect: '', quality: '' };

function VoiceCard({ voice, player }: { voice: Voice; player: ReturnType<typeof usePlayer> }) {
  const { t, zh } = useLocale();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const command = '/voice ' + voice.displayName;
  const playing = player.playing === voice.id;
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch { window.prompt(t('Copy this chat command'), command); }
  }
  return <article className={'voice-card' + (playing ? ' playing' : '')} id={voice.id}>
    <div className="voice-meta"><span>{voice.series}</span><span>{voice.region} · {voice.dialect}</span></div>
    <h2>{voice.label}</h2><div className="quality">{voice.quality}</div>
    <details className="transcript"><summary>{t('Sample greeting')}</summary><p lang="zh">{voice.greeting}</p>{!zh && <p lang="en">{voice.greetingEn}</p>}</details>
    <code>{command}</code>
    <div className="voice-actions"><button onClick={() => player.toggle(voice)} aria-pressed={playing} aria-label={t(playing ? 'Stop' : 'Play') + ' ' + voice.label}>
      {playing ? <Pause/> : <Play/>}{t(playing ? 'Stop' : 'Play')}</button>
      <button onClick={copy} aria-label={t('Copy command for {voice}').replace('{voice}', () => voice.label)}>{copied ? <Check/> : <Copy/>}<span role="status">{t(copied ? 'Copied' : 'Copy command')}</span></button></div>
    {player.failed === voice.id && <p role="status">{t('Playback failed.')} <a href={voice.audio}>{t('Open audio file')}</a></p>}
  </article>;
}

export function VoicesPage() {
  const { locale, t, zh } = useLocale();
  const { voices } = content[locale];
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(all);
  const player = usePlayer();
  const needle = query.trim().toLowerCase();
  const matchesText = (voice: Voice) => [voice.englishName, voice.chineseName, voice.displayName, voice.name, voice.id, voice.series, voice.region, voice.quality, voice.dialect].join(' ').toLowerCase().includes(needle);
  const matches = (voice: Voice, except?: Dimension) => matchesText(voice) && keys.every(key => key === except || !filters[key] || filters[key] === voice[key]);
  const visible = voices.filter(voice => matches(voice));
  function reset() { setFilters(all); setQuery(''); player.stop(); }
  return <main id="main" className="inner-page wrap"><div className="page-intro">
    <h1>{t('Chat voices')}</h1><p>{t('Play a sample, then copy its')} <code>/voice</code> {t('command into Bilibili chat. That voice will read your messages aloud.')}</p>
  </div><section className="filter-box" aria-label={t('Filter voices')}>
    <label className="voice-search"><Search size={18}/><input type="search" placeholder={t('Search by voice name or dialect…')} aria-label={t('Search voices')} value={query}
      onChange={event => { setQuery(event.target.value); player.stop(); }}/></label>
    <div className="filter-grid">{keys.map(key => <label key={key}>{t(dimensions[key])}<div className="select-wrap">
      <select value={filters[key]} onChange={event => { setFilters({ ...filters, [key]: event.target.value }); player.stop(); }}>
        <option value="">{t('All')}</option>{Array.from(new Set(voices.map(v => v[key]))).map(option => {
          const count = voices.filter(v => v[key] === option && matches(v, key)).length;
          return <option key={option} value={option} disabled={!count}>{option} ({count})</option>;
        })}
      </select><ChevronDown size={15}/></div></label>)}</div>
    <p className="quality-guide">{t('Edge TTS offers neural voices. macOS voices come in Standard, Enhanced, and Premium quality.')}</p>
  </section><div className="results"><span role="status">{zh ? `${visible.length} 个声音` : `${visible.length} ${visible.length === 1 ? 'voice' : 'voices'}`}</span>
    {(needle || keys.some(key => filters[key])) && <button onClick={reset}>{t('Clear filters')}</button>}</div>
    {visible.length ? <div className="voice-grid">{visible.map(voice => <VoiceCard key={voice.id} voice={voice} player={player}/>)}</div> :
      <p className="empty">{t('No matching voices. Try another name or clear the filters.')}</p>}
  </main>;
}
