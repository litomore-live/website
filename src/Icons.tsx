import type { ReactNode } from 'react';

// https://github.com/litomore-live/ui/blob/main/prompts/components/icons.md
const lavender = '#bc94ff';
const mint = '#95ebd5';
const pink = '#ff92c4';
const yellow = '#ffdf72';

function pixelIcon(art: ReactNode) {
  return function Icon({ size = 20 }: { size?: number }) {
    return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width={size} height={size}
      fill="#30203e" shapeRendering="crispEdges" aria-hidden="true">{art}</svg>;
  };
}

export const Home = pixelIcon(<>
  <path d="M8 1h4v2h2v2h2v2h2v2h1v3h-2v7H3v-7H1V9h1V7h2V5h2V3h2z"/>
  <path fill={pink} d="M8 3h4v2h2v2h2v2H4V7h2V5h2z"/>
  <path fill={lavender} d="M5 11h10v6h-2v-5H7v5H5z"/>
  <path fill={yellow} d="M9 14h2v3H9z"/>
</>);

export const Notebook = pixelIcon(<>
  <path d="M3 1h14v2h1v14h-1v2H3v-4H1v-2h2v-2H1V9h2V7H1V5h2z"/>
  <path fill={lavender} d="M5 3h11v14H5v-2h2v-2H5v-2h2V9H5V7h2V5H5z"/>
  <path fill="white" d="M8 5h6v4H8z"/>
  <path d="M9 12h5v2H9z"/>
</>);

export const Headphones = pixelIcon(<>
  <path d="M6 1h8v2h3v2h2v12h-2v2h-6V9h4V6h-2V5H7v1H5v3h4v10H3v-2H1V5h2V3h3z"/>
  <path fill={lavender} d="M6 3h8v1H6zM3 5h1v4H3zm13 0h1v4h-1z"/>
  <path fill={pink} d="M3 11h4v6H4v-2H3zm10 0h4v4h-1v2h-3z"/>
</>);

export const Languages = pixelIcon(<>
  <path d="M1 1h12v5h6v13H7v-5H1z"/>
  <path fill={lavender} d="M3 3h8v3H9v6H3z"/>
  <path fill={mint} d="M11 8h6v9H9v-3h2z"/>
  <path d="M5 4h3v1h1v6H8V9H5v2H4V5h1zM13 9h1v1h2v1h-1v2h-1v1h1v1h1v1h-2v-1h-1v1h-2v-1h1v-1h1v-1h-1v-2h-1v-1h2z"/>
  <path fill="white" d="M5 6h3v1H5z"/>
  <path fill={mint} d="M13 11h1v2h-1z"/>
</>);

export const Camera = pixelIcon(<>
  <path d="M6 2h8v2h4v2h1v10h-2v2H3v-2H1V6h1V4h4z"/>
  <path fill={pink} d="M8 4h4v2h5v10H3V6h5z"/>
  <path d="M8 7h4v1h2v6h-2v1H8v-1H6V8h2z"/>
  <path fill={lavender} d="M8 9h4v4H8z"/>
  <path fill="white" d="M8 9h2v2H8zm7-2h1v2h-1z"/>
</>);

export const Tv = pixelIcon(<>
  <path d="M4 1h3v2h2v2h2V3h2V1h3v2h-2v2h3v1h2v11h-2v2H3v-2H1V6h2V5h3V3H4z"/>
  <path fill={pink} d="M3 7h14v10H3z"/>
  <path d="M5 10h3v4H5zm7 0h3v4h-3zm-4 4h4v1H8z"/>
</>);

export const BookOpen = pixelIcon(<>
  <path d="M1 3h7v1h4V3h7v14h-7v1H8v-1H1z"/>
  <path fill={yellow} d="M3 5h4v1h2v9H3z"/>
  <path fill="white" d="M11 6h2V5h4v10h-6z"/>
  <path fill={lavender} d="M12 8h4v2h-4zm0 4h3v1h-3z"/>
</>);

export const Calendar = pixelIcon(<>
  <path d="M4 1h3v2h6V1h3v2h3v16H1V3h3z"/>
  <path fill={pink} d="M3 5h14v3H3z"/>
  <path fill="white" d="M3 10h14v7H3z"/>
  <path d="M5 12h2v3H5zm4 0h2v3H9zm4 0h2v3h-2z"/>
</>);

export const Palette = pixelIcon(<>
  <path d="M6 1h8v2h3v2h2v7h-2v2h-5v2h1v2h-2v1H6v-2H3v-3H1V6h2V4h3z"/>
  <path fill={yellow} d="M7 3h6v2h2v2h2v4h-2v1h-5v5H7v-2H5v-2H3V7h2V6h2z"/>
  <path d="M5 8h2v2H5zm4-3h2v2H9zm4 3h2v2h-2zm-7 4h2v2H6z"/>
</>);

export const Clapperboard = pixelIcon(<>
  <path d="M1 4h5V3h6V2h6v5h-5v1h6v11H1z"/>
  <path fill="white" d="M3 5h3v2H3zm6-1h3v2H9zm6-1h2v2h-2z"/>
  <path fill={lavender} d="M3 10h14v7H3z"/>
  <path d="M5 12h10v1H5zm0 2h6v1H5z"/>
</>);

export const Flask = pixelIcon(<>
  <path d="M5 1h10v3h-2v4h1v2h2v2h2v2h1v3h-2v2H3v-2H1v-3h1v-2h2v-2h2V8h1V4H5z"/>
  <path fill="white" d="M9 4h2v6h1v2H8v-2h1z"/>
  <path fill={mint} d="M6 12h8v2h2v3H4v-3h2z"/>
  <path d="M7 14h2v2H7zm4-3h2v2h-2z"/>
</>);

export const Search = pixelIcon(<>
  <path d="M5 1h6v2h2v2h2v6h-1v2h2v1h2v2h1v3h-4v-2h-2v-2h-2v-1H5v-1H3v-2H1V5h2V3h2z"/>
  <path fill={mint} d="M5 3h6v2h2v5h-2v2H5v-2H3V5h2z"/>
  <path fill="white" d="M5 5h4v2H7v2H5z"/>
  <path fill={pink} d="M14 14h2v2h-2zm2 2h2v2h-2z"/>
</>);

export const Copy = pixelIcon(<>
  <path d="M1 1h13v5h5v13H6v-5H1z"/>
  <path fill={lavender} d="M3 3h9v3H6v6H3z"/>
  <path fill="white" d="M8 8h9v9H8z"/>
  <path fill={lavender} d="M10 10h5v2h-5zm0 3h4v2h-4z"/>
</>);

export const Check = pixelIcon(<>
  <path d="M1 1h18v18H1z"/>
  <path fill={mint} d="M3 3h14v14H3z"/>
  <path d="M5 9h2v2h2V9h2V7h2V5h2v4h-2v2h-2v2H9v2H7v-2H5z"/>
</>);

export const Play = pixelIcon(<>
  <path d="M3 1h3v2h3v2h3v2h3v1h3v4h-3v1h-3v2H9v2H6v2H3z"/>
  <path fill={mint} d="M5 5h3v2h3v2h3v2h-3v2H8v2H5z"/>
</>);

export const Stop = pixelIcon(<>
  <path d="M2 2h16v16H2z"/>
  <path fill={pink} d="M4 4h12v12H4z"/>
</>);

export const Pause = pixelIcon(<>
  <path d="M2 2h7v16H2zm9 0h7v16h-7z"/>
  <path fill={pink} d="M4 4h3v12H4zm9 0h3v12h-3z"/>
</>);

const chevron = <>
  <path d="M4 2h6v2h2v2h2v2h2v4h-2v2h-2v2h-2v2H4v-4h2v-2h2V8H6V6H4z"/>
  <path fill={lavender} d="M7 4h2v2h2v2h2v4h-2v2H9v2H7v-1h1v-2h2V7H8V5H7z"/>
</>;
export const ChevronRight = pixelIcon(chevron);
export const ChevronLeft = pixelIcon(<g transform="rotate(180 10 10)">{chevron}</g>);
export const ChevronDown = pixelIcon(<g transform="rotate(90 10 10)">{chevron}</g>);

const arrow = <>
  <path d="M8 2h5v2h2v2h2v2h2v4h-2v2h-2v2h-2v2H8v-4h2v-1H1V7h9V6H8z"/>
  <path fill={lavender} d="M3 9h9V8h-1V6h2v2h2v1h1v2h-1v1h-2v2h-2v-2h1v-1H3z"/>
</>;
export const ArrowRight = pixelIcon(arrow);
export const ArrowLeft = pixelIcon(<g transform="rotate(180 10 10)">{arrow}</g>);

export const ArrowUpRight = pixelIcon(<>
  <path d="M6 2h12v12h-4v-3h-2v2h-2v2H8v2H6v1H2v-4h1v-2h2v-2h2V8h2V6H6z"/>
  <path fill={lavender} d="M9 4h7v7h-1V7h-2v2h-2v2H9v2H7v2H5v-2h1v-2h2V9h2V7h2V5H9z"/>
</>);

export const ExternalLink = pixelIcon(<>
  <path d="M1 4h7v3H4v9h9v-4h3v7H1zM10 1h9v9h-3V7h-2v2h-2v2h-2v2H7v-3h2V8h2V6h2V4h-3z"/>
  <path fill={lavender} d="M12 2h6v6h-1V3h-5z"/>
</>);

export const Rss = pixelIcon(<>
  <path d="M1 1h6v1h3v1h3v2h2v2h2v3h1v3h1v6h-4v-5h-1v-3h-2V9h-1V8H9V6H6V5H1zM1 8h5v1h3v2h2v3h1v5H8v-4H7v-2H5v-1H1zM1 15h4v4H1z"/>
  <path fill={yellow} d="M2 2h4v1h3v1h2v1h2v2h2v2h1v2h1v3h1v4h-2v-5h-1v-2h-1V9h-1V8h-1V7h-1V6H9V5H7V4H2zM2 9h4v1h2v2h2v3h1v3H9v-4H8v-1H7v-1H5v-1H2zM2 16h2v2H2z"/>
</>);

export const DiscordMark = pixelIcon(<>
  <path d="M5 3h3v1h4V3h3v1h2v2h1v3h1v6h-2v1h-2v1h-3v-2H8v2H5v-1H3v-1H1V9h1V6h1V4h2z"/>
  <path fill={lavender} d="M5 5h2v1h6V5h2v2h1v3h1v4h-2v1h-1v-2H6v2H5v-1H3v-4h1V7h1z"/>
  <path d="M5 9h3v3H5zm7 0h3v3h-3z"/>
</>);

export const QQMark = pixelIcon(<>
  <path d="M7 1h6v1h2v2h1v5h1v2h1v2h1v3h-2v-1h-1v2h1v2h-6v-1H9v1H3v-2h1v-2H3v1H1v-3h1v-2h1V9h1V4h1V2h2z"/>
  <path fill="white" d="M6 4h3v3H6zm5 0h3v3h-3zM6 12h8v3h-1v1H7v-1H6z"/>
  <path d="M8 5h1v2H8zm3 0h1v2h-1z"/>
  <path fill={yellow} d="M8 7h4v2H8zM5 17h4v1H5zm6 0h4v1h-4z"/>
  <path fill={pink} d="M5 9h10v2H8v3H6v-3H5z"/>
</>);

export const GitHubMark = pixelIcon(<>
  <path d="M7 1h6v1h2v1h2v2h1v2h1v6h-1v2h-1v2h-2v1h-2v1H7v-1H5v-1H3v-2H2v-2H1V7h1V5h1V3h2V2h2z"/>
  <path fill={mint} d="M5 5h2v1h6V5h2v3h1v3h-1v1h-2v1h-2v1h1v5H8v-3H6v-1H5v-1H4v-1h2v1h2v-1H7v-1H5v-1H4V8h1z"/>
</>);

// Four-color blocks from the LitoMore Live UI component gallery.
export const Blocks = pixelIcon(<>
  <path d="M1 1h8v8H1zM11 1h8v8h-8zM1 11h8v8H1zM11 11h8v8h-8z"/>
  <path fill={lavender} d="M3 3h4v4H3z"/>
  <path fill={pink} d="M13 3h4v4h-4z"/>
  <path fill={mint} d="M3 13h4v4H3z"/>
  <path fill={yellow} d="M13 13h4v4h-4z"/>
</>);

// Project badges on note sharing cards.
export const PenTool = pixelIcon(<>
  <path d="M1 1h5v1h4v1h3v1h2v5h2v2h2v4h-2v2h-2v2h-4v-2H9v-2H4v-2H3v-3H2V6H1z"/>
  <path fill={yellow} d="M5 4h3v1h3v1h2v3h-2v2H9v2H6v-2H5V8H4V5h1z"/>
  <path d="M3 3h2v2h2v1h2v3H6V7H5V5H3z"/>
  <path fill={lavender} d="M11 14h2v-2h2v1h2v1h-2v2h-2v1h-1v-2h-1z"/>
</>);

export const AudioLines = pixelIcon(<>
  <path d="M1 7h3V4h4V1h4v5h4v2h3v5h-3v2h-4v4H8v-3H4v-3H1z"/>
  <path fill={mint} d="M5 6h2v8H5zm4-3h2v14H9zm4 5h2v5h-2z"/>
</>);

export const Monitor = pixelIcon(<>
  <path d="M1 2h18v13h-7v2h3v2H5v-2h3v-2H1z"/>
  <path fill={lavender} d="M3 4h14v9H3z"/>
  <path fill="white" d="M5 6h5v2H7v2H5z"/>
</>);

export const ShieldCheck = pixelIcon(<>
  <path d="M8 1h4v1h3v1h3v10h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V3h3V2h3z"/>
  <path fill={mint} d="M8 3h4v1h2v1h2v7h-2v2h-2v2H8v-2H6v-2H4V5h2V4h2z"/>
  <path d="M6 9h2v2h1V9h2V7h2V6h1v3h-2v2h-2v2H8v-1H6z"/>
</>);

export const Code = pixelIcon(<>
  <path d="M1 2h18v16H1z"/>
  <path fill={lavender} d="M3 4h14v2H3z"/>
  <path fill="white" d="M3 8h14v8H3z"/>
  <path d="M6 9h2v2H6v2h2v2H6v-1H4v-4h2zm6 0h2v1h2v4h-2v1h-2v-2h2v-2h-2z"/>
</>);
