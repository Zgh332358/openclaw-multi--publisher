/**
 * 日志工具
 */

const debug = require('debug');

const enabled = process.env.DEBUG?.includes('publisher') ?? false;
const log = debug('publisher');

export const logger = {
  info: (msg: string, ...args: any[]) => {
    if (enabled) log(msg, ...args);
    else console.log(`[INFO] ${msg}`);
  },
  warn: (msg: string, ...args: any[]) => {
    if (enabled) log(msg, ...args);
    else console.warn(`[WARN] ${msg}`);
  },
  error: (msg: string, ...args: any[]) => {
    if (enabled) log(msg, ...args);
    else console.error(`[ERROR] ${msg}`);
  }
};
