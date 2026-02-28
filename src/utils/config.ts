/**
 * 配置文件加载
 */

import * as fs from 'fs';
import * as path from 'path';
import { Config } from '../types';

export function loadConfig(configPath: string): Config {
  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    const config = JSON.parse(content) as Config;

    // 简单验证
    if (!config.zhihu || !config.xiaohongshu || !config.wechat) {
      throw new Error('Missing platform config sections');
    }

    return config;

  } catch (error: any) {
    if (error.code === 'ENOENT') {
      throw new Error(
        `Config file not found: ${configPath}\n` +
        `Copy config.example.json to config.json and fill in your credentials.`
      );
    }
    throw error;
  }
}
