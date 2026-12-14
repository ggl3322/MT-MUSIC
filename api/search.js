import { searchSongs } from '../lib/netease.js';
export default async (req, res) => {
  const u = new URL(req.url, 'http://x').searchParams;
  res.json({ songs: await searchSongs(u.get('q') ?? '', 30, +(u.get('offset') ?? 0)) });
};
