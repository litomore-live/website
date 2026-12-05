import { renderToStaticMarkup } from 'react-dom/server';
import { content, pageTitle, paths } from './content';
import { basePath, localeOf, locales, localPath, translate } from './locale';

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
    imageAlt: 'Chat voices in pink pixel lettering beside the streamer and a pixel sound wave.',
  },
} as const;

export function renderHead(path: string) {
  const locale = localeOf(path);
  const page = localPath(path, locale);
  const base = basePath(path);
  const { notes, voices } = content[locale];
  const title = pageTitle(page);
  if (!paths.includes(page)) return renderToStaticMarkup(<>
    <title>{title}</title><meta name="robots" content="noindex"/>
  </>);

  const note = notes.find(item => item.url === page);
  const section = base === '/' ? 'home' : base === '/voices/' ? 'voices' : 'notes';
  const imageAlt = translate(locale, sections[section].imageAlt);
  const voiceDescription = locale === 'en'
    ? `Listen to ${voices.length} Chinese voice samples, filter by region and dialect, and copy a command to choose how your Bilibili chat messages sound.`
    : `试听 ${voices.length} 个中文声音，按地区和方言筛选，复制命令选择朗读哔哩哔哩弹幕的声音。`;
  const description = note?.summary ?? (section === 'voices' ? voiceDescription : translate(locale, sections[section].description));
  const url = origin + page;
  const image = origin + '/social/' + section + '.png';
  const structuredData = note ? {
    '@type': 'BlogPosting', headline: note.title, dateCreated: note.date, mainEntityOfPage: url,
    author: { '@type': 'Person', name: 'LitoMore' },
  } : { '@type': base === '/' ? 'WebSite' : 'CollectionPage', name: title };

  return renderToStaticMarkup(<>
    <title>{title}</title>
    <meta name="description" content={description}/>
    <link rel="canonical" href={url}/>
    {locales.map(language => <link key={language} rel="alternate" hrefLang={language} href={origin + localPath(base, language)}/>)}
    <meta property="og:locale" content={locale === 'en' ? 'en_US' : 'zh_CN'}/>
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
      JSON.stringify({ '@context': 'https://schema.org', ...structuredData, url, image, description, inLanguage: locale })
        .replaceAll('<', '\\u003c'),
    }}/>
  </>);
}

export function renderSitemap() {
  const urls = paths.map(path => '  <url><loc>' + origin + path + '</loc></url>');
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
}
