/**
 * 小红书发布 - Browser Automation 版本
 * 使用 agent-browser 模拟真实用户操作
 */

import { BrowserBaseAdapter } from './browser-base';
import { FormattedContent } from '../types';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';

export class XiaohongshuBrowserAdapter extends BrowserBaseAdapter {
  private isLoggedIn: boolean = false;

  constructor(config: any) {
    super(config, { headless: false }); // 小红书最好显示浏览器，方便处理验证码
  }

  async ensureLoggedIn(): Promise<void> {
    if (this.isLoggedIn) return;

    console.log('[Xiaohongshu] Checking login status...');

    // 打开首页检查是否已登录
    await this.runBrowserCommand(['open', 'https://www.xiaohongshu.com']);
    await this.runBrowserCommand(['wait', '--url', '/xiaohongshu.com']);

    // 检查是否有登录按钮（未登录状态）
    try {
      const snapshot = await this.runBrowserCommand(['snapshot', '-i', '--json']);
      const elements = JSON.parse(snapshot);

      const loginBtn = elements.find((el: any) =>
        el.role === 'link' && (el.name?.includes('登录') || el.name?.toLowerCase().includes('login'))
      );

      if (loginBtn) {
        console.log('[Xiaohongshu] Not logged in. Starting login flow...');
        await this.login();
      } else {
        console.log('[Xiaohongshu] Already logged in.');
        this.isLoggedIn = true;
      }
    } catch (error) {
      console.warn('[Xiaohongshu] Could not determine login status, assuming need login');
      await this.login();
    }
  }

  async login(): Promise<void> {
    console.log('[Xiaohongshu] Starting browser login...');

    // 确保在首页
    await this.runBrowserCommand(['open', 'https://www.xiaohongshu.com']);
    await this.runBrowserCommand(['wait', '--url', '/xiaohongshu.com']);

    // 查找并点击登录按钮
    try {
      await this.runBrowserCommand(['find', 'role', 'link', '--name', '登录', 'click']);
    } catch {
      console.log('[Xiaohongshu] Login button not found, please login manually if needed.');
    }

    // 等待用户完成登录（包括可能的验证码）
    console.log('[Xiaohongshu] If login page appears, please complete login (including any CAPTCHA).');
    console.log('[Xiaohongshu] After successful login, press Enter to continue...');

    // 等待用户确认
    await new Promise(resolve => {
      process.stdin.once('data', resolve);
    });

    // 标记已登录
    this.isLoggedIn = true;
  }

  async publish(content: FormattedContent): Promise<string> {
    // 确保已登录
    await this.ensureLoggedIn();

    // 1. 导航到创作者中心/发布页面
    await this.runBrowserCommand(['open', 'https://www.xiaohongshu.com/creator/post']);
    await this.runBrowserCommand(['wait', '--url', '/creator/post']);

    // 2. 获取页面元素
    const snapshot = await this.runBrowserCommand(['snapshot', '-i', '--json']);
    const elements = JSON.parse(snapshot);

    // 3. 查找标题输入框
    const titleInput = elements.find((el: any) =>
      el.role === 'textbox' && (el.name?.includes('标题') || el.name?.toLowerCase().includes('title'))
    );
    if (titleInput) {
      await this.runBrowserCommand(['fill', `@${titleInput.ref}`, content.title]);
    } else {
      logger.warn('[Xiaohongshu] Title input not found, trying semantic find...');
      await this.runBrowserCommand(['find', 'role', 'textbox', '--name', '标题', 'fill', content.title]);
    }

    // 4. 填写正文
    const contentInput = elements.find((el: any) =>
      el.role === 'textbox' && (el.name?.includes('内容') || el.name?.toLowerCase().includes('content') || el.name?.includes('写笔记'))
    );
    if (contentInput) {
      await this.runBrowserCommand(['fill', `@${contentInput.ref}`, content.content]);
    } else {
      logger.warn('[Xiaohongshu] Content textarea not found, using generic...');
      await this.runBrowserCommand(['find', 'role', 'textbox', '--name', '写笔记', 'fill', content.content]);
    }

    // 5. 处理图片（如果有）
    if (content.images && content.images.length > 0) {
      for (const imagePath of content.images) {
        const absolutePath = path.resolve(imagePath);
        if (fs.existsSync(absolutePath)) {
          logger.info(`[Xiaohongshu] Uploading image: ${absolutePath}`);

          // 查找图片上传按钮（可能是“上传图片”或具体的位置）
          const uploadBtn = elements.find((el: any) =>
            (el.role === 'button' && (el.name?.includes('上传') || el.name?.includes('图片')))
          );

          if (uploadBtn) {
            await this.runBrowserCommand(['click', `@${uploadBtn.ref}`]);
            // 等待文件选择对话框
            await this.runBrowserCommand(['wait', '500']);
            await this.runBrowserCommand(['upload', `@${uploadBtn.ref}`, absolutePath]);
          } else {
            // 尝试查找 file input
            const fileInput = elements.find((el: any) =>
              el.role === 'textbox' && el.type === 'file'
            );
            if (fileInput) {
              await this.runBrowserCommand(['upload', `@${fileInput.ref}`, absolutePath]);
            } else {
              logger.warn(`[Xiaohongshu] Cannot find upload control for ${absolutePath}`);
            }
          }
        } else {
          logger.warn(`[Xiaohongshu] Image not found: ${absolutePath}`);
        }
      }
    }

    // 6. 点击发布按钮
    const publishBtn = elements.find((el: any) =>
      el.role === 'button' && (el.name === '发布' || el.name === '发布笔记')
    );
    if (publishBtn) {
      await this.runBrowserCommand(['click', `@${publishBtn.ref}`]);
    } else {
      await this.runBrowserCommand(['find', 'role', 'button', '--name', '发布', 'click']);
    }

    // 7. 等待发布完成（成功提示或跳转）
    await this.runBrowserCommand(['wait', '--text', '发布成功', '--timeout', '30000']);

    // 8. 获取发布的笔记 URL
    const currentUrl = await this.runBrowserCommand(['get', 'url']);
    return currentUrl.trim();
  }
}
