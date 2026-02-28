/**
 * Browser Automation Base Adapter
 * 使用 agent-browser CLI 或 CDP 实现
 */

import { BaseAdapter } from './base';
import { FormattedContent } from '../types';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export abstract class BrowserBaseAdapter extends BaseAdapter {
  protected sessionId?: string;
  protected headless: boolean;

  constructor(config: any, options: { headless?: boolean } = {}) {
    super(config);
    this.sessionId = config.sessionId;
    this.headless = options.headless ?? true;
  }

  /**
   * 执行 agent-browser 命令
   */
  protected async runBrowserCommand(args: string[]): Promise<string> {
    const cmd = `agent-browser ${args.join(' ')}`;
    try {
      const { stdout } = await execAsync(cmd, { timeout: 120000 });
      return stdout;
    } catch (error: any) {
      throw new Error(`Browser command failed: ${error.message}`);
    }
  }

  /**
   * 检查浏览器是否已安装
   */
  async checkInstallation(): Promise<boolean> {
    try {
      await this.runBrowserCommand(['--version']);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 启动浏览器并登录（子类实现具体逻辑）
   */
  abstract login(): Promise<void>;
}
