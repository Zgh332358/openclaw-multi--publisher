/**
 * 平台适配器接口
 */

import { FormattedContent, PublishError } from '../types';

export interface PlatformAdapter {
  publish(content: FormattedContent): Promise<string>;
}

export abstract class BaseAdapter implements PlatformAdapter {
  protected config: any;

  constructor(config: any) {
    this.config = config;
  }

  abstract publish(content: FormattedContent): Promise<string>;

  protected validateConfig(requiredFields: string[]): void {
    for (const field of requiredFields) {
      if (!this.config[field]) {
        throw new Error(`Missing required config: ${field}`);
      }
    }
  }

  protected handleApiError(response: any, platform: string): never {
    const code = response?.code || 'UNKNOWN_ERROR';
    const message = response?.message || 'Unknown API error';
    let hint = '';

    switch (code) {
      case 'AUTH_FAILED':
        hint = `Check your ${platform} API credentials and permissions`;
        break;
      case 'RATE_LIMIT':
        hint = `You've hit ${platform}'s rate limit. Wait and retry later.`;
        break;
      case 'CONTENT_TOO_LONG':
        hint = `Your content is too long for ${platform}. Shorten it.`;
        break;
      default:
        hint = `Check ${platform} API documentation for details`;
    }

    const error: any = new Error(message);
    error.code = code;
    error.hint = hint;
    throw error;
  }
}
