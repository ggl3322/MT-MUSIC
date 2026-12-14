import { refreshLogin } from '../../lib/netease.js';
import { getCookie } from '../../lib/cookie.js';

export default async function handler(req, res) {
  const cookie = getCookie(req);
  if (!cookie) return res.status(200).json({ code: 0, cookie: '' });
  try {
    res.status(200).json(await refreshLogin(cookie));
  } catch {
    res.status(200).json({ code: 0, cookie: '' });
  }
}
