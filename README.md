# 🎮 Ganda — 终端宝可梦养成游戏

在终端里养一只属于你的像素精灵。喂食、训练、进化、战斗，全部在命令行完成。

```
╔══════════════════════════════════════════════╗
║     ██████╗  █████╗ ███╗   ██╗██████╗  █████╗    ║
║    ██╔════╝ ██╔══██╗████╗  ██║██╔══██╗██╔══██╗   ║
║    ██║  ███╗███████║██╔██╗ ██║██║  ██║███████║   ║
║    ╚██████╔╝██║  ██║██║ ╚████║██████╔╝██║  ██║   ║
║     ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ╚═╝  ╚═╝   ║
╚══════════════════════════════════════════════╝
```

## 特性

- **盲文点阵渲染** — 用 Unicode 盲文字符绘制精灵，终端也能有像素画面
- **宠物养成** — 饱食度、心情、清洁度、精力四维属性实时衰减，离线也会变化
- **回合制战斗** — 5 种属性克制、先手判定、防御/逃跑，附带简易敌方 AI
- **进化系统** — 三段进化链，升级自动学技能
- **探险 & 商店** — 随机遇敌拾物，8 种道具可购买
- **存档持久化** — 自动保存到 `~/.ganda/`

## 技术栈

| 层 | 技术 |
|---|---|
| 运行时 | Node.js ≥ 18 |
| UI | React + [Ink](https://github.com/vadimdemedes/ink) |
| 状态管理 | Zustand + Immer + Persist |
| 渲染 | 自研盲文 Canvas (Unicode Braille) |
| 构建 | tsup / tsx |
| 包管理 | pnpm Workspace |

## 项目结构

```
ganda/
├── packages/
│   ├── core/       # 纯游戏逻辑（类型、公式、战斗引擎、存档）
│   ├── renderer/   # 盲文渲染引擎 + 精灵加载 + 粒子系统
│   ├── tui/        # 终端 UI（组件、场景、Store、Hooks）
│   └── cli/        # CLI 入口
├── data/           # 物种 / 技能 / 道具 JSON 数据
├── scripts/        # 精灵编译脚本
└── assets/         # PNG 精灵图 & 编译产物
```

## 快速开始

```bash
# 安装依赖
pnpm install

# 开发模式运行（热重载）
pnpm dev

# 构建所有包
pnpm build

# 构建后运行
pnpm play
```

## 开发命令

```bash
# ─── 全局 ───
pnpm install              # 安装所有依赖
pnpm build                # 构建全部包
pnpm dev                  # 开发模式启动游戏
pnpm play                 # 构建后启动游戏

# ─── 单包操作 ───
pnpm --filter @ganda/core build       # 仅构建 core
pnpm --filter @ganda/renderer build   # 仅构建 renderer
pnpm --filter @ganda/tui build        # 仅构建 tui
pnpm --filter @ganda/cli build        # 仅构建 cli
pnpm --filter @ganda/cli dev          # 开发模式运行游戏

# ─── 精灵编译 ───
pnpm compile-sprites      # PNG → Braille JSON（无 PNG 时生成占位精灵）
```

## 游戏操作

| 按键 | 功能 |
|---|---|
| `↑` / `↓` | 菜单导航 |
| `Enter` | 确认 |
| `Esc` | 返回上级 |
| `1`-`4` | 战斗中快选技能 |
| `q` | 退出游戏 |

## License

MIT
