import { qrLoginCheck } from '../../lib/netease.js';
export default async (req, res) => {
  const key = new URL(req.url, 'http://x').searchParams.get('key');
  const result = await qrLoginCheck(key);
  res.json(result);
};
