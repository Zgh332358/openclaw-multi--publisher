/**
 * 发布逻辑：协调各平台适配器
 */

import { ZhihuAdapter } from './platforms/zhihu';
import { XiaohongshuAdapter } from './platforms/xiaohongshu';
import { XiaohongshuBrowserAdapter } from './platforms/xiaohongshu-browser';
import { WechatAdapter } from './platforms/wechat';
import { parseMarkdown, formatForPlatform } from './formatters';
import { PublishResult, PublishOptions } from './types';
import { logger } from './utils/logger';

export async function publish(options: PublishOptions): Promise<PublishResult[]> {
  const { content, platforms, config, dryRun, title } = options;

  // 解析 Markdown（提取 frontmatter 和内容）
  const parsed = parseMarkdown(content);
  const finalTitle = title || parsed.title || 'Untitled';

  const adapters = {
    zhihu: new ZhihuAdapter(config.zhihu),
    xiaohongshu: createXiaohongshuAdapter(config),
    wechat: new WechatAdapter(config.wechat)
  };

  const results: PublishResult[] = [];

  for (const platform of platforms) {
    const adapter = adapters[platform as keyof typeof adapters];
    if (!adapter) {
      logger.warn(`Unknown platform: ${platform}, skipping`);
      continue;
    }

    try {
      logger.info(`Publishing to ${platform}...`);

      // 格式化为平台特定内容
      const formatted = formatForPlatform(platform, {
        title: finalTitle,
        content: parsed.content,
        tags: parsed.tags,
        images: parsed.images
      });

      // dryRun 模式不真正发布
      if (dryRun) {
        results.push({
          platform,
          status: 'dry-run',
          url: null,
          error: null
        });
        logger.info(`[DRY RUN] Would publish to ${platform}`);
        continue;
      }

      // 调用平台 API
      const url = await adapter.publish(formatted);

      results.push({
        platform,
        status: 'published',
        url,
        error: null
      });

      logger.info(`✓ Published to ${platform}: ${url}`);

    } catch (error: any) {
      logger.error(`✗ Failed to publish to ${platform}:`, error.message);

      results.push({
        platform,
        status: 'failed',
        url: null,
        error: {
          code: error.code,
          message: error.message,
          hint: error.hint
        }
      });
    }
  }

  return results;
}

/**
 * 根据配置创建小红书适配器
 */
function createXiaohongshuAdapter(config: any) {
  // 如果显式指定使用浏览器方式，或者没有 sessionId，则使用浏览器适配器
  if (config.xiaohongshu.useBrowser || !config.xiaohongshu.sessionId) {
    return new XiaohongshuBrowserAdapter(config.xiaohongshu);
  }
  return new XiaohongshuAdapter(config.xiaohongshu);
}
