# 年轮宣传视频 · 本地写码 / Colab 渲染工作流

一套竖屏 9:16 的宣传视频：本地改代码和文案，推到 GitHub，在 Colab 上渲染出 MP4。
Remotion 渲染吃 CPU，本地机器跑全片会很慢，Colab 免费算力足够——代码和渲染解耦，
两边只通过 Git 仓库传递。

## 目录结构

```
remotion/
├── src/
│   ├── index.ts          入口：注册 Root
│   ├── Root.tsx          合成配置 + defaultProps
│   ├── Video.tsx         五段式时间轴：顺序由 timeline.ts 决定
│   ├── timeline.ts       ★ 各场景起止时间（秒），改节奏只动这里
│   ├── config.tsx        ★ 视频配置类型 + Context（文案/配色/品牌注入）
│   ├── content.ts        默认文案（变体未覆盖时的基底）
│   ├── theme.ts          配色 + 帧率 + sec() 秒转帧工具
│   ├── fonts.ts          字体加载（霞鹜文楷）
│   ├── anim.ts           动画工具函数（淡入、上浮、弹性）
│   ├── scenes/           五个场景组件（用 useConfig 读配置）
│   └── components/       年轮母题、纸张颗粒等复用视觉
├── variants/             ★ 每个 JSON 是一个视频变体
│   ├── default.json      基底配置（完整）
│   ├── moss.json         示例：青苔绿配色版
│   └── privacy.json      示例：隐私卖点文案版
├── render-batch.mjs      ★ 批量渲染脚本
├── colab_render.ipynb    ★ 上传到 Colab 的渲染 notebook
├── public/fonts/         字体文件（随仓库同步，Colab 不用管）
└── out/                  渲染产物（已 gitignore）
```

## 一、本地：写代码 + 预览

环境要求：Node >= 16（推荐 18+）。

```bash
cd remotion
npm install                 # 首次安装依赖
npm start                   # 打开 Remotion Studio，浏览器里实时预览、逐帧调试
npm run typecheck           # 类型检查
```

### 调节奏 / 换帧率

所有时间都以**秒**定义，改一处即可，帧数自动换算：

- 改某个场景的起止/时长 → `src/timeline.ts`
- 改帧率（默认 24fps）→ `src/theme.ts` 的 `fps`，`sec()` 会把所有动画时点自动换算
- 改默认文案 → `src/content.ts`
- 改默认配色 → `src/theme.ts` 的 `theme` 对象

确认效果后推到 GitHub：

```bash
cd ..
git add remotion/
git commit -m "update promo video"
git push origin main
```

> Colab 拉的是远程仓库，所以**必须先 push**，否则渲染的还是旧代码。

## 二、批量产出视频（核心）

一份代码可以产出任意多个视频变体——不同文案、不同配色、不同品牌名，不用复制代码。

### 原理

每个变体是一个 `variants/*.json`，**只需写要覆盖的字段**。`render-batch.mjs` 会把它和
`variants/default.json` 深合并，通过 Remotion 的 `--props` 注入，渲染成独立 MP4。

### 新增一个变体

复制 `variants/privacy.json` 改个名，只写差异：

```json
{
  "output": "growth-ring-christmas.mp4",
  "brand": { "slogan": "给这一年，留一本自己的书" },
  "palette": { "nightAmber": "#C0392B" },
  "content": {
    "hook": { "title": ["这一年，", "值得被好好记住。"] }
  }
}
```

字段说明：
- `output`：输出文件名（可选，默认用变体名 + `.mp4`）
- `brand`：`name` / `slogan` / `packageName`
- `palette`：配色 key 见 `src/theme.ts`，只写要改的（如 `nightAmber`、`paperAmber`）
- `content`：文案结构见 `src/content.ts`，只需写要覆盖的字段

### 执行批量渲染

```bash
cd remotion
node render-batch.mjs                      # 渲染 variants/ 下全部变体
node render-batch.mjs moss privacy         # 只渲染指定变体
node render-batch.mjs --concurrency=2      # 指定并发（Colab 上按 CPU 核数）
node render-batch.mjs --scale=0.5          # 降分辨率，快速出样片
node render-batch.mjs --frames=0-119       # 只渲某段（分段渲染）
```

产物在 `out/`，每个变体一个 MP4。

## 三、Colab：渲染 + 下载

1. 打开 [Google Colab](https://colab.research.google.com/)，`文件 → 上传 notebook`，
   选择 `remotion/colab_render.ipynb`。
2. 确认已连接运行时（右上角显示 RAM / 磁盘）。
3. 按 cell 顺序运行：
   - ① 检查 Node + 自动按 CPU 核数设并发
   - ② 从 GitHub 拉代码
   - ③ 挂载 Drive、装依赖并缓存（第二次起跳过安装）
   - ④ **快速预览**：前 4 秒、半分辨率
   - ⑤ 正式渲染单个变体，或 ⑤b 批量渲染（打包 zip 下载）
   - ⑥ 下载单个成片
4. 改了本地代码后重新 push，再在 Colab 里从 ② 重跑即可。

### 私有仓库

把 ② 里的 `REPO_URL` 换成带 Personal Access Token 的形式：

```
https://<用户名>:<PAT>@github.com/frank-2312/growth_ring.git
```

### 常见坑

- **字体变方块**：`public/fonts/` 下的 ttf 必须随仓库同步；改了忘 push 就会出现。
- **Chrome 下载失败**：首次渲染会下载 Chrome Headless Shell（约 150MB），需访问 Google 存储；
  受限网络下先手动跑 `npx remotion browser ensure`。
- **缓存依赖版本不对**：改了 `package.json` 后，把 notebook③里的 `USE_CACHE=False` 跑一次重建缓存。
- **渲染太慢 / 运行时快断**：批量渲染一次跑多个变体容易超时，建议分批或用 `--scale=0.75`。
- **所有 @remotion/* 版本必须一致**：升级时不要只升一个包。

## 四、本地直接渲染（可选）

```bash
cd remotion
npm run still    # 渲染单帧静图，快速验证布局
npm run render   # 渲染全片到 out/growth-ring-promo.mp4
npm run render:batch   # 等同 node render-batch.mjs
```
