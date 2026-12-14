import { searchSongs } from '../lib/netease.js';
export default async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams.get('q') ?? '';
  res.json({ songs: await searchSongs(q, 30) });
};
