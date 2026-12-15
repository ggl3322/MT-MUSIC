// MT Music 后端：静态页面 + 自研网易云接口层转发
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ne from '../lib/netease.js';
import QRCode from 'qrcode';

const dir = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(dir, '..', 'public');
const cookiePath = path.join(dir, '.cookie');
const cookie = (req) => req?.headers?.['x-netease-cookie'] || (fs.existsSync(cookiePath) ? fs.readFileSync(cookiePath, 'utf8') : '');

let hotCache = { at: 0, data: null };
async function hotWithCovers() {
  if (hotCache.data && Date.now() - hotCache.at < 10 * 60 * 1000) return hotCache.data;
  const words = await ne.hotSearch();
  const data = [];
  for (const word of words) {
    const songs = await ne.searchSongs(word, 1).catch(() => []);
    data.push({ word, artist: songs[0]?.artists ?? '', cover: songs[0]?.cover ?? '', song: songs[0] ?? null });
  }
  hotCache = { at: Date.now(), data };
  return data;
}

function sendJson(res, obj, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/api/search') {
      return sendJson(res, { songs: await ne.searchSongs(url.searchParams.get('q') ?? '', 30, +(url.searchParams.get('offset') ?? 0)) });
    }
    if (url.pathname === '/api/hot') return sendJson(res, { hot: await hotWithCovers() });
    if (url.pathname === '/api/song/url') {
      const id = url.searchParams.get('id');
      const data = await ne.eapiRequest('/api/song/enhance/player/url/v1',
        { ids: JSON.stringify([Number(id)]), level: url.searchParams.get('level') ?? 'standard', encodeType: 'aac' }, cookie(req));
      const item = data?.data?.[0] ?? {};
      return sendJson(res, { url: item.url ?? null, br: item.br ?? 0, freeTrial: !!item.freeTrialInfo });
    }
    if (url.pathname === '/api/login/key') {
      const key = await ne.qrLoginKey();
      const qr = await QRCode.toDataURL(`https://music.163.com/login?codekey=${key}`, { width: 320, margin: 2 });
      return sendJson(res, { key, qr });
    }
    if (url.pathname === '/api/login/check') {
      return sendJson(res, await ne.qrLoginCheck(url.searchParams.get('key')));
    }
    if (url.pathname === '/api/add') {
      return sendJson(res, await ne.addToPlaylist(url.searchParams.get('pid'), +(url.searchParams.get('id')), cookie(req)));
    }
    if (url.pathname === '/api/intelligence') {
      const cookie = getCookie(req);
      if (!cookie) return sendJson(res, { code: 0, message: '未登录', songs: [] });
      return sendJson(res, { code: 200, songs: await ne.intelligenceList(url.searchParams.get('id'), url.searchParams.get('pid'), cookie) });
    }
    if (url.pathname === '/api/lyric') return sendJson(res, { lyric: await ne.songLyric(url.searchParams.get('id')) });
    if (url.pathname === '/api/login/refresh') {
      const cookie = req.headers['x-netease-cookie'] || savedCookie();
      return sendJson(res, cookie ? await refreshLogin(cookie) : { code: 0, cookie: '' });
    }
    if (url.pathname === '/api/playlists') {
      const profile = await ne.accountInfo(cookie(req));
      if (!profile) return sendJson(res, { loggedIn: false, liked: null, playlists: [] });
      const all = await ne.userPlaylists(profile.userId, cookie(req));
      const liked = all.find(p => p.specialType === 5) ?? null;
      return sendJson(res, { loggedIn: true, nickname: profile.nickname, liked,
        playlists: all.filter(p => p !== liked) });
    }
    if (url.pathname === '/api/playlist') {
      return sendJson(res, { tracks: await ne.playlistTracks(url.searchParams.get('id'), cookie(req)) });
    }
    // 静态文件
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const filePath = path.join(publicDir, file);
    if (!filePath.startsWith(publicDir) || !fs.existsSync(filePath)) { res.writeHead(404); return res.end('not found'); }
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp' };
    res.writeHead(200, { 'Content-Type': types[path.extname(filePath)] ?? 'application/octet-stream' });
    return res.end(fs.readFileSync(filePath));
  } catch (e) {
    return sendJson(res, { error: e.message }, 500);
  }
});

const port = process.env.PORT ?? 3210;
server.listen(port, () => console.log(`MT Music server http://localhost:${port}`));
