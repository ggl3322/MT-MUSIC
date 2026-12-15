# MT Music

By：hlll

自己从零打造的音乐播放器。毛玻璃界面，首页即播放页，点封面看歌词，
菜单极简。音源为网易云音乐，支持扫码登录同步歌单。

在线体验：https://mtzoey.xyz

## 下载

当前版本 v0.1.1，提供 Windows 和 Android 两个版本：

- **Windows 版（exe）**：到 [Actions](https://github.com/ggl3322/MT-MUSIC/actions/workflows/build-windows.yml)
  打开最新一次成功的 Build Windows App 运行，在页面底部 Artifacts 下载
  `MT-Music-Windows`，解压后运行里面的 exe 安装包。未做代码签名，
  首次运行 Windows 可能弹出 SmartScreen 提示，点「更多信息 → 仍要运行」即可。
- **Android 版（apk）**：到 [Actions](https://github.com/ggl3322/MT-MUSIC/actions/workflows/build-android.yml)
  打开最新一次成功的 Build Android App 运行，在页面底部 Artifacts 下载
  `MT-Music-Android`，解压后安装里面的 apk。调试签名版，可直接安装；
  系统提示未知来源时允许安装即可。

两个版本都由 GitHub Actions 自动构建，代码更新后会自动重新打包。

## 功能

- 首页即播放页：打开就是上次退出时的最后一首歌，点封面切换歌词页
- 毛玻璃界面：背景随当前歌曲封面模糊变色，无边缘高光
- 按住播放键右滑到与下一首重合：添加到我喜欢的音乐
- 按住播放键左滑到与上一首重合：切换循环播放 / 随机播放 / 心动模式
- 心动模式：网易云智能推荐续播（需登录）
- 扫码登录同步我喜欢的音乐与歌单，搜索、热搜、音质切换

## Run locally

```bash
node server/index.js
# open http://localhost:3210
```

## Deploy

Vercel-ready: static frontend in `public/`, serverless API routes in `api/`,
self-written NetEase interface layer in `lib/netease.js`.

## 说明

个人学习与自用项目，与网易云音乐官方无关。音源通过自研接口层访问，
请使用本人账号登录。
