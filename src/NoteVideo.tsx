import { Children, isValidElement, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import type { ExtraProps } from 'react-markdown';
import { Clapperboard, ExternalLink, Play } from 'lucide-react';
import { useLocale } from './locale';

type Clip = { src: string; caption: ReactNode };

// Only replace whole paragraphs of video links. Keep links in running text intact.
export function NoteParagraph({ children, file }: { children?: ReactNode; file: string }) {
  const clips: Clip[] = [];
  for (const child of Children.toArray(children)) {
    if (typeof child === 'string' && /^[\s·•|]*$/.test(child)) continue;
    if (isValidElement(child) && child.type === 'br') continue;
    if (!isValidElement<ComponentProps<'a'> & ExtraProps>(child)) return <p>{children}</p>;
    const { node, href, children: caption } = child.props;
    if (node?.tagName !== 'a' || !href || node.children.some(n => n.type === 'element' && n.tagName === 'img')) {
      return <p>{children}</p>;
    }
    const url = new URL(href, 'https://raw.githubusercontent.com/litomore-live/notes/main/' + file);
    if (!/^https?:$/.test(url.protocol) || !/\.(mp4|webm)$/i.test(url.pathname)) return <p>{children}</p>;
    clips.push({ src: url.href, caption });
  }
  if (!clips.length) return <p>{children}</p>;
  return <div className="note-videos">{clips.map((clip, i) => <NoteVideo key={i} {...clip}/>)}</div>;
}

function NoteVideo({ src, caption }: Clip) {
  const { t } = useLocale();
  const id = useId();
  const video = useRef<HTMLVideoElement>(null);
  const [nearby, setNearby] = useState(false);
  const [duration, setDuration] = useState(0);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  // Keep native controls in the static HTML and after the first play.
  useEffect(() => {
    const element = video.current!;
    if (!('IntersectionObserver' in window)) return setNearby(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const preview = nearby && !started && !failed;
  function play() {
    const element = video.current!;
    setStarted(true);
    element.focus({ preventScroll: true });
    element.play().catch(error => {
      if (error.name !== 'AbortError') setFailed(true);
    });
  }

  return <figure className="note-video">
    <figcaption>
      <Clapperboard size={17} aria-hidden="true"/>
      <a id={id} href={src}><span>{caption || t('Open video file')}</span><ExternalLink size={14} aria-hidden="true"/></a>
    </figcaption>
    <div className="video-screen">
      <video ref={video} src={src} aria-labelledby={id} playsInline controls={!preview && !failed} tabIndex={preview ? -1 : undefined}
        preload={nearby ? 'metadata' : 'none'} onPlay={() => setStarted(true)}
        onLoadedMetadata={event => setDuration(Math.floor(event.currentTarget.duration))}
        onError={() => setFailed(true)}/>
      {preview && <button type="button" aria-labelledby={id + '-play ' + id} onClick={play}>
        <span id={id + '-play'} hidden>{t('Play')}</span>
        <Play size={24} fill="currentColor" aria-hidden="true"/>
        {duration > 0 && Number.isFinite(duration) && <time dateTime={`PT${duration}S`}>
          {Math.floor(duration / 60)}:{String(duration % 60).padStart(2, '0')}
        </time>}
      </button>}
      {failed && <div role="status">{t('Playback failed.')} <a href={src}>{t('Open video file')}</a></div>}
    </div>
  </figure>;
}
