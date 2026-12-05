import { renderToStaticMarkup } from 'react-dom/server';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';
import { normalize, notes, pageTitle, paths, voices, type Note } from './content';

const origin = 'https://litomore.live';
const brand = 'LitoMore Live';
const sections = {
  home: {
    description: 'Join LitoMore on Bilibili for open-source development streams. Browse stream notes and choose a voice to read your chat messages aloud.',
    imageAlt: 'LitoMore Live in purple pixel lettering beside the streamer in a mint camera window.',
  },
  notes: {
    description: 'Browse LitoMore’s stream notes by date to find open-source projects, code reviews, tools, and links discussed on Bilibili.',
    imageAlt: 'Stream notes in mint pixel lettering beside the streamer and a pixel notebook.',
  },
  voices: {
    description: `Listen to ${voices.length} Chinese voice samples, filter by region and dialect, and copy a command to choose how your Bilibili chat messages sound.`,
    imageAlt: 'Chat voices in pink pixel lettering beside the streamer and a pixel sound wave.',
  },
};

function noteDescription(note: Note) {
  const paragraph = fromMarkdown(note.body).children.find(node => node.type === 'paragraph');
  const text = paragraph && toString(paragraph, { includeHtml: false }).replace(/\s+/g, ' ').trim();
  return `${note.date} · ${text || note.title}`;
}

export function renderHead(path: string) {
  const page = normalize(path);
  const title = pageTitle(page);
  if (!paths.includes(page)) return renderToStaticMarkup(<>
    <title>{title}</title><meta name="robots" content="noindex"/>
  </>);

  const note = notes.find(item => item.url === page);
  const section = page === '/' ? 'home' : page === '/voices/' ? 'voices' : 'notes';
  const { imageAlt } = sections[section];
  const description = note ? noteDescription(note) : sections[section].description;
  const url = origin + page;
  const image = origin + '/social/' + section + '.png';
  const structuredData = note ? {
    '@type': 'BlogPosting', headline: note.title, dateCreated: note.date, mainEntityOfPage: url,
    author: { '@type': 'Person', name: 'LitoMore' },
  } : { '@type': page === '/' ? 'WebSite' : 'CollectionPage', name: title };

  return renderToStaticMarkup(<>
    <title>{title}</title>
    <meta name="description" content={description}/>
    <link rel="canonical" href={url}/>
    <meta property="og:type" content={note ? 'article' : 'website'}/>
    <meta property="og:site_name" content={brand}/>
    <meta property="og:title" content={title}/>
    <meta property="og:description" content={description}/>
    <meta property="og:url" content={url}/>
    <meta property="og:image" content={image}/>
    <meta property="og:image:type" content="image/png"/>
    <meta property="og:image:width" content="1200"/>
    <meta property="og:image:height" content="630"/>
    <meta property="og:image:alt" content={imageAlt}/>
    <meta name="twitter:card" content="summary_large_image"/>
    <meta name="twitter:title" content={title}/>
    <meta name="twitter:description" content={description}/>
    <meta name="twitter:image" content={image}/>
    <meta name="twitter:image:alt" content={imageAlt}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html:
      JSON.stringify({ '@context': 'https://schema.org', ...structuredData, url, image, description, inLanguage: 'en' })
        .replaceAll('<', '\\u003c'),
    }}/>
  </>);
}

export function renderSitemap() {
  const urls = paths.map(path => '  <url><loc>' + origin + path + '</loc></url>');
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
}
