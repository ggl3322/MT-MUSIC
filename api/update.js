// 更新检查走自己的站点：服务端访问 GitHub API 再返回精简结果，国内手机不必直连 api.github.com
// exe/apk 版本线已分开：?platform=android 只看 android-v* 标签，?platform=windows 只看 windows-v*
// 兼容旧版统一标签 v*（含对应平台安装包时也算）
const REPO = 'ggl3322/MT-MUSIC';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');
  const platform = (req.query?.platform || '').toLowerCase();
  const prefix = platform === 'android' ? 'android-v' : platform === 'windows' ? 'windows-v' : '';
  const ext = platform === 'android' ? '.apk' : platform === 'windows' ? '.exe' : '';
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
      headers: { 'User-Agent': 'MT-Music-Update-Check', 'Accept': 'application/vnd.github+json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) throw new Error('github ' + r.status);
    const list = await r.json();
    const pick = (list || []).find(rel => {
      const tag = rel.tag_name || '';
      const hasAsset = !ext || (rel.assets || []).some(a => a.name.endsWith(ext));
      if (!hasAsset) return false;
      return prefix ? (tag.startsWith(prefix) || /^v\d/.test(tag)) : true;
    });
    if (!pick) return res.status(200).json({ tag: '', assets: [] });
    return res.status(200).json({
      tag: (pick.tag_name || '').replace(/^(android-|windows-)?v/, ''),
      assets: (pick.assets || []).map(a => ({
        name: a.name, size: a.size, digest: a.digest || '', url: a.browser_download_url,
      })),
    });
  } catch {
    return res.status(200).json({ tag: '', assets: [], error: 'update_check_failed' });
  }
}
