#!/usr/bin/env node

/**
 * OpenClaw Multi-Platform Publisher Skill
 * 入口点：统一发布到知乎、小红书、微信公众号
 */

import { Command } from 'commander';
import * as path from 'path';
import { publish } from './publisher';
import { loadConfig } from './utils/config';
import { logger } from './utils/logger';

const program = new Command();

program
  .name('openclaw-multi-publisher')
  .description('Publish content to multiple Chinese platforms')
  .version('0.1.0');

program
  .command('publish')
  .description('Publish a markdown file to selected platforms')
  .requiredOption('-i, --input <file>', 'Path to markdown file')
  .option('-p, --platforms <list>', 'Comma-separated platforms (zhihu,xiaohongshu,wechat) or "all"', 'all')
  .option('--dryRun', 'Preview without actually posting', false)
  .option('-t, --title <title>', 'Override title from frontmatter')
  .action(async (options) => {
    try {
      logger.info('Starting publish...');

      // 加载配置
      const configPath = path.resolve(process.cwd(), 'config.json');
      const config = loadConfig(configPath);

      // 解析平台列表
      const platforms = options.platforms === 'all'
        ? ['zhihu', 'xiaohongshu', 'wechat']
        : options.platforms.split(',').map((s: string) => s.trim()).filter(Boolean);

      // 读取 Markdown
      const inputPath = path.resolve(process.cwd(), options.input);
      const content = await readFile(inputPath);

      // 执行发布
      const results = await publish({
        content,
        platforms,
        title: options.title,
        dryRun: options.dryRun,
        config
      });

      // 输出结果
      console.log(JSON.stringify(results, null, 2));

      // 检查是否有失败
      const failures = results.filter(r => r.status === 'failed');
      if (failures.length > 0) {
        process.exit(1);
      }

    } catch (error: any) {
      logger.error(error.message);
      process.exit(1);
    }
  });

program.parse();

// 辅助函数
async function readFile(filePath: string): Promise<string> {
  const fs = await import('fs/promises');
  return fs.readFile(filePath, 'utf-8');
}
