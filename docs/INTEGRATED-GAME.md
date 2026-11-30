# 此生何解：整合版入口

按用户要求同步本地最新版。保留原 React/Vite 项目和全部旧引擎、视图及测试，用同源 iframe 将已验证的独立游戏接入 React 入口，不重新实现数值规则。

- 当前源码：`game/`；离线入口 `game/standalone.html`。
- React 入口：`src/App.tsx`，显示 `public/life-unwritten.html`；旧入口保存在 `src/LegacyApp.tsx`。
- `predev`、`prebuild` 运行 `scripts/sync-integrated-game.cjs`，生成单文件并同步 public。
- 没有新增 npm 依赖。`npm test` 同时执行原 Vitest 和独立游戏测试。
- 参数、财务口径与新版剧情以 `game/README.md`、`game/finance-source/`、`game/app.js` 为准。原 docs 中的18—60岁、固定300万元、不含通胀等描述属于旧 React 版。
- 存档仍仅在浏览器本地。同源 iframe 使用站点的 localStorage。旧 React 版分享与整合版不混用，独立游戏原有兼容逻辑保留。
- 平行宇宙沿用原财务内核的无剧情基线，不是完整人生预测。

同步包括名称和标语、水墨背景、宋体控件、精简标题、符号最小化、按选项区分的2.4秒可跳过动画，以及默认开局、住房与关系状态、实际加分显示、成长路线判定修复。

原有质量验收和未完成项保留；历史 Chrome 检查不代表 Safari/真机全面验收通过。
