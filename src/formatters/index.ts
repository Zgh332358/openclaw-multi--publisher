/**
 * 格式转换：Markdown → 平台特定格式
 */

import { marked } from 'marked';
import { ParsedMarkdown, FormattedContent } from '../types';

/**
 * 解析 Markdown，提取 frontmatter 和图片
 */
export function parseMarkdown(content: string): ParsedMarkdown {
  const lines = content.split('\n');

  // 提取 frontmatter (--- 包裹)
  let inFrontmatter = false;
  const frontmatter: Record<string, string> = {};
  let contentStart = 0;

  if (lines[0] === '---') {
    inFrontmatter = true;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i] === '---') {
        contentStart = i + 1;
        break;
      }
      const [key, ...valParts] = lines[i].split(':');
      if (key && valParts.length) {
        frontmatter[key.trim()] = valParts.join(':').trim().replace(/^"|"$/g, '');
      }
    }
  }

  // 提取图片路径
  const imageRegex = /!\[.*?\]\((.*?)\)/g;
  const images: string[] = [];
  let match;
  while ((match = imageRegex.exec(content)) !== null) {
    images.push(match[1]);
  }

  // 提取 tags（逗号分隔或数组）
  const tagsString = frontmatter.tags || '';
  const tags = tagsString.split(',').map(s => s.trim()).filter(Boolean);

  // 剩余内容转为 HTML
  const remainingContent = lines.slice(contentStart).join('\n');
  const htmlContent = marked.parse(remainingContent) as string;

  return {
    title: frontmatter.title || 'Untitled',
    content: htmlContent,
    tags,
    images
  };
}

/**
 * 根据不同平台格式化内容
 */
export function formatForPlatform(
  platform: string,
  data: {
    title: string;
    content: string; // HTML
    tags?: string[];
    images?: string[];
  }
): FormattedContent {
  switch (platform) {
    case 'zhihu':
      return formatForZhihu(data);
    case 'xiaohongshu':
      return formatForXiaohongshu(data);
    case 'wechat':
      return formatForWechat(data);
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

/**
 * 知乎专栏：支持 Markdown HTML 标签，标题 + 内容
 */
function formatForZhihu(data: {
  title: string;
  content: string;
  tags?: string[];
  images?: string[];
}): FormattedContent {
  // 知乎支持大部分 HTML 标签
  // 需要处理图片：确保使用 https
  let content = data.content;

  // 相对路径图片处理（这里简化，实际可能需要上传到图床）
  if (data.images && data.images.length > 0) {
    // 提示用户手动上传
    console.warn('[Zhihu] Local images detected. Please upload manually and update URLs.');
  }

  return {
    title: data.title,
    content,
    tags: data.tags
  };
}

/**
 * 小红书笔记：更轻量的 HTML，emoji 友好，字数限制 1000
 */
function formatForXiaohongshu(data: {
  title: string;
  content: string;
  tags?: string[];
  images?: string[];
}): FormattedContent {
  // 小红书笔记通常用简短文字 + 多图
  // 移除复杂 HTML 标签，保留基本格式
  const plainText = htmlToPlainText(data.content);

  // 截断到 1000 字
  const maxLen = 1000;
  let finalContent = plainText;
  if (plainText.length > maxLen) {
    finalContent = plainText.substring(0, maxLen - 3) + '...';
    console.warn(`[Xiaohongshu] Content truncated to ${maxLen} characters`);
  }

  return {
    title: data.title,
    content: finalContent,
    tags: data.tags
  };
}

/**
 * 微信公众号：支持更丰富 HTML，但需通过 API
 */
function formatForWechat(data: {
  title: string;
  content: string;
  tags?: string[];
  images?: string[];
}): FormattedContent {
  // 微信编辑器支持大部分 HTML/CSS
  // 需要上传图片到微信服务器获取 media_id
  let content = data.content;

  return {
    title: data.title,
    content,
    tags: data.tags
  };
}

/**
 * 简单 HTML 转纯文本（用于小红书）
 */
function htmlToPlainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '') // 移除标签
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .trim();
}
