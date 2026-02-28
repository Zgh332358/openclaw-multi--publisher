/**
 * 微信公众号草稿发布适配器
 */

import axios, { AxiosInstance } from 'axios';
import * as crypto from 'crypto';
import { BaseAdapter } from './base';
import { FormattedContent } from '../types';

export class WechatAdapter extends BaseAdapter {
  private client: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(config: any) {
    super(config);
    this.validateConfig(['appId', 'appSecret']);

    this.client = axios.create({
      baseURL: 'https://api.weixin.qq.com'
    });
  }

  async publish(content: FormattedContent): Promise<string> {
    // 1. 获取 access_token
    const token = await this.getAccessToken();

    // 2. 上传图片（如果有）
    let mediaIds: string[] = [];
    if (content.images && content.images.length > 0) {
      mediaIds = await this.uploadImages(token, content.images);
    }

    // 3. 创建草稿
    const draftId = await this.createDraft(token, {
      title: content.title,
      content: content.content,
      mediaIds,
      author: '',
      digest: content.title.substring(0, 54) // 摘要 54 字以内
    });

    // 4. 这里可以扩展：直接发布（需要审核权限）
    // 暂时只返回草稿链接和管理后台 URL

    return `https://mp.weixin.qq.com/cgi-bin/home?t=home/index&lang=zh_CN&token=${token}#manage/draft?draft_id=${draftId}`;
  }

  private async getAccessToken(): Promise<string> {
    const now = Date.now();

    if (this.accessToken && now < this.tokenExpiry && this.accessToken !== null) {
      return this.accessToken;
    }

    try {
      const { appId, appSecret } = this.config;
      const url = `/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${appSecret}`;

      const response = await this.client.get(url);
      if (response.data?.access_token) {
        this.accessToken = response.data.access_token;
        // expires_in 通常 7200 秒，提前 5 分钟过期
        this.tokenExpiry = now + (response.data.expires_in - 300) * 1000;
        return this.accessToken!;
      }

      throw new Error('Failed to get WeChat access token');

    } catch (error: any) {
      if (error.response?.data?.errcode === 40001) {
        const err: any = new Error('WeChat appId/appSecret invalid');
        err.code = 'WECHAT_AUTH_FAILED';
        err.hint = 'Check your WeChat AppID and AppSecret.';
        throw err;
      }
      throw error;
    }
  }

  private async uploadImages(token: string, images: string[]): Promise<string[]> {
    const mediaIds: string[] = [];

    for (const imagePath of images) {
      try {
        // 模拟图片上传（实际需要 base64 或 URL）
        // TODO: 实现真实的图片上传逻辑
        console.warn(`[WeChat] Image upload not fully implemented: ${imagePath}`);
        mediaIds.push('dummy_media_id');
      } catch (error: any) {
        console.warn(`[WeChat] Failed to upload image ${imagePath}:`, error?.message || error);
      }
    }

    return mediaIds;
  }

  private async createDraft(
    token: string,
    data: {
      title: string;
      content: string;
      mediaIds: string[];
      author: string;
      digest: string;
    }
  ): Promise<string> {
    try {
      const url = `/cgi-bin/draft/add?access_token=${token}`;

      const payload = {
        title: data.title,
        content: data.content,
        // 微信图文必须包含至少一个 media_id
        thumb_media_id: data.mediaIds[0] || '',
        author: data.author,
        digest: data.digest,
        content_source_url: ''
      };

      const response = await this.client.post(url, payload);

      if (response.data?.media_id) {
        return response.data.media_id;
      }

      if (response.data?.errcode) {
        const { errcode, errmsg } = response.data;
        if (errcode === 45009) {
          const err: any = new Error('WeChat content too long');
          err.code = 'WECHAT_CONTENT_TOO_LONG';
          err.hint = 'WeChat draft title <= 64 chars, content <= 60000 chars.';
          throw err;
        }
        throw new Error(`WeChat API error ${errcode}: ${errmsg}`);
      }

      throw new Error('No draft ID returned from WeChat');

    } catch (error: any) {
      if (error.code?.startsWith('WECHAT_')) throw error;

      const err: any = new Error('WeChat publish failed');
      err.code = 'WECHAT_UNKNOWN_ERROR';
      err.hint = 'Check WeChat API documentation and content format.';
      throw err;
    }
  }
}
