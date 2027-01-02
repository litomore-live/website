import { createContext, useContext } from 'react';

export const languages = {
  en: { name: 'English', prefix: '' },
  'zh-CN': { name: '简体中文', prefix: '/zh' },
} as const;
export type Locale = keyof typeof languages;
export const locales = Object.keys(languages) as Locale[];
export const LocaleContext = createContext<Locale>('en');

export function localeOf(path: string): Locale {
  return locales.find(locale => {
    const { prefix } = languages[locale];
    return prefix && (path === prefix || path.startsWith(prefix + '/'));
  }) ?? 'en';
}
export const basePath = (path: string) => path.slice(languages[localeOf(path)].prefix.length).replace(/\/+$/, '') + '/';
export const localPath = (path: string, locale: Locale) => languages[locale].prefix + basePath(path);
export const notesFeedPath = (locale: Locale) => localPath('/notes/', locale) + 'feed.xml';

const chinese = {
  'LitoMore Live — Open Source Development on Bilibili': 'LitoMore Live · B 站开源开发直播与技术笔记',
  'Open Source Development Notes': '开源开发直播笔记',
  'Bilibili Chat Voice Samples & TTS': 'B 站弹幕语音试听与切换',
  'Browse by project': '按项目浏览', 'Project website': '项目网站', 'Source code': '源代码',
  'Related notes': '相关阅读', 'Previous note': '上一篇', 'Next note': '下一篇',
  'Link to this section': '链接到本节',
  'Stream notes for {project}': '{project} 开发笔记',
  'Choose language': '选择语言', 'Home': '首页', 'Notes': '笔记', 'Voices': '弹幕语音', 'Stream notes': '直播笔记', 'Chat voices': '弹幕语音',
  'LitoMore Live home': 'LitoMore Live 首页', 'Main navigation': '主导航', 'QQ group': 'QQ 群', 'Pixel art': '美术素材库',
  'Styled with': '界面采用',
  'Skip to content': '跳到正文', 'Back to home': '返回首页', 'Page not found': '找不到页面',
  'This page could not be loaded.': '无法加载页面。', 'Reload page': '重新加载',
  'Open source on Bilibili': '哔哩哔哩开源开发直播', 'Come hang out while I work on open source.': '来直播间，一起聊聊我正在做的开源项目。',
  'Catch up on stream notes or pick a voice for your chat messages.': '翻翻直播笔记，或者挑一个喜欢的声音来朗读你的弹幕。',
  'Watch on Bilibili': '去哔哩哔哩看直播', 'Read the notes': '阅读直播笔记', 'View all': '查看全部',
  'Browse all stream notes': '浏览全部直播笔记', 'Browse all chat voices': '浏览全部弹幕语音',
  'Projects, tools, and links from recent streams.': '最近几场直播里提到的项目、工具和链接。',
  'Latest': '最新', 'All stream notes': '全部直播笔记', 'Read on GitHub': '在 GitHub 上阅读原文',
  'Subscribe via RSS': 'RSS 订阅', 'All notes': '全部笔记', 'Browse by date': '按日期浏览',
  'Choose month': '选择月份', 'Previous month with notes': '上个有笔记的月份', 'Next month with notes': '下个有笔记的月份',
  'Note pages': '笔记翻页', 'Page {page}': '第 {page} 页', 'Previous page': '上一页', 'Next page': '下一页',
  'Written by LitoMore': '作者：LitoMore',
  'Source': '来源', 'Region': '地区', 'Dialect': '方言', 'Quality': '音质', 'All': '全部',
  'Mandarin': '普通话', 'Northeastern Mandarin (Liaoning)': '东北官话（辽宁）', 'Shaanxi dialect': '陕西话',
  'Sichuan dialect': '四川话', 'Cantonese': '粤语', 'Taiwanese Mandarin': '台湾华语',
  'Standard': '标准', 'Enhanced': '增强', 'Premium': '优质', 'Neural': '神经网络',
  'Mainland China': '中国大陆', 'Hong Kong': '香港', 'Taiwan': '台湾',
  'Play a sample, then copy its': '选好声音后，复制对应的', 'command into Bilibili chat. That voice will read your messages aloud.': '命令，发到直播间。之后你的弹幕就会用这个声音朗读。',
  'Want to try a Fish Audio voice?': '想试试 Fish Audio 的声音？',
  'These voices are still experimental. For now, contact the streamer directly to choose one.': '这项功能还在实验阶段，暂未开放自助选择。请直接联系主播。',
  'Filter voices': '筛选语音', 'Search voices': '搜索语音',
  'Edge TTS offers neural voices. macOS voices come in Standard, Enhanced, and Premium quality.': 'Edge TTS 提供神经网络语音。macOS 语音分为标准、增强和优质三种音质。',
  'Clear filters': '清除筛选', 'No matching voices. Try another name or clear the filters.': '没有匹配的声音。试试其他名称，或清除筛选条件。',
  'Copy this chat command': '复制这条弹幕命令', 'Copy command': '复制命令', 'Copied': '已复制',
  'Copy command for {voice}': '复制切换到「{voice}」的命令', 'Stop': '停止', 'Play': '播放', 'Sample greeting': '查看试听文本',
  'Open video file': '打开视频文件',
  'Playback failed.': '播放失败。', 'Open audio file': '打开音频文件', 'Play sample': '试听',
  'Stop preview': '停止试听', 'Previous voice': '上一个声音', 'Next voice': '下一个声音',
  'Join LitoMore on Bilibili for open-source development streams. Browse stream notes and choose a voice to read your chat messages aloud.': '来哔哩哔哩看 LitoMore 做开源，浏览直播笔记，挑选朗读弹幕的声音。',
  'Browse LitoMore’s stream notes by date to find open-source projects, code reviews, tools, and links discussed on Bilibili.': '按日期查看 LitoMore 的哔哩哔哩直播笔记，找到直播中讨论的开源项目、代码审查、工具和链接。',
  'LitoMore Live in purple pixel lettering beside the streamer in a mint camera window.': '左侧是像素字「LitoMore Live」，右侧的薄荷绿窗口里是戴着耳机的主播形象。',
  'Stream notes in mint pixel lettering beside the streamer and a pixel notebook.': '左侧是像素字「Stream notes」，右侧是主播形象和笔记本图标。',
  'Chat voices in pink pixel lettering beside the streamer and a pixel sound wave.': '左侧是像素字「Chat voices」，右侧是主播形象和声波图标。',
};
export type Message = keyof typeof chinese;
export const translate = (locale: Locale, text: Message) => locale === 'en' ? text : chinese[text];

export function useLocale() {
  const locale = useContext(LocaleContext);
  return {
    locale, zh: locale === 'zh-CN',
    t: (text: Message) => translate(locale, text),
    href: (path: string) => localPath(path, locale),
  };
}
