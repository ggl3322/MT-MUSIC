import { hotSearch, searchSongs } from '../lib/netease.js';
export default async (req, res) => {
  const words = await hotSearch();
  const hot = [];
  for (const word of words) {
    const songs = await searchSongs(word, 1).catch(() => []);
    hot.push({ word, artist: songs[0]?.artists ?? '', cover: songs[0]?.cover ?? '', song: songs[0] ?? null });
  }
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
  res.json({ hot });
};
