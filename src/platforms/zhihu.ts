/**
 * 知乎专栏发布适配器
 */

import axios, { AxiosInstance } from 'axios';
import { BaseAdapter } from './base';
import { FormattedContent } from '../types';

export class ZhihuAdapter extends BaseAdapter {
  private client: AxiosInstance;

  constructor(config: any) {
    super(config);
    this.validateConfig(['apiKey', 'columnId']);

    this.client = axios.create({
      baseURL: config.baseUrl || 'https://api.zhihu.com',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async publish(content: FormattedContent): Promise<string> {
    try {
      // 知乎专栏文章 API（示例，实际需参考官方文档）
      const response = await this.client.post('/api/v4/columns/soft/items', {
        title: content.title,
        content: content.content,
        column: this.config.columnId,
        // 可添加标签
        topics: content.tags?.map(t => ({ name: t }))
      });

      if (response.data?.id) {
        // 返回文章 URL
        return `https://zhuanlan.zhihu.com/p/${response.data.id}`;
      }

      throw new Error('No article ID returned from Zhihu API');

    } catch (error: any) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 401) {
          const err: any = new Error('Zhihu authentication failed');
          err.code = 'ZHIHU_AUTH_FAILED';
          err.hint = 'Check your API key and column permissions.';
          throw err;
        }
        if (status === 429) {
          const err: any = new Error('Zhihu rate limit exceeded');
          err.code = 'ZHIHU_RATE_LIMIT';
          err.hint = 'Daily limit or posting frequency limit reached.';
          throw err;
        }
      }
      throw error;
    }
  }
}
