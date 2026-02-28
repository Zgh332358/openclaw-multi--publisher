/**
 * 小红书笔记发布适配器
 */

import axios, { AxiosInstance } from 'axios';
import { BaseAdapter } from './base';
import { FormattedContent } from '../types';

export class XiaohongshuAdapter extends BaseAdapter {
  private client: AxiosInstance;
  private sessionId: string;

  constructor(config: any) {
    super(config);
    this.validateConfig(['sessionId', 'userId']);

    this.sessionId = config.sessionId;
    this.client = axios.create({
      baseURL: 'https://www.xiaohongshu.com',
      headers: {
        'Cookie': `session=${config.sessionId}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async publish(content: FormattedContent): Promise<string> {
    try {
      // 小红书笔记 API（模拟）
      // 实际需通过 Web 端抓包获取真实 API 端点
      const payload = {
        title: content.title,
        content: content.content,
        // 小红书通常有图片要求，这里简化
        images: content.images || [],
        atUsers: [],
        topicId: null,
        postType: 'normal'
      };

      const response = await this.client.post('/api/sns/note/v1/post', payload);

      if (response.data?.data?.noteId) {
        const noteId = response.data.data.noteId;
        return `https://www.xiaohongshu.com/explore/${noteId}`;
      }

      throw new Error('No note ID returned from Xiaohongshu');

    } catch (error: any) {
      if (error.response) {
        const { status, data } = error.response;

        if (status === 401 || status === 403) {
          const err: any = new Error('Xiaohongshu session expired');
          err.code = 'XIAOHONGSHU_AUTH_FAILED';
          err.hint = 'Refresh your session cookie from browser.';
          throw err;
        }

        if (status === 429) {
          const err: any = new Error('Xiaohongshu rate limit');
          err.code = 'XIAOHONGSHU_RATE_LIMIT';
          err.hint = 'Xiaohongshu limits 5 notes/day. Wait or reduce frequency.';
          throw err;
        }
      }

      if (error.message?.includes('ENOTFOUND')) {
        const err: any = new Error('Cannot connect to Xiaohongshu');
        err.code = 'NETWORK_ERROR';
        err.hint = 'Check network or Xiaohongshu API availability.';
        throw err;
      }

      throw error;
    }
  }
}
