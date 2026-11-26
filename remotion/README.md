# 年轮宣传视频 · 本地写码 / Colab 渲染工作流

一套竖屏 9:16 的宣传视频：本地改代码和文案，推到 GitHub，在 Colab 上渲染出 MP4。
选择这个方案是因为 Remotion 渲染吃 CPU，本地机器跑 1080×1920 的全片会很慢，
而 Colab 白嫖的算力足够——代码和渲染解耦，两边只通过 Git 仓库传递。

## 目录结构

```
remotion/
├── src/
│   ├── index.ts          入口：注册 Root
│   ├── Root.tsx          合成配置（画幅 / 帧率 / 时长）
│   ├── Video.tsx         五段式时间轴，改场景顺序或时长在这里
│   ├── content.ts        ★ 所有文案集中在这里，改文字只动这个文件
│   ├── theme.ts          配色与画幅常量（取自 App 的 theme.dart）
│   ├── fonts.ts          字体加载（霞鹜文楷）
│   ├── anim.ts           动画工具函数（淡入、上浮、弹性）
│   ├── scenes/           五个场景组件
│   └── components/       年轮母题、纸张颗粒等复用视觉
├── public/fonts/         字体文件（随仓库同步，Colab 不用管）
├── colab_render.ipynb    ★ 上传到 Colab 的渲染 notebook
└── out/                  渲染产物（已 gitignore）
```

## 一、本地：写代码 + 预览

环境要求：Node >= 16（推荐 18+）。

```bash
cd remotion
npm install                 # 首次安装依赖
npm start                   # 打开 Remotion Studio，浏览器里实时预览、逐帧调试
```

改文案只需编辑 `src/content.ts`；改动画/布局进 `src/scenes/`。
确认效果后推到 GitHub：

```bash
cd ..
git add remotion/
git commit -m "update promo video"
git push origin main
```

> Colab 拉的是远程仓库，所以**必须先 push**，否则渲染的还是旧代码。

## 二、Colab：渲染 + 下载

1. 打开 [Google Colab](https://colab.research.google.com/)，`文件 → 上传 notebook`，
   选择 `remotion/colab_render.ipynb`。
2. 确认已连接运行时（右上角显示 RAM / 磁盘）。
3. 按 cell 顺序运行：
   - ① 检查 Node 版本（过低会自动装 Node 22）
   - ② 从 GitHub 拉代码（默认公开仓库，地址写在 cell 里）
   - ③ 安装依赖
   - ④ **快速预览**：只渲染前 4 秒、半分辨率，下载确认没问题
   - ⑤ 正式渲染：全片 1080×1920 / 45 秒
   - ⑥ 下载 MP4
4. 改了本地代码后，重新 push，再在 Colab 里从 ② 重跑即可。

### 私有仓库

如果仓库改成私有，把 ② 里的 `REPO_URL` 换成带 Personal Access Token 的形式：

```
https://<用户名>:<PAT>@github.com/frank-2312/growth_ring.git
```

### 常见坑

- **字体变方块**：`public/fonts/` 下的 ttf 必须随仓库同步；本地改了忘 push 就会出现。
- **Chrome 下载失败**：Remotion 首次渲染会下载 Chrome Headless Shell（约 150MB），
  需要能访问 Google 存储；受限网络下先手动跑 `npx remotion browser ensure`。
- **渲染太慢 / 运行时快断**：调低 `--concurrency`，或用 `--scale=0.75` 降分辨率。
- **所有 @remotion/* 版本必须一致**：升级时不要只升级某一个包，否则会直接报错。

## 三、本地直接渲染（可选）

本地机器够快也可以直接出片，不必走 Colab：

```bash
cd remotion
npm run still    # 渲染单帧静图，快速验证布局
npm run render   # 渲染全片到 out/growth-ring-promo.mp4
```
