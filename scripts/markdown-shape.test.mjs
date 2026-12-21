import assert from 'node:assert/strict';
import test from 'node:test';
import { markdownShape } from './markdown-shape.mjs';

test('allows bold text and a link to trade places in a translated paragraph', () => {
  assert.deepEqual(
    markdownShape('I made **Auto-select strategy** the default in [Singlepath 0.0.6](/release).'),
    markdownShape('我在 [Singlepath 0.0.6](/release) 中把 **自动选择策略** 设为默认选项。'),
  );
});

test('allows reordering intact links and spans within their captions', () => {
  assert.deepEqual(
    markdownShape('[Use `a` or *this*](/a) then [`b`](/b) and ~~old~~.'),
    markdownShape('~~旧版~~和 [`b`](/b)，再[用 *这个* 或 `a`](/a)。'),
  );
});

for (const [change, source, translation] of [
  ['changed destination', '[a](/a)', '[甲](/b)'],
  ['changed emphasis', '**bold**', '*粗体*'],
  ['missing duplicate', '[a](/a) [a](/a)', '[甲](/a)'],
  ['extra inline code', '`a`', '`a` 和 `a`'],
  ['code outside a caption', '[use `a`](/a)', '[使用](/a) `a`'],
  ['swapped code between links', '[`a`](/a) [`b`](/b)', '[`b`](/a) [`a`](/b)'],
  ['changed nesting', '[**a**](/a)', '**[甲](/a)**'],
  ['swapped paragraphs', '[a](/a)\n\n**b**', '**乙**\n\n[甲](/a)'],
  ['moved hard break', '[a](/a)  \n**b**', '**乙**  \n[甲](/a)'],
  ['moved image', '[a](/a) ![b](/b)', '![乙](/b) [甲](/a)'],
  ['moved HTML', '<kbd>`a`</kbd>', '`a` <kbd></kbd>'],
  ['changed code block', '~~~sh\necho a\n~~~', '~~~sh\necho b\n~~~'],
]) {
  test('rejects ' + change, () => {
    assert.notDeepEqual(markdownShape(source), markdownShape(translation));
  });
}
