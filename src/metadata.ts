import { content, pageTitle, paths } from './content';
import { basePath, localeOf, locales, localPath, notesFeedPath, translate, type Locale } from './locale';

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

type HeadTag = {
  tag: 'title' | 'meta' | 'link' | 'script';
  attributes?: Record<string, string>;
  text?: string;
};

export function pageHead(path: string): HeadTag[] {
  const locale = localeOf(path);
  const page = localPath(path, locale);
  const base = basePath(path);
  const { notes, voices } = content[locale];
  const title = pageTitle(page);
  const titleTag: HeadTag = { tag: 'title', text: title };
  if (!paths.includes(page)) return [titleTag, { tag: 'meta', attributes: { name: 'robots', content: 'noindex' } }];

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

  const openGraph = {
    'og:locale': locale === 'en' ? 'en_US' : 'zh_CN', 'og:type': note ? 'article' : 'website', 'og:site_name': brand,
    'og:title': title, 'og:description': description, 'og:url': url, 'og:image': image,
    'og:image:type': 'image/png', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': imageAlt,
  };
  const named = {
    description, 'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': description,
    'twitter:image': image, 'twitter:image:alt': imageAlt,
  };
  return [
    titleTag,
    ...Object.entries(named).map(([name, content]): HeadTag => ({ tag: 'meta', attributes: { name, content } })),
    { tag: 'link', attributes: { rel: 'canonical', href: url } },
    ...locales.map((language): HeadTag => ({
      tag: 'link', attributes: { rel: 'alternate', hrefLang: language, href: origin + localPath(base, language) },
    })),
    { tag: 'link', attributes: { rel: 'alternate', type: 'application/rss+xml', href: notesFeedPath(locale),
      title: pageTitle(localPath('/notes/', locale)) } },
    ...Object.entries(openGraph).map(([property, content]): HeadTag => ({ tag: 'meta', attributes: { property, content } })),
    { tag: 'script', attributes: { type: 'application/ld+json' },
      text: JSON.stringify({ '@context': 'https://schema.org', ...structuredData, url, image, description, inLanguage: locale })
        .replaceAll('<', '\\u003c') },
  ];
}

export function updatePageHead(path: string) {
  const head = document.createDocumentFragment();
  for (const { tag, attributes, text } of pageHead(path)) {
    const element = document.createElement(tag);
    element.setAttribute('data-page-head', '');
    for (const [name, value] of Object.entries(attributes ?? {})) element.setAttribute(name, value);
    if (text !== undefined) element.textContent = text;
    head.append(element);
  }
  document.documentElement.lang = localeOf(path);
  document.head.querySelectorAll('[data-page-head]').forEach(element => element.remove());
  document.head.append(head);
}

export function renderSitemap() {
  const urls = paths.map(path => '  <url><loc>' + origin + path + '</loc></url>');
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
}

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function renderFeed(locale: Locale) {
  const archive = localPath('/notes/', locale);
  const items = content[locale].notes.map(note => {
    const url = escapeXml(origin + note.url);
    return `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(note.date).toUTCString()}</pubDate>
      <description>${escapeXml(note.summary)}</description>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(pageTitle(archive))}</title>
    <link>${escapeXml(origin + archive)}</link>
    <description>${escapeXml(translate(locale, sections.notes.description))}</description>
    <language>${locale}</language>
    <atom:link href="${escapeXml(origin + notesFeedPath(locale))}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`;
}
