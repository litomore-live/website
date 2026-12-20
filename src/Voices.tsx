import { useLocale } from './locale';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, FlaskConical, Pause, Play, Search } from 'lucide-react';
import { usePlayer } from './Audio';
import { content, type Voice } from './content';

const dimensions = { dialect: 'Dialect', series: 'Source', region: 'Region', quality: 'Quality' } as const;
type Dimension = keyof typeof dimensions;
const keys = Object.keys(dimensions) as Dimension[];
const all = { dialect: '', series: '', region: '', quality: '' };
const filterOptions = {
  en: getFilterOptions(content.en.voices),
  'zh-CN': getFilterOptions(content['zh-CN'].voices),
};

function getFilterOptions(voices: Voice[]) {
  return {
    dialect: [...new Set(voices.map(voice => voice.dialect))],
    series: [...new Set(voices.map(voice => voice.series))],
    region: [...new Set(voices.map(voice => voice.region))],
    quality: [...new Set(voices.map(voice => voice.quality))],
  };
}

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
    <h3>{voice.label}</h3>
    <div className="voice-meta"><span>{voice.series} · {voice.region}</span><span className="quality">{voice.quality}</span></div>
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
  const options = filterOptions[locale];
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(all);
  const player = usePlayer();
  const needle = query.trim().toLowerCase();
  const matchingText = voices.filter(voice => [voice.englishName, voice.chineseName, voice.displayName, voice.name, voice.id, voice.series, voice.region, voice.quality, voice.dialect].join(' ').toLowerCase().includes(needle));
  const matchesFilters = (voice: Voice, except?: Dimension) => keys.every(key => key === except || !filters[key] || filters[key] === voice[key]);
  const visible = matchingText.filter(voice => matchesFilters(voice));
  function reset() { setFilters(all); setQuery(''); player.stop(); }
  function filterGroup(key: Dimension) {
    const available = matchingText.filter(voice => matchesFilters(voice, key));
    return <fieldset className="filter-group" key={key}>
      <legend>{t(dimensions[key])}</legend>
      <div className="filter-options">{['', ...options[key]].map(option => {
        const count = available.filter(voice => voice[key] === option).length;
        return <label className="filter-option" key={option}>
          <input type="radio" name={key} value={option} checked={filters[key] === option}
            disabled={!!option && !count && filters[key] !== option}
            onChange={() => { setFilters(current => ({ ...current, [key]: option })); player.stop(); }}/>
          <span>{option || t('All')}{option && <small>{count}</small>}</span>
        </label>;
      })}</div>
    </fieldset>;
  }
  return <main id="main" tabIndex={-1} className="inner-page wrap">
    <div className="page-intro">
      <h1>{t('Chat voices')}</h1><p>{t('Play a sample, then copy its')} <code>/voice</code> {t('command into Bilibili chat. That voice will read your messages aloud.')}</p>
      <p className="fish-audio-note">
        <FlaskConical size={16} aria-hidden="true"/>
        <span><strong>{t('Want to try a Fish Audio voice?')}</strong> {t('These voices are still experimental. For now, contact the streamer directly to choose one.')}</span>
      </p>
    </div>
    <section className="voice-filters" aria-label={t('Filter voices')}>
      <label className="voice-search"><Search size={18} aria-hidden="true"/><input type="search" placeholder={t('Search voices')} aria-label={t('Search voices')} value={query}
        onChange={event => { setQuery(event.target.value); player.stop(); }}/></label>
      <div className="filter-groups">{keys.map(filterGroup)}</div>
      <p className="quality-guide">{t('Edge TTS offers neural voices. macOS voices come in Standard, Enhanced, and Premium quality.')}</p>
    </section>
    <div className="results"><span role="status">{zh ? `${visible.length} 个声音` : `${visible.length} ${visible.length === 1 ? 'voice' : 'voices'}`}</span>
      {(query || keys.some(key => filters[key])) && <button onClick={reset}>{t('Clear filters')}</button>}
    </div>
    {visible.length ? options.dialect.map(dialect => {
      const group = visible.filter(voice => voice.dialect === dialect);
      if (!group.length) return null;
      return <section className="voice-group" key={dialect}>
        <h2>{dialect}</h2>
        <div className="voice-grid">{group.map(voice => <VoiceCard key={voice.id} voice={voice} player={player}/>)}</div>
      </section>;
    }) : <p className="empty">{t('No matching voices. Try another name or clear the filters.')}</p>}
  </main>;
}
