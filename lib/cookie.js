import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// 登录状态：优先环境变量（Vercel 部署时设置 NETEASE_COOKIE），本地开发读 server/.cookie
export function getCookie() {
  if (process.env.NETEASE_COOKIE) return process.env.NETEASE_COOKIE;
  const p = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server', '.cookie');
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}
