import QRCode from 'qrcode';
import { qrLoginKey } from '../../lib/netease.js';
export default async (req, res) => {
  const key = await qrLoginKey();
  if (!key) return res.json({ error: '二维码生成失败' });
  const qr = await QRCode.toDataURL(`https://music.163.com/login?codekey=${key}`, { width: 320, margin: 2 });
  res.json({ key, qr });
};
