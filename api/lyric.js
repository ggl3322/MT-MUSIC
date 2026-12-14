import { songLyric } from '../lib/netease.js';
export default async (req, res) => {
  const id = new URL(req.url, 'http://x').searchParams.get('id');
  res.json({ lyric: await songLyric(id) });
};
