// 更新检查走自己的站点：服务端访问 GitHub API 再返回精简结果，国内手机不必直连 api.github.com
const REPO = 'ggl3322/MT-MUSIC';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { 'User-Agent': 'MT-Music-Update-Check', 'Accept': 'application/vnd.github+json' },
    });
    if (!r.ok) throw new Error('github ' + r.status);
    const d = await r.json();
    return res.status(200).json({
      tag: d.tag_name || '',
      assets: (d.assets || []).map(a => ({
        name: a.name, size: a.size, digest: a.digest || '', url: a.browser_download_url,
      })),
    });
  } catch {
    return res.status(200).json({ tag: '', assets: [], error: 'update_check_failed' });
  }
}
