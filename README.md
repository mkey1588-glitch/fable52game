# Fable 5.2 + FableList Local Arcade (`fable52game`)

本地离线复刻并升级的 **Claude Fable 5.2 / FableList Showcase** 合集展示站：收录 **372 款可交互 Web 作品**（`games/`）、**160 条视频演示索引**，以及 **30 款深度迭代重构的 V2 / V3 离线强化版**（`iterations/`，含一期 10 款 V3 与二期 20 款 V2 零报错实测版本）。

---

## 项目亮点 / Highlights

- **完整案例库**：覆盖 Action / Shooter / Racing / Puzzle / Strategy / Explore / World3D / Tools / Animation 九大分类（`372` 款在线源码镜像 + `160` 条 X 视频演示元数据）。
- **30 款 V2/V3 迭代版一键直达**：在原版基础之上完成离线化剔除外链、`visibilitychange` 后台暂停与音频挂起、自适应画质 / DPR 降采样、`中文 / EN` 双语切换及玩法系统扩展，均通过独立 `node test/verify.mjs` 与 Headless Chrome Metal WebGL/WebGPU E2E 实测。
- **双模式运行（本地全量服务器 ↔ Vercel Build Output v3 混合 CDN）**：
  - **本地运行**：`node server.mjs` 直接挂载 `games/`、`iterations/` 与 `playtest_screenshots/`，零外链运行。
  - **Vercel 部署**：通过 [vercel.json](vercel.json) 与 [scripts/vercel_build.mjs](scripts/vercel_build.mjs) 生成 `.vercel/output`（Build Output API v3）：
    - Edge Static CDN（`.vercel/output/static/`）：托管门户前端（`public/`）、全部 30 款 V2/V3 迭代版（`iterations/`）以及 `games/` 中大于 `3.5 MB` 的重型资源（默认启用）。
    - Serverless Function（`.vercel/output/functions/index.func`，Node.js 22，零外部运行时依赖）：处理目录 API（`/api/catalog`、`/api/game/:slug`、`/api/source/:slug`）与根路径归一化代理，按 `data/repo-files-index.json` 自动从 GitHub Raw 回源其余归档资源并附带 `Cache-Control` 边缘缓存。

---

## 快速启动 / Quick Start

### 1. 本地运行

```bash
npm install
npm start
# 打开 http://127.0.0.1:3452
```

### 2. 部署到 Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/import?s=https://github.com/mkey1588-glitch/fable52game)

或在本地预构建验证：

```bash
npm run build
# 输出位于 .vercel/output/
```

---

## 评测与审计报告 / Audit Reports

- 跨站对比与 Top 20 精选：[reviews/FABLELIST_COMPARISON_AND_TOP20.md](reviews/FABLELIST_COMPARISON_AND_TOP20.md)
- 一期 10 款 V3 终审报告：[reviews/V3_FINAL_AUDIT.md](reviews/V3_FINAL_AUDIT.md)
- 二期 20 款 V2 终审报告：[reviews/ROUND2_20_V2_AUDIT.md](reviews/ROUND2_20_V2_AUDIT.md)
