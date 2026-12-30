import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';

export const parser = unified().use(remarkParse).use(remarkGfm);
const movable = new Set(['inlineCode', 'link', 'linkReference', 'strong', 'emphasis', 'delete']);

function shape(node, inParagraph = false) {
  const { type, depth, url, identifier, lang, meta, checked, align, ordered, start, value, children } = node;
  const result = { type, depth, url, identifier, lang, meta, checked, align, ordered, start };
  if (['code', 'inlineCode', 'html'].includes(type)) result.value = value;
  if (!children) return result;

  // Sort complete sibling spans so their contents stay attached to the same link or formatting.
  const paragraph = inParagraph || type === 'paragraph';
  result.children = [];
  const spans = [];
  function flush() {
    spans.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
    for (const span of spans) result.children.push(span.shape);
    spans.length = 0;
  }
  for (const child of children) {
    if (child.type === 'text') continue;
    const childShape = shape(child, paragraph);
    if (paragraph && movable.has(child.type)) {
      spans.push({ key: JSON.stringify(childShape), shape: childShape });
    } else {
      flush();
      result.children.push(childShape);
    }
  }
  flush();
  return result;
}

export function markdownShape(markdown) {
  return shape(parser.parse(markdown));
}

// Keep lists, tables, fenced code and other compound Markdown intact.
export function markdownBlocks(body) {
  return parser.parse(body).children.map(({ position, type }) => ({
    type, text: body.slice(position.start.offset, position.end.offset),
    start: position.start.offset, end: position.end.offset,
  }));
}
