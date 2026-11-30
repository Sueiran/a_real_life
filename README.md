# 此生何解 · Life Unwritten

人生没有标准答案，选择会有回响。

关于财富、关系与自我成长的人生模拟游戏。当前入口已同步本地最新版，包含可配置开局、水墨背景、按选项区分的过场动画、住房与伴侣状态、实际加分预览、成长路线结局、存档和分享重播。

## 使用

直接打开 `game/standalone.html` 即可离线游玩，无需安装依赖。React/Vite 入口仍可这样运行：

```sh
npm ci
npm run dev
```

`npm run build` 自动从 `game/` 生成最新页面，再完成类型检查与 Vite 构建，输出仍为 `dist/`。

## 开发与验证

```sh
npm test             # 原 Vitest 与独立游戏测试
npm run test:game    # 独立游戏的28项回归测试
npm run build:game   # 生成单文件并同步 public 入口
```

规则及兼容性边界见 [game/README.md](game/README.md)，接入方式见 [docs/INTEGRATED-GAME.md](docs/INTEGRATED-GAME.md)。原 React/Vite 模块和历史测试保留，旧入口位于 `src/LegacyApp.tsx`。存档仅保存在各浏览器本地；旧 React 版与独立游戏的分享格式不同。

---

<details>
<summary>旧 React 版说明（保留历史记录）</summary>

# Wealth × Warmth · 钱与家的复利实验

从 18 岁走到 60 岁，在财富、关系温度与自我成长之间做出选择，体验十一种人生结局。项目是纯前端模拟游戏，不提供投资建议，也没有账户或云端存档。

## 本地运行

需要安装 Node.js 和 npm。在项目目录执行：

```bash
npm ci
npm run dev
```

打开终端显示的本地地址即可开始。结束开发服务器时，在终端按 `Ctrl+C`。

## 怎么玩

1. 点击「开启这一生」，从十八岁的升学、职业技能或直接就业开始。
2. 模拟会自动逐年播放；可暂停，或切换 1×、2×、4×速度。
3. 遇到教育、就业、城市、亲密关系、生育、照护、副业或中年转型等事件时，选择自己的答案。一次性、长期与限期影响会分别标出，到期后自动结束。
4. 顶栏可切换事件弹窗/侧栏、调整背景浓度，或打开「人生记录」查看抉择与现金流。
5. 到达 60 岁后查看结局、完整年度账本与 300 条同种子平行路径，再重播同一种子、复制分享链接或再来一生。

达到三百万只会记录「财富自由达成年龄」，不会提前结束人生；关系与成长会一直结算到 60 岁。

## 存档与分享

当前进度、上次开局年份、结局图鉴、布局与背景浓度保存在本机浏览器中，没有账户或云端备份。分享链接包含固定初始参数、随机种子、完整选择记录、结局与轨迹指纹；任何拿到链接的人都能看到这些内容。

分享链接打开后会从 18 岁自动重播原选择。接收方会实际重算并核对结局与指纹；无法复现的链接会被明确拒绝，而不是播放一段未经校验的人生。

这个仓库提供源代码，不代表网站已经部署上线。要让别人在线访问，需要另行部署；本项目目前没有配置公开网站。

## 开发命令

```bash
npm run dev       # 启动本地开发服务器
npm run build     # TypeScript 类型检查并构建生产文件
npm run test      # 运行新旧引擎的自动化测试
npm run verify    # 核对旧 Wealth Life 固定种子模拟
npm run verify:mc # 核对旧 Wealth Life 蒙特卡洛模拟
npm run verify:ww # 核对 Wealth × Warmth 完整重放、指纹与 300 条平行路径
```

## 代码结构

- `src/simulation/wealthWarmth*.ts`：Wealth × Warmth 的纯 TypeScript 引擎、结局、分享指纹。
- `src/events/wealthWarmth/`：声明式人生事件数据。
- `src/store/wealthWarmth*`、`src/playback/wealthWarmth*`：播放、存档、分享与平行宇宙编排。
- `src/views/wealthWarmth/`：开局、模拟、事件、结局、图鉴、账本与平行宇宙界面。
- 旧 `Wealth Life` 引擎、分享、存档、界面与测试仍保留在仓库中，用于历史回归，但不是当前 `App.tsx` 的入口。

产品、模拟规则和结构说明见 [`docs/PRODUCT.md`](docs/PRODUCT.md)、[`docs/SIMULATION.md`](docs/SIMULATION.md) 和 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。当前迁移状态见 [`docs/ROADMAP.md`](docs/ROADMAP.md)。

## 当前状态

Wealth × Warmth 的完整玩法、暖色视觉、分享重播、本地存档、结局图鉴与平行宇宙已接入 React 入口。自动化测试、构建、固定种子验证与桌面/375px 浏览器结构走查已通过；Safari 和真实移动设备仍未完成验收。


</details>
