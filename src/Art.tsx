import { Camera } from './Icons';
import { Wordmark } from './Wordmark';

export function PixelHeart({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M2 0h4v2h4V0h4v2h2v6h-2v2h-2v2h-2v2H6v-2H4v-2H2V8H0V2h2Z"/>
    <path fill="#ff86bc" d="M2 2h4v2h4V2h4v6h-2v2h-2v2H6v-2H4V8H2Z"/>
    <path fill="#fff5ff" d="M3 3h3v2H3z"/>
  </svg>;
}

export function PixelStar({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 16 20" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M7 0h2v4h2v3h2v1h3v3h-3v2h-2v3H9v4H7v-4H5v-3H3v-2H0V8h3V7h2V4h2Z"/>
    <path fill="var(--star, #ffe483)" d="M7 5h2v3h2v1h2v1h-2v2H9v3H7v-3H5v-2H3V9h2V8h2Z"/>
  </svg>;
}

export function BrandIcon() {
  return <svg viewBox="0 0 30 28" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M3 2h24v3h3v15h-3v3H13l-6 5v-5H3v-3H0V5h3z"/>
    <path fill="#bfa4ff" d="M3 5h24v14H11l-2 2v-2H3z"/>
    <path fill="#fff" d="M4 6h21v2H4z"/>
    <path fill="currentColor" d="M7 10h3v4H7zm12 0h3v4h-3zm-8 4h7v2h-7z"/>
  </svg>;
}

export function HeroArt() {
  return <div className="hero-art" aria-hidden="true">
    <div className="cam-window">
      <div className="cam-bar"><span><Camera/><Wordmark text="streamer.cam"/></span><i>− &nbsp; □ &nbsp; ×</i></div>
      <div className="cam-screen">
        <div className="checker corner-one"/><div className="checker corner-two"/>
        <PixelStar className="window-star"/><PixelStar className="window-star small"/>
        <img src="/art/streamer.webp" alt="" width="800" height="800" fetchPriority="high" draggable="false"/>
      </div>
    </div>
    <div className="heart-bubble"><PixelHeart/></div>
    <PixelStar className="orbit-star"/><PixelStar className="orbit-star tiny"/>
    <div className="artist-sticker"><Wordmark text="LitoMore"/><span>✧</span></div>
  </div>;
}
