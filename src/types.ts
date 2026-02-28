/**
 * 类型定义
 */

export interface PlatformConfig {
  apiKey?: string;
  sessionId?: string;
  userId?: string;
  appId?: string;
  appSecret?: string;
  baseUrl?: string;
  [key: string]: any;
}

export interface Config {
  zhihu: PlatformConfig;
  xiaohongshu: PlatformConfig;
  wechat: PlatformConfig;
}

export interface ParsedMarkdown {
  title: string;
  content: string; // HTML for most platforms
  tags: string[];
  images: string[]; // local paths or URLs
}

export interface FormattedContent {
  title: string;
  content: string; // platform-specific format
  tags?: string[];
  images?: string[];
}

export interface PublishOptions {
  content: string;
  platforms: string[];
  config: Config;
  dryRun: boolean;
  title?: string;
}

export interface PublishResult {
  platform: string;
  status: 'published' | 'failed' | 'dry-run';
  url: string | null;
  error: {
    code: string;
    message: string;
    hint?: string;
  } | null;
}

export interface PublishError extends Error {
  code: string;
  hint?: string;
}
