import { useLocale } from './locale';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Square } from 'lucide-react';
import { content, type Sample } from './content';

export function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState('');
  const [failed, setFailed] = useState('');
  function stop() {
    if (audio.current) {
      audio.current.onended = null;
      audio.current.onerror = null;
      audio.current.pause();
      audio.current = null;
    }
    setPlaying('');
  }
  useEffect(() => () => { audio.current?.pause(); }, []);
  async function toggle(voice: Sample) {
    const current = audio.current;
    stop();
    setFailed('');
    if (current && current.dataset.id === voice.id) return;
    const next = new Audio(voice.audio);
    audio.current = next;
    next.dataset.id = voice.id;
    next.onended = stop;
    const onError = () => {
      if (audio.current !== next) return;
      stop();
      setFailed(voice.id);
    };
    next.onerror = onError;
    setPlaying(voice.id);
    try { await next.play(); } catch { onError(); }
  }
  return { playing, failed, stop, toggle };
}

const bars = [3,5,3,8,12,6,13,19,9,22,15,8,16,25,18,11,24,35,18,27,14,20,31,15,11,23,14,8,19,13,22,10,16,27,15,8,12,19,10,6,12,7,5,3];
function Waveform() {
  return <div className="waveform" aria-hidden="true">{bars.map((height, i) =>
    <i key={i} style={{ height: height + 'px', animationDelay: (i % 5) * -0.12 + 's' }} />)}</div>;
}

export function SamplePlayer() {
  const { locale, t } = useLocale();
  const { voices } = content[locale];
  const [index, setIndex] = useState(Math.max(0, voices.findIndex(voice => voice.id === 'edge-xiaoxiao')));
  const voice = voices[index];
  const player = usePlayer();
  const playing = player.playing === voice.id;
  const duration = Math.round(voice.duration);
  function step(offset: number) {
    player.stop();
    setIndex((index + offset + voices.length) % voices.length);
  }
  return <div className={'sample-player' + (playing ? ' playing' : '')}>
    <div className="sample-display">
      <div className="sample-voice" aria-live="polite" aria-atomic="true">
        <h3>{voice.label}</h3>
        <p>{voice.series} · {voice.dialect}</p>
      </div>
      <div className="sample-meter">
        <Waveform/>
        <time dateTime={`PT${duration}S`}>{Math.floor(duration / 60)}:{String(duration % 60).padStart(2, '0')}</time>
      </div>
    </div>
    <div className="sample-controls">
      <button className="sample-play" type="button" onClick={() => player.toggle(voice)}>
        {playing ? <Square size={14} fill="currentColor" aria-hidden="true"/> : <Play size={16} fill="currentColor" aria-hidden="true"/>}
        {t(playing ? 'Stop preview' : 'Play sample')}
      </button>
      <div className="sample-navigation">
        <button type="button" onClick={() => step(-1)} aria-label={t('Previous voice')}><ChevronLeft size={18} aria-hidden="true"/></button>
        <button type="button" onClick={() => step(1)} aria-label={t('Next voice')}><ChevronRight size={18} aria-hidden="true"/></button>
      </div>
    </div>
    {player.failed === voice.id && <p role="status">{t('Playback failed.')} <a href={voice.audio}>{t('Open audio file')}</a></p>}
  </div>;
}
