# 🎮 Ganda — 终端宝可梦养成游戏 完整设计方案

## 一、项目概述

**项目名称：** Ganda（取自"甘达"，像素精灵之意）  
**定位：** 终端宠物养成 × 回合制战斗游戏，支持单机 / 联机 PvP / AI Bot 对战  
**架构模式：** pnpm Monorepo — `tui`（终端客户端）+ `server`（联机服务端）+ `core`（共享逻辑）  
**核心卖点：** 盲文点阵高精度渲染 + GameBoy 复古美学 + 程序员专属彩蛋 + OpenClaw 开放对战协议

### 核心理念

| 维度 | 说明 |
|:---|:---|
| 🎮 单机养成 | 终端内宠物喂养、训练、进化，离线属性衰减 |
| ⚔️ 联机对战 | WebSocket 实时 PvP 匹配，排位天梯 |
| 🤖 OpenClaw | 开放 HTTP/WebSocket 对战 API，允许 AI Agent / CLI Bot 接入对战 |
| 📦 Monorepo | `packages/*` 独立发包，`core` 零 UI 依赖，Server / TUI 各取所需 |

## 二、技术架构

### 2.1 技术栈明细

| 层级 | 技术 | 版本 | 说明 |
|:---|:---|:---|:---|
| 运行时 | bun | 1.3.11 | ESM 原生支持 |
| UI 框架 | React + Ink | 6.8.x | Flexbox 终端布局，`useInput` 处理键盘 |
| 渲染引擎 | Drawille + 自定义盲文层 | 2.0.x | `Canvas(w,h)` → `set(x,y)` → `frame()` 输出盲文字符串 |
| 状态管理 | Zustand | 5.0.x | `create<State>()()` 配合 `persist` + `immer` 中间件 |
| 服务端框架 | Hono | 4.x | 轻量高性能 HTTP 框架，兼容 Bun 原生运行 |
| 实时通信 | ws (WebSocket) | 8.x | 对战房间实时双向通信 |
| 数据库 | SQLite (drizzle-orm) | - | 嵌入式数据库，零运维；drizzle 提供类型安全 ORM |
| 校验层 | Zod | 3.x | 运行时类型校验 — API 入参 / WebSocket 消息 / 配置文件 |
| 图像处理 | Jimp | 1.6.x | 离线脚本将 PNG 精灵图转为坐标 JSON |
| 打包 | tsup / tsx | - | TypeScript 编译 + 开发热重载 |
| 测试 | Vitest + ink-testing-library | - | 组件快照 + 逻辑单元测试 + API 集成测试 |
| 包管理 | pnpm | 9.x | Monorepo workspace，`--filter` 精细构建 |

### 2.2 系统架构图

```plainText
                    ┌─────────────────────────────────────────┐
                    │           OpenClaw Bot / AI Agent        │
                    │         (HTTP REST / WebSocket)          │
                    └──────────────┬──────────────────────────┘
                                   │
    ┌──────────────────────────────▼──────────────────────────────┐
    │                    packages/server (Hono + ws)              │
    │  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
    │  │ REST API     │  │ WS Gateway   │  │  MatchMaker       │  │
    │  │ /api/v1/*    │  │ 对战房间管理   │  │  排位/匹配/天梯   │  │
    │  └──────┬──────┘  └──────┬───────┘  └─────────┬─────────┘  │
    │         │                │                     │            │
    │         └────────────────┼─────────────────────┘            │
    │                          │                                  │
    │                ┌─────────▼──────────┐                       │
    │                │  ServerBattleEngine │  ← 权威战斗裁判       │
    │                │  (from @ganda/core) │                       │
    │                └─────────┬──────────┘                       │
    │                          │                                  │
    │                ┌─────────▼──────────┐                       │
    │                │  SQLite + Drizzle  │  → 玩家/排名/对战记录  │
    │                └───────────────────-┘                       │
    └─────────────────────────────────────────────────────────────┘
                                   ▲
                                   │ WebSocket / HTTP
    ┌──────────────────────────────┼──────────────────────────────┐
    │              packages/tui  (React + Ink 渲染树)             │
    │  ┌──────────┐  ┌──────────────────┐  ┌────────────────────┐│
    │  │ <Header> │  │   <MainStage>    │  │     <Footer>       ││
    │  │ 状态栏    │  │  盲文点阵画布     │  │ 菜单 + 日志        ││
    │  └──────────┘  └───────┬──────────┘  └────────────────────┘│
    │                        │                                    │
    │               ┌────────▼────────┐                           │
    │               │ BrailleRenderer │◄── 精灵 JSON 资源         │
    │               │ (Drawille封装)   │                           │
    │               └────────┬────────┘                           │
    │                        │                                    │
    │         ┌──────────────▼──────────────┐                     │
    │         │   Zustand Game Store        │                     │
    │         │  pet / battle / inventory   │                     │
    │         └──────────────┬──────────────┘                     │
    │                        │                                    │
    │              ┌─────────▼─────────┐                          │
    │              │  useGameTick()    │ ← setInterval 心跳       │
    │              │  属性衰减/动画帧   │                          │
    │              └─────────┬─────────┘                          │
    │                        │                                    │
    │              ┌─────────▼─────────┐                          │
    │              │     Persist       │ → ~/.ganda/save.json     │
    │              │  FS / JSON 存档   │                           │
    │              └───────────────────┘                          │
    └─────────────────────────────────────────────────────────────┘
                                   ▲
                                   │ 共享纯逻辑
    ┌──────────────────────────────┼──────────────────────────────┐
    │                    packages/core                            │
    │  ┌──────────────┐  ┌────────────────┐  ┌────────────────┐  │
    │  │ BattleEngine │  │ PetStateMachine│  │ Formulas       │  │
    │  │ (纯函数)      │  │ (进化/衰减)     │  │ (伤害/经验)    │  │
    │  └──────────────┘  └────────────────┘  └────────────────┘  │
    │  ┌──────────────┐  ┌────────────────┐  ┌────────────────┐  │
    │  │ types.ts     │  │ protocol.ts    │  │ validators.ts  │  │
    │  │ (共享类型)    │  │ (通信协议定义)   │  │ (Zod schemas) │  │
    │  └──────────────┘  └────────────────┘  └────────────────┘  │
    └─────────────────────────────────────────────────────────────┘
```

### 2.3 工程目录结构

```plainText
ganda/
├── project.md                       # 最初设计方案文档
├── package.json                     # 根 workspace 配置
├── tsconfig.base.json               # 共享 TypeScript 基础配置
├── pnpm-workspace.yaml              # pnpm Monorepo 声明
├── docker-compose.yml               # 一键启动 server + db (可选)
├── turbo.json                       # Turborepo 构建编排 (可选)
│
├── packages/
│   ├── core/                        # 🎯 核心游戏逻辑（纯函数，零 UI/网络依赖）
│   │   ├── src/
│   │   │   ├── types.ts             # 全局类型定义（PetState, BattleState, ElementType...）
│   │   │   ├── protocol.ts          # 客户端⇆服务端通信协议类型
│   │   │   ├── schemas.ts           # Zod 校验 schemas（API 入参 / WS 消息 / 存档格式）
│   │   │   ├── constants.ts         # 数值常量（衰减速率、经验曲线等）
│   │   │   ├── formulas.ts          # 伤害/经验/衰减公式
│   │   │   ├── pet/
│   │   │   │   ├── pet.ts           # 宠物状态机
│   │   │   │   ├── evolution.ts     # 进化逻辑
│   │   │   │   └── species.ts       # 物种定义与基础属性
│   │   │   ├── battle/
│   │   │   │   ├── battle-engine.ts # 回合制战斗引擎（Server 权威 / TUI 预测共用）
│   │   │   │   ├── moves.ts         # 技能库
│   │   │   │   └── ai.ts           # 敌方简易 AI（PvE 用）
│   │   │   ├── inventory/
│   │   │   │   ├── items.ts        # 道具定义
│   │   │   │   └── effects.ts      # 道具效果
│   │   │   └── save/
│   │   │       └── persistence.ts  # 存档读写（本地 JSON）
│   │   ├── package.json             # @ganda/core
│   │   └── tsconfig.json
│   │
│   ├── server/                      # 🌐 联机服务端（Hono + WebSocket）
│   │   ├── src/
│   │   │   ├── index.ts            # 服务入口（Hono app + WS upgrade）
│   │   │   ├── config.ts           # 环境变量 / 配置加载（Zod 校验）
│   │   │   ├── api/
│   │   │   │   ├── router.ts       # Hono 路由聚合
│   │   │   │   ├── auth.ts         # Token 认证中间件（API Key / JWT）
│   │   │   │   ├── players.ts      # 玩家注册 / 档案 / 排名 API
│   │   │   │   ├── battles.ts      # 对战相关 REST 端点
│   │   │   │   └── openclaw.ts     # OpenClaw Bot 专用 API 端点
│   │   │   ├── ws/
│   │   │   │   ├── gateway.ts      # WebSocket 连接管理器
│   │   │   │   ├── room.ts         # 对战房间生命周期
│   │   │   │   ├── handlers.ts     # WS 消息路由与处理
│   │   │   │   └── spectator.ts    # 观战频道
│   │   │   ├── matchmaker/
│   │   │   │   ├── queue.ts        # 匹配队列（ELO / 等级段）
│   │   │   │   ├── ranked.ts       # 排位赛逻辑
│   │   │   │   └── casual.ts       # 休闲匹配
│   │   │   ├── db/
│   │   │   │   ├── schema.ts       # Drizzle ORM schema（players, battles, rankings）
│   │   │   │   ├── migrate.ts      # 数据库迁移脚本
│   │   │   │   └── client.ts       # SQLite 连接实例
│   │   │   └── services/
│   │   │       ├── battle-arbiter.ts  # 服务端权威战斗裁判（包装 core BattleEngine）
│   │   │       ├── ranking.ts      # ELO 积分计算
│   │   │       ├── replay.ts       # 对战回放记录
│   │   │       └── rate-limiter.ts # API 限流器
│   │   ├── package.json             # @ganda/server
│   │   └── tsconfig.json
│   │
│   ├── renderer/                    # 🎨 盲文渲染引擎
│   │   ├── src/
│   │   │   ├── braille-canvas.ts   # Drawille 封装 + 颜色映射
│   │   │   ├── sprite-loader.ts    # JSON 精灵加载器
│   │   │   ├── animator.ts         # 帧动画控制器
│   │   │   └── particles.ts       # 粒子特效系统
│   │   ├── package.json             # @ganda/renderer
│   │   └── tsconfig.json
│   │
│   ├── tui/                         # 🖥️ 终端客户端（React + Ink 组件库）
│   │   ├── src/
│   │   │   ├── app.tsx             # 根组件 + 场景路由
│   │   │   ├── hooks/
│   │   │   │   ├── useGameTick.ts  # 核心游戏心跳
│   │   │   │   ├── useKeymap.ts    # 键盘映射
│   │   │   │   ├── useScreen.ts    # 终端尺寸检测
│   │   │   │   ├── useOnline.ts    # 联机状态管理
│   │   │   │   └── useServerSync.ts # 与 Server 的 WebSocket 同步
│   │   │   ├── scenes/
│   │   │   │   ├── HomeScene.tsx    # 主界面（宠物展示）
│   │   │   │   ├── BattleScene.tsx  # 战斗界面（PvE + PvP 共用）
│   │   │   │   ├── ShopScene.tsx    # 商店界面
│   │   │   │   ├── MenuScene.tsx    # 主菜单
│   │   │   │   ├── LobbyScene.tsx   # 联机大厅（匹配 / 排位 / 房间列表）
│   │   │   │   └── ReplayScene.tsx  # 对战回放观看
│   │   │   ├── components/
│   │   │   │   ├── StatusBar.tsx    # 顶部状态栏
│   │   │   │   ├── ProgressBar.tsx  # Unicode 进度条
│   │   │   │   ├── SpriteView.tsx   # 盲文精灵渲染器
│   │   │   │   ├── ActionMenu.tsx   # 底部交互菜单
│   │   │   │   ├── DialogBox.tsx    # 打字机效果对话框
│   │   │   │   ├── ParticleLayer.tsx# 粒子动画层
│   │   │   │   ├── GameFrame.tsx    # 游戏主边框
│   │   │   │   ├── OnlineBadge.tsx  # 联机状态指示器
│   │   │   │   └── Leaderboard.tsx  # 排行榜展示
│   │   │   ├── store/
│   │   │   │   ├── game-store.ts   # Zustand 主 Store
│   │   │   │   ├── battle-store.ts # 战斗专用临时 Store
│   │   │   │   ├── online-store.ts # 联机状态 Store（连接/房间/匹配）
│   │   │   │   └── ui-store.ts     # UI 状态（当前场景、菜单焦点）
│   │   │   └── network/
│   │   │       ├── ws-client.ts    # WebSocket 客户端封装
│   │   │       ├── api-client.ts   # HTTP API 客户端
│   │   │       └── reconnect.ts    # 断线重连逻辑
│   │   ├── package.json             # @ganda/tui
│   │   └── tsconfig.json
│   │
│   └── cli/                         # ⌨️ CLI 入口
│       ├── src/
│       │   ├── index.ts            # bin 入口
│       │   └── commands/
│       │       ├── play.ts         # 主游戏命令（单机模式）
│       │       ├── online.ts       # 联机模式入口
│       │       ├── server.ts       # 启动内嵌服务器
│       │       ├── bot.ts          # 启动 OpenClaw bot（示例 AI）
│       │       └── sprite-gen.ts   # 精灵预编译命令
│       ├── package.json             # @ganda/cli → bin: { "ganda": ... }
│       └── tsconfig.json
│
├── bots/                            # 🤖 OpenClaw Bot 示例
│   ├── random-bot.ts               # 随机选招 Bot（入门示例）
│   ├── greedy-bot.ts               # 贪心策略 Bot（选伤害最高的招）
│   └── llm-bot.ts                  # LLM 驱动 Bot（调用 AI 接口决策）
│
├── assets/
│   ├── sprites/                     # 原始 PNG 精灵图 (32x32 / 64x64)
│   │   ├── 001-terminalsaur/
│   │   │   ├── idle-1.png
│   │   │   ├── idle-2.png
│   │   │   └── attack.png
│   │   └── 002-shellbyte/
│   │       └── ...
│   └── compiled/                    # 编译后的 JSON 坐标数据
│       ├── 001-terminalsaur.json
│       └── 002-shellbyte.json
│
├── scripts/
│   ├── compile-sprites.ts           # PNG → Braille JSON 编译脚本
│   └── seed-db.ts                   # 初始化数据库种子数据
│
└── data/
    ├── species.json                 # 物种图鉴数据
    ├── moves.json                   # 技能数据
    └── items.json                   # 道具数据
```

---

## 三、盲文渲染引擎设计

### 3.1 盲文字符原理

Unicode 盲文字符范围 `U+2800` – `U+28FF`，每个字符由 2×4 的点阵组成：

```plainText
┌───┬───┐
│ 1 │ 4 │   点位编号（二进制权重）
│ 2 │ 5 │   点1=0x01, 点2=0x02, 点3=0x04, 点4=0x08
│ 3 │ 6 │   点5=0x10, 点6=0x20, 点7=0x40, 点8=0x80
│ 7 │ 8 │
└───┴───┘
```

**分辨率换算：** 终端 60列×24行 的安全区 → 盲文有效分辨率 **120×96 像素**

### 3.2 坐标到盲文的映射算法

```typescript
// renderer/src/braille-canvas.ts

const BRAILLE_OFFSET = 0x2800;
const PIXEL_MAP: number[][] = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
];

export class BrailleCanvas {
  private buffer: Uint8Array;
  private width: number;   // 像素宽度（必须是 2 的倍数）
  private height: number;  // 像素高度（必须是 4 的倍数）

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    // 每个盲文字符覆盖 2x4 像素，buffer 存储每个字符的位掩码
    this.buffer = new Uint8Array((width / 2) * (height / 4));
  }

  set(x: number, y: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    const col = x >> 1;          // Math.floor(x / 2)
    const row = y >> 2;          // Math.floor(y / 4)
    const charIndex = row * (this.width >> 1) + col;
    this.buffer[charIndex] |= PIXEL_MAP[y & 3][x & 1];
  }

  unset(x: number, y: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    const col = x >> 1;
    const row = y >> 2;
    const charIndex = row * (this.width >> 1) + col;
    this.buffer[charIndex] &= ~PIXEL_MAP[y & 3][x & 1];
  }

  clear(): void {
    this.buffer.fill(0);
  }

  /** 输出盲文字符串数组（每行一个字符串） */
  render(): string[] {
    const cols = this.width >> 1;
    const rows = this.height >> 2;
    const lines: string[] = [];
    for (let row = 0; row < rows; row++) {
      let line = '';
      for (let col = 0; col < cols; col++) {
        const charIndex = row * cols + col;
        line += String.fromCharCode(BRAILLE_OFFSET + this.buffer[charIndex]);
      }
      lines.push(line);
    }
    return lines;
  }

  /** 将精灵数据绘制到画布指定偏移位置 */
  drawSprite(sprite: SpriteData, offsetX: number, offsetY: number): void {
    for (const [x, y] of sprite.pixels) {
      this.set(x + offsetX, y + offsetY);
    }
  }
}
```

### 3.3 精灵预编译管道 (PNG → JSON)

```typescript
// scripts/compile-sprites.ts
import { Jimp } from 'jimp';
import { writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

interface SpriteData {
  name: string;
  width: number;
  height: number;
  pixels: [number, number][];  // [x, y] 坐标对
}

async function compileSprite(inputPath: string): Promise<SpriteData> {
  const image = await Jimp.read(inputPath);
  const { width, height } = image.bitmap;
  const pixels: [number, number][] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = image.getPixelColor(x, y);
      const rgba = Jimp.intToRGBA(color);
      // 亮度判定：超过阈值则视为"亮点"
      const brightness = 0.299 * rgba.r + 0.587 * rgba.g + 0.114 * rgba.b;
      // alpha < 128 视为透明背景
      if (rgba.a >= 128 && brightness < 180) {
        pixels.push([x, y]);
      }
    }
  }

  return {
    name: inputPath.split('/').pop()?.replace('.png', '') ?? 'unknown',
    width,
    height,
    pixels,
  };
}

async function main() {
  const speciesDir = './assets/sprites';
  const outDir = './assets/compiled';

  for (const species of readdirSync(speciesDir)) {
    const dir = join(speciesDir, species);
    const frames: Record<string, SpriteData[]> = {};

    for (const file of readdirSync(dir).filter(f => f.endsWith('.png'))) {
      const action = file.replace(/[-_]\d+\.png$/, '');
      const sprite = await compileSprite(join(dir, file));
      (frames[action] ??= []).push(sprite);
    }

    writeFileSync(
      join(outDir, `${species}.json`),
      JSON.stringify(frames, null, 2)
    );
    console.log(`✔ Compiled: ${species}`);
  }
}

main();
```

**编译产出示例 (`001-terminalsaur.json`)：**

```json
{
  "idle": [
    {
      "name": "idle-1",
      "width": 32,
      "height": 32,
      "pixels": [[4,2],[5,2],[6,2],[4,3],[7,3],...]
    },
    {
      "name": "idle-2",
      "width": 32,
      "height": 32,
      "pixels": [[4,3],[5,3],[6,3],[4,4],[7,4],...]
    }
  ],
  "attack": [
    {
      "name": "attack",
      "width": 32,
      "height": 32,
      "pixels": [[3,1],[4,1],[5,1],...]
    }
  ]
}
```

### 3.4 带颜色的盲文渲染

Drawille 本身不支持颜色。我们通过 Ink 的 `<Text color>` 在行级别应用颜色：

```typescript
// renderer/src/colored-braille.ts

interface ColorRegion {
  color: string;       // chalk 颜色名或 hex
  pixels: [number, number][];
}

/**
 * 多层渲染策略：
 * 1. 背景层（单色）：宠物主体
 * 2. 高光层：眼睛、特征部位
 * 3. 粒子层：特效
 *
 * 每层独立 BrailleCanvas，最终叠加输出
 */
export class ColoredBrailleRenderer {
  private layers: Map<string, BrailleCanvas> = new Map();
  private width: number;
  private height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  getLayer(color: string): BrailleCanvas {
    if (!this.layers.has(color)) {
      this.layers.set(color, new BrailleCanvas(this.width, this.height));
    }
    return this.layers.get(color)!;
  }

  clearAll(): void {
    for (const canvas of this.layers.values()) {
      canvas.clear();
    }
  }

  /** 返回 [{color, lines}] 供 React 组件逐层叠加渲染 */
  render(): { color: string; lines: string[] }[] {
    return [...this.layers.entries()].map(([color, canvas]) => ({
      color,
      lines: canvas.render(),
    }));
  }
}
```

---

## 四、视觉设计规范 — "Neo-Terminal Pixel"

### 4.1 调色板

```plainText
┌──────────────────────────────────────────────────────┐
│              NEO-TERMINAL PIXEL 调色板                 │
├──────────────┬───────────────┬────────────────────────┤
│   语义角色    │    颜色名      │    用途                │
├──────────────┼───────────────┼────────────────────────┤
│ bg-primary   │ #1a1a2e       │ 全局深色背景            │
│ fg-primary   │ cyan          │ 选中菜单/主角名/系统提示 │
│ fg-dim       │ gray (dim)    │ 边框/未激活菜单/历史日志  │
│ stat-hp      │ green         │ HP 进度条               │
│ stat-exp     │ magenta       │ 经验值条                │
│ stat-hunger  │ yellow        │ 饥饿度条/警告            │
│ stat-danger  │ red           │ 受伤/危险/低HP           │
│ accent       │ #00d4ff       │ 霓虹高亮特效             │
│ sprite-body  │ white         │ 宠物主体盲文点阵          │
│ sprite-eye   │ cyan          │ 宠物眼睛高光             │
│ vfx-fire     │ #ff6600       │ 火系技能特效             │
│ vfx-water    │ #0088ff       │ 水系技能特效             │
│ vfx-grass    │ #00cc44       │ 草系技能特效             │
└──────────────┴───────────────┴────────────────────────┘
```

### 4.2 空间布局 (安全区 60×24)

```plainText
╔══════════════════════════════════════════════════════════╗
║ TerminalSaur Lv.12      HP [███████▒░░] 75%   🍖 82%   ║  ← 顶部状态栏 (3行)
║ Grass Type               EXP[████░░░░░░] 40%            ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║                                                          ║
║                   ⠀⠀⣀⣤⣴⣶⣿⣿⣶⣤⣀⠀⠀                        ║
║                 ⣠⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣄                      ║  ← 主舞台 (14行)
║                ⣿⣿⣿●⣿⣿⣿⣿⣿⣿●⣿⣿⣿                       ║    盲文点阵渲染
║                 ⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟                        ║    宠物居中
║                   ⠈⠙⠛⠿⠿⠿⠿⠛⠋⠁                           ║
║                                                          ║
║                       ~ zzZ ~                            ║
║                                                          ║
╠════════════════════════════╦═════════════════════════════╣
║  > 你的宠物看起来很开心！    ║  > [喂食苹果]               ║  ← 交互区 (7行)
║    它在阳光下打盹...        ║    [进行特训]               ║    左：对话/日志
║                            ║    [查看状态]               ║    右：指令菜单
║                            ║    [外出探险]               ║
╚════════════════════════════╩═════════════════════════════╝
```

### 4.3 UI 组件规范

#### 进度条

```plainText
满格:  ████████████ 100%
高值:  ███████▒░░░░  75%     (green)
中值:  █████░░░░░░░  45%     (yellow)
低值:  ██░░░░░░░░░░  18%     (red, 闪烁)

字符: █ (U+2588) ▓ (U+2593) ▒ (U+2592) ░ (U+2591)
```

```tsx
// ui/src/components/ProgressBar.tsx
import React from 'react';
import { Text } from 'ink';

interface ProgressBarProps {
  label: string;
  value: number;      // 0-100
  maxWidth?: number;   // 字符宽度，默认 12
  thresholds?: { warn: number; danger: number };
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  value,
  maxWidth = 12,
  thresholds = { warn: 40, danger: 20 },
}) => {
  const filled = Math.round((value / 100) * maxWidth);
  const color = value <= thresholds.danger ? 'red'
    : value <= thresholds.warn ? 'yellow'
    : 'green';

  const bar = '█'.repeat(filled)
    + (filled < maxWidth ? '▒' : '')
    + '░'.repeat(Math.max(0, maxWidth - filled - 1));

  return (
    <Text>
      {label} [<Text color={color}>{bar}</Text>] {Math.round(value)}%
    </Text>
  );
};
```

#### 焦点菜单

```tsx
// ui/src/components/ActionMenu.tsx
import React from 'react';
import { Box, Text, useFocus, useInput } from 'ink';

interface MenuItem {
  id: string;
  label: string;
  icon?: string;
}

interface ActionMenuProps {
  items: MenuItem[];
  selectedIndex: number;
  onSelect: (id: string) => void;
  onMove: (delta: number) => void;
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  items, selectedIndex, onSelect, onMove
}) => {
  useInput((input, key) => {
    if (key.upArrow) onMove(-1);
    if (key.downArrow) onMove(1);
    if (key.return) onSelect(items[selectedIndex].id);
  });

  return (
    <Box flexDirection="column">
      {items.map((item, i) => (
        <Text key={item.id} inverse={i === selectedIndex}>
          {i === selectedIndex ? ' ▸ ' : '   '}
          [{item.icon ?? '◆'}] {item.label}
        </Text>
      ))}
    </Box>
  );
};
```

#### 打字机对话框

```tsx
// ui/src/components/DialogBox.tsx
import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';

interface DialogBoxProps {
  text: string;
  speed?: number;  // ms per char, 默认 25
  onComplete?: () => void;
}

export const DialogBox: React.FC<DialogBoxProps> = ({
  text, speed = 25, onComplete
}) => {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        onComplete?.();
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return (
    <Box borderStyle="round" borderColor="gray" paddingX={1}>
      <Text>{displayed}<Text dimColor>▌</Text></Text>
    </Box>
  );
};
```

### 4.4 动画帧率规范

| 动画类型 | 帧率 | 间隔 | 说明 |
|:---|:---|:---|:---|
| 待机呼吸 | 2 FPS | 500ms | 2-3 帧循环，宠物微微起伏 |
| 眨眼 | 触发式 | 每 3-5 秒触发一次，持续 150ms | 1 帧闭眼 → 恢复 |
| 攻击挥击 | 4 FPS | 250ms | 3-4 帧单次播放 |
| 受伤闪烁 | 8 FPS | 125ms | 画面反转 3 次 |
| 粒子飘散 | 6 FPS | ~166ms | 爱心/星星从下向上扩散 |
| 打字机文本 | 40 c/s | 25ms/字 | 逐字显示叙述文本 |
| 进度条 | 即时 | 0ms | 数值变化直接反映 |

---

## 五、游戏系统详细设计

### 5.1 宠物状态系统

#### 5.1.1 核心属性

```typescript
// core/src/types.ts

type ElementType = 'Fire' | 'Water' | 'Grass' | 'Electric' | 'Normal';

interface PetState {
  // 身份
  id: string;
  speciesId: string;
  nickname: string;
  level: number;
  exp: number;
  elementType: ElementType;

  // 战斗属性（成长型）
  stats: {
    hp: number;
    maxHp: number;
    attack: number;
    defense: number;
    speed: number;
  };

  // 养成指标（衰减型，0-100）
  vitals: {
    hunger: number;    // 饱食度
    mood: number;      // 心情值
    hygiene: number;   // 清洁度
    energy: number;    // 精力值
  };

  // 进化信息
  evolution: {
    stage: number;           // 当前阶段 (0=幼体, 1=成体, 2=终态)
    nextStageLevel: number;  // 下次进化等级
  };

  // 时间戳
  lastTickAt: number;        // 上次心跳时间（用于离线衰减计算）
  createdAt: number;
}
```

#### 5.1.2 Zustand Store 设计

```typescript
// ui/src/store/game-store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface GameState {
  pet: PetState | null;
  inventory: InventoryItem[];
  gameLog: LogEntry[];
  settings: GameSettings;

  // Actions
  initPet: (speciesId: string, nickname: string) => void;
  feedPet: (itemId: string) => void;
  trainPet: () => void;
  tick: () => void;
  applyOfflineDecay: () => void;
  addExp: (amount: number) => void;
  addLogEntry: (message: string) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    immer((set, get) => ({
      pet: null,
      inventory: [],
      gameLog: [],
      settings: { tickInterval: 60_000, autoSave: true },

      tick: () => set((state) => {
        if (!state.pet) return;
        const pet = state.pet;
        const now = Date.now();
        const elapsed = (now - pet.lastTickAt) / 60_000; // 分钟

        // 饱食度衰减
        pet.vitals.hunger = Math.max(0, pet.vitals.hunger - 0.5 * elapsed);
        // 心情值衰减（饥饿时翻倍）
        const moodDecay = pet.vitals.hunger < 30 ? 0.4 : 0.2;
        pet.vitals.mood = Math.max(0, pet.vitals.mood - moodDecay * elapsed);
        // 清洁度衰减
        pet.vitals.hygiene = Math.max(0, pet.vitals.hygiene - 0.15 * elapsed);
        // 精力恢复（如果 hunger > 50）
        if (pet.vitals.hunger > 50) {
          pet.vitals.energy = Math.min(100, pet.vitals.energy + 0.1 * elapsed);
        }

        pet.lastTickAt = now;
      }),

      // ... other actions
    })),
    {
      name: 'ganda-save',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const fs = require('fs');
          const path = require('path');
          const file = path.join(
            process.env.HOME || process.env.USERPROFILE || '.',
            '.ganda', `${name}.json`
          );
          try { return fs.readFileSync(file, 'utf-8'); }
          catch { return null; }
        },
        setItem: (name, value) => {
          const fs = require('fs');
          const path = require('path');
          const dir = path.join(
            process.env.HOME || process.env.USERPROFILE || '.',
            '.ganda'
          );
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, `${name}.json`), value);
        },
        removeItem: (name) => {
          const fs = require('fs');
          const path = require('path');
          const file = path.join(
            process.env.HOME || process.env.USERPROFILE || '.',
            '.ganda', `${name}.json`
          );
          try { fs.unlinkSync(file); } catch {}
        },
      })),
    }
  )
);
```

#### 5.1.3 游戏心跳 Hook

```typescript
// ui/src/hooks/useGameTick.ts
import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/game-store';

export function useGameTick(intervalMs: number = 60_000) {
  const tick = useGameStore((s) => s.tick);
  const applyOfflineDecay = useGameStore((s) => s.applyOfflineDecay);
  const hasAppliedOffline = useRef(false);

  // 首次启动：计算离线期间的衰减
  useEffect(() => {
    if (!hasAppliedOffline.current) {
      applyOfflineDecay();
      hasAppliedOffline.current = true;
    }
  }, []);

  // 持续心跳
  useEffect(() => {
    const timer = setInterval(tick, intervalMs);
    return () => clearInterval(timer);
  }, [tick, intervalMs]);
}
```

### 5.2 进化系统

```typescript
// core/src/pet/evolution.ts

interface EvolutionChain {
  speciesId: string;
  stages: EvolutionStage[];
}

interface EvolutionStage {
  stage: number;
  speciesId: string;
  requiredLevel: number;
  spriteSet: string;      // 对应 assets/compiled 下的精灵文件名
  statMultiplier: number;  // 基础属性倍率
}

// 三段进化链示例
const EVOLUTION_CHAINS: EvolutionChain[] = [
  {
    speciesId: '001',
    stages: [
      { stage: 0, speciesId: '001', requiredLevel: 1,  spriteSet: '001-terminalsaur',  statMultiplier: 1.0 },
      { stage: 1, speciesId: '002', requiredLevel: 16, spriteSet: '002-terminalvy',     statMultiplier: 1.4 },
      { stage: 2, speciesId: '003', requiredLevel: 36, spriteSet: '003-megaterminal',   statMultiplier: 1.8 },
    ],
  },
  // ...更多进化链
];

function checkEvolution(pet: PetState): EvolutionStage | null {
  const chain = EVOLUTION_CHAINS.find(c =>
    c.stages.some(s => s.speciesId === pet.speciesId)
  );
  if (!chain) return null;

  const currentStageIndex = chain.stages.findIndex(s => s.speciesId === pet.speciesId);
  const nextStage = chain.stages[currentStageIndex + 1];

  if (nextStage && pet.level >= nextStage.requiredLevel) {
    return nextStage;
  }
  return null;
}
```

### 5.3 轻量级战斗系统

#### 5.3.1 战斗状态机

```plainText
┌────────┐  触发遇敌   ┌──────────────┐
│  探索   │───────────▸│  战斗初始化    │
└────────┘            └──────┬───────┘
                             │
                    ┌────────▼────────┐
                    │   选择指令阶段   │◄──────────────┐
                    │ 攻击/防御/道具/逃 │               │
                    └────────┬────────┘               │
                             │                        │
                    ┌────────▼────────┐               │
                    │   伤害计算阶段   │               │
                    │ 先手判定→执行技能 │               │
                    └────────┬────────┘               │
                             │                        │
                    ┌────────▼────────┐     否        │
                    │  是否有一方倒下?  │──────────────┘
                    └────────┬────────┘
                             │ 是
                    ┌────────▼────────┐
                    │   战斗结算      │
                    │ 经验/掉落/逃跑   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   返回主界面     │
                    └─────────────────┘
```

#### 5.3.2 战斗引擎核心

```typescript
// core/src/battle/battle-engine.ts

interface BattleState {
  playerPet: BattlePet;
  enemyPet: BattlePet;
  turn: number;
  phase: 'select' | 'execute' | 'result';
  log: string[];
}

interface BattlePet {
  speciesId: string;
  name: string;
  level: number;
  currentHp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  elementType: ElementType;
  moves: Move[];
  isDefending: boolean;
}

interface Move {
  id: string;
  name: string;
  power: number;
  elementType: ElementType;
  accuracy: number;  // 0-100
  pp: number;
  maxPp: number;
}

// 属性克制表
const TYPE_CHART: Record<ElementType, Record<ElementType, number>> = {
  Fire:     { Fire: 0.5, Water: 0.5, Grass: 2.0, Electric: 1.0, Normal: 1.0 },
  Water:    { Fire: 2.0, Water: 0.5, Grass: 0.5, Electric: 0.5, Normal: 1.0 },
  Grass:    { Fire: 0.5, Water: 2.0, Grass: 0.5, Electric: 1.0, Normal: 1.0 },
  Electric: { Fire: 1.0, Water: 2.0, Grass: 0.5, Electric: 0.5, Normal: 1.0 },
  Normal:   { Fire: 1.0, Water: 1.0, Grass: 1.0, Electric: 1.0, Normal: 1.0 },
};

function calculateDamage(
  attacker: BattlePet,
  defender: BattlePet,
  move: Move
): number {
  const modifier = TYPE_CHART[move.elementType][defender.elementType];
  const defMultiplier = defender.isDefending ? 2.0 : 1.0;
  const randomK = 0.85 + Math.random() * 0.15; // K ∈ [0.85, 1.0]

  const damage = Math.floor(
    (attacker.attack / (defender.defense * defMultiplier))
    * move.power
    * modifier
    * randomK
  );

  return Math.max(1, damage); // 最少造成 1 点伤害
}

function determineTurnOrder(a: BattlePet, b: BattlePet): [BattlePet, BattlePet] {
  if (a.speed !== b.speed) {
    return a.speed > b.speed ? [a, b] : [b, a];
  }
  return Math.random() > 0.5 ? [a, b] : [b, a];
}
```

#### 5.3.3 战斗 UI 布局

```plainText
╔══════════════════════════════════════════════════════════╗
║ [野生] ShellByte Lv.8         HP [██████░░░░] 60%       ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║     ⣿⣿⣿  ⣿⣿⣿             ⣿⣿⣿  ⣿⣿⣿                ║
║     ⣿●⣿  ⣿●⣿             ⣿●⣿  ⣿●⣿                 ║
║      (敌方精灵)                 (我方精灵)               ║
║                                                          ║
║    ────────── VS ──────────                              ║
║                                                          ║
╠════════════════════════════╦═════════════════════════════╣
║  > ShellByte 使用了水枪！   ║  > [撞击]    威力:40       ║
║    造成 12 点伤害！         ║    [叶刃]    威力:55       ║
║    效果拔群！               ║    [防御]                  ║
║                            ║    [背包]                  ║
║ TerminalSaur HP [████░░] ║    [逃跑]                  ║
╚════════════════════════════╩═════════════════════════════╝
```

### 5.4 交互与粒子系统

```typescript
// renderer/src/particles.ts

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;    // 剩余帧数
  char?: string;   // 可选：使用特定字符而非盲文点
}

interface ParticleEmitter {
  particles: Particle[];
  color: string;
}

function createHeartBurst(centerX: number, centerY: number): ParticleEmitter {
  const particles: Particle[] = [];
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12;
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * 2,
      vy: Math.sin(angle) * 1.5 - 1, // 偏上方
      life: 8,
    });
  }
  return { particles, color: 'red' };
}

function createExplosion(centerX: number, centerY: number, color: string): ParticleEmitter {
  const particles: Particle[] = [];
  for (let i = 0; i < 20; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 4 + Math.floor(Math.random() * 4),
    });
  }
  return { particles, color };
}

function tickParticles(emitter: ParticleEmitter): ParticleEmitter {
  const alive = emitter.particles
    .map(p => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      life: p.life - 1,
    }))
    .filter(p => p.life > 0);
  return { ...emitter, particles: alive };
}
```

---

## 六、数值系统

### 6.1 经验与等级

升至等级 $L$ 所需**累计**经验：

$$Exp_{total}(L) = 50 \times L^{1.5}$$

| 等级 | 累计 Exp | 当级所需 |
|:---:|:---:|:---:|
| 1 | 50 | 50 |
| 5 | 559 | 124 |
| 10 | 1581 | 174 |
| 16 | 3200 | 230 |
| 20 | 4472 | 276 |
| 36 | 10800 | 449 |
| 50 | 17678 | - |

### 6.2 战斗伤害

$$Damage = \left\lfloor \frac{Atk}{Def \times D} \times Power \times Modifier \times K \right\rfloor$$

- $Atk$：攻击方攻击力
- $Def$：防守方防御力
- $D$：防御状态倍率（防御中 = 2.0，否则 = 1.0）
- $Power$：技能基础威力
- $Modifier$：属性克制系数（有效 = 2.0，一般 = 1.0，抵抗 = 0.5）
- $K$：随机波动系数 $\in [0.85, 1.0]$

### 6.3 状态衰减（每分钟）

| 指标 | 基础衰减/分 | 满值 | 归零时间 | 条件加速 |
|:---|:---|:---|:---|:---|
| 饱食度 | -0.5 | 100 | ~3.3h | - |
| 心情值 | -0.2 | 100 | ~8.3h | 饱食度 < 30 时 ×2 |
| 清洁度 | -0.15 | 100 | ~11.1h | - |
| 精力值 | +0.1 (恢复) | 100 | - | 需饱食度 > 50 |

### 6.4 宠物基础属性表（初始）

```json
[
  {
    "id": "001",
    "name": "TerminalSaur",
    "type": "Grass",
    "description": "终端世界中最古老的精灵，身上长满ASCII叶子。",
    "base_stats": { "hp": 45, "attack": 49, "defense": 49, "speed": 45 },
    "moves_learn": [
      { "level": 1, "moveId": "tackle" },
      { "level": 5, "moveId": "vine_whip" },
      { "level": 12, "moveId": "razor_leaf" },
      { "level": 20, "moveId": "solar_beam" }
    ],
    "evolution_level": 16
  },
  {
    "id": "004",
    "name": "ByteMander",
    "type": "Fire",
    "description": "尾巴上燃烧着0和1组成的数据火焰。",
    "base_stats": { "hp": 39, "attack": 52, "defense": 43, "speed": 65 },
    "moves_learn": [
      { "level": 1, "moveId": "scratch" },
      { "level": 5, "moveId": "ember" },
      { "level": 12, "moveId": "fire_fang" },
      { "level": 20, "moveId": "flamethrower" }
    ],
    "evolution_level": 16
  },
  {
    "id": "007",
    "name": "ShellByte",
    "type": "Water",
    "description": "壳上布满了十六进制代码的水系精灵。",
    "base_stats": { "hp": 44, "attack": 48, "defense": 65, "speed": 43 },
    "moves_learn": [
      { "level": 1, "moveId": "tackle" },
      { "level": 5, "moveId": "water_gun" },
      { "level": 12, "moveId": "bubble_beam" },
      { "level": 20, "moveId": "hydro_pump" }
    ],
    "evolution_level": 16
  }
]
```

### 6.5 技能数据表

```json
[
  { "id": "tackle",      "name": "撞击",     "type": "Normal",   "power": 40, "accuracy": 100, "pp": 35 },
  { "id": "scratch",     "name": "抓挠",     "type": "Normal",   "power": 40, "accuracy": 100, "pp": 35 },
  { "id": "vine_whip",   "name": "藤鞭",     "type": "Grass",    "power": 45, "accuracy": 100, "pp": 25 },
  { "id": "razor_leaf",  "name": "飞叶快刀",  "type": "Grass",    "power": 55, "accuracy": 95,  "pp": 25 },
  { "id": "solar_beam",  "name": "日光束",    "type": "Grass",    "power": 120,"accuracy": 100, "pp": 10 },
  { "id": "ember",       "name": "火花",     "type": "Fire",     "power": 40, "accuracy": 100, "pp": 25 },
  { "id": "fire_fang",   "name": "火焰牙",   "type": "Fire",     "power": 65, "accuracy": 95,  "pp": 15 },
  { "id": "flamethrower","name": "喷射火焰",  "type": "Fire",     "power": 90, "accuracy": 100, "pp": 15 },
  { "id": "water_gun",   "name": "水枪",     "type": "Water",    "power": 40, "accuracy": 100, "pp": 25 },
  { "id": "bubble_beam", "name": "泡沫光线",  "type": "Water",    "power": 65, "accuracy": 100, "pp": 20 },
  { "id": "hydro_pump",  "name": "水炮",     "type": "Water",    "power": 110,"accuracy": 80,  "pp": 5  },
  { "id": "thunder_shock","name": "电击",    "type": "Electric", "power": 40, "accuracy": 100, "pp": 30 },
  { "id": "thunderbolt", "name": "十万伏特",  "type": "Electric", "power": 90, "accuracy": 100, "pp": 15 }
]
```

### 6.6 道具数据表

```json
[
  { "id": "apple",      "name": "苹果",     "type": "food",    "effect": { "hunger": 30 },           "price": 10 },
  { "id": "steak",      "name": "牛排",     "type": "food",    "effect": { "hunger": 60 },           "price": 25 },
  { "id": "cake",       "name": "蛋糕",     "type": "food",    "effect": { "hunger": 20, "mood": 30 },"price": 30 },
  { "id": "soap",       "name": "肥皂",     "type": "care",    "effect": { "hygiene": 50 },          "price": 15 },
  { "id": "toy_ball",   "name": "玩具球",   "type": "care",    "effect": { "mood": 40 },             "price": 20 },
  { "id": "potion",     "name": "治疗药水",  "type": "battle",  "effect": { "heal_hp": 50 },          "price": 35 },
  { "id": "super_potion","name": "高级药水", "type": "battle",  "effect": { "heal_hp": 100 },         "price": 70 },
  { "id": "energy_drink","name": "能量饮料", "type": "care",    "effect": { "energy": 60 },           "price": 25 }
]
```

---

## 七、场景与键位映射

### 7.1 场景状态机

```plainText
                     ┌──────────┐
           ┌────────▸│ TitleMenu │◂────── Esc (任意场景)
           │         └─────┬────┘
           │               │ Enter
           │         ┌─────▼────┐
           │    ┌───▸│   Home   │◂───┐
           │    │    │ 宠物主界面 │    │
           │    │    └──┬──┬──┬─┘    │
           │    │       │  │  │      │
           │  Esc  ┌────┘  │  └────┐ │
           │    │  │       │       │ │
           │ ┌──▼──▼─┐ ┌──▼──┐ ┌──▼─▼──┐
           │ │ Shop   │ │Train│ │Explore │
           │ │ 商店    │ │特训  │ │探险    │
           │ └────────┘ └─────┘ └──┬────┘
           │                       │ 遇敌触发
           │                 ┌─────▼─────┐
           │                 │  Battle   │
           │                 │  战斗界面  │
           │                 └─────┬─────┘
           │                       │ 结束
           └───────────────────────┘
```

### 7.2 全局键位

| 按键 | 功能 | 上下文 |
|:---|:---|:---|
| `↑` / `↓` | 菜单导航 | 所有菜单 |
| `Enter` | 确认选择 | 所有菜单 |
| `Esc` | 返回上级 / 打开暂停菜单 | 全局 |
| `q` | 退出游戏（带确认） | 全局 |
| `1-4` | 战斗中快捷选技能 | 战斗场景 |
| `i` | 打开背包 | Home / 战斗 |
| `s` | 手动存档 | Home |
| `Tab` | 切换焦点区域 | 有多焦点区的场景 |

---

## 八、极客特色系统

### 8.1 Git Commit 联动

```typescript
// 可选插件：git-hook 监听
// .ganda/hooks/post-commit (由 ganda install-hook 安装)

#!/bin/sh
# 每次 git commit 后通知 ganda 进程
echo '{"event":"git_commit","timestamp":'$(date +%s)'}' >> ~/.ganda/events.jsonl
```

```typescript
// core/src/integrations/git-rewards.ts

interface GitReward {
  exp: number;
  hunger: number;
  mood: number;
  message: string;
}

function calculateGitReward(commitCount: number): GitReward {
  // 每日前 5 次 commit 有奖励，之后递减
  const multiplier = Math.max(0.2, 1 - (commitCount - 1) * 0.2);
  return {
    exp: Math.floor(15 * multiplier),
    hunger: 5,
    mood: 10,
    message: commitCount <= 5
      ? `你的代码让 {petName} 很开心！(+${Math.floor(15 * multiplier)} EXP)`
      : `{petName} 觉得你今天已经够努力了...`,
  };
}
```

### 8.2 番茄钟模式

```plainText
╔══════════════════════════════════════════════════════════╗
║                    🍅 专注模式                           ║
║                                                          ║
║                  ⣿⣿⣿⣿  ⣿⣿⣿⣿                         ║
║                  ⣿  ⣿⣿  ⣿⣿  ⣿                        ║
║                   (冥想姿态精灵)                          ║
║                                                          ║
║               剩余时间: 18:32                             ║
║               ████████████░░░░░░░░ 62%                   ║
║                                                          ║
║          完成后奖励: +50 EXP  +30 精力  +20 心情          ║
║                                                          ║
║              按 Esc 中断（将损失一半奖励）                 ║
╚══════════════════════════════════════════════════════════╝
```

---

## 九、开发路线图

### Phase 1: 基础骨架 (MVP) — 预计 1-2 周

- [ ] 工程初始化（pnpm workspace + TypeScript + Ink 6）
- [ ] `BrailleCanvas` 渲染引擎 + 单元测试
- [ ] PNG → JSON 精灵编译脚本
- [ ] 绘制 3 只初始精灵各 2 帧 idle 动画（32×32 像素图）
- [ ] Zustand Store 基础结构（pet state + persistence）
- [ ] GameFrame 主布局组件（Header + MainStage + Footer）
- [ ] `useGameTick` + 属性衰减
- [ ] 基础交互：喂食、清洁、查看状态

### Phase 2: 战斗系统 — 预计 1-2 周

- [ ] BattleEngine 纯逻辑实现 + 测试
- [ ] BattleScene UI（双方精灵 + HP 条 + 技能菜单）
- [ ] 简易敌方 AI（随机选技）
- [ ] 属性克制系统
- [ ] 战斗特效（受伤闪烁 + 攻击粒子）
- [ ] 经验获取 + 升级 + 学技

### Phase 3: 养成深度 — 预计 1 周

- [ ] 进化系统 + 进化动画
- [ ] 道具背包 + 商店
- [ ] 探险系统（随机遇敌 + 随机道具拾取）
- [ ] 离线衰减计算（基于时间戳差值）
- [ ] 完善打字机对话 + 事件日志

### Phase 4: 极客特色 — 预计 1 周

- [ ] Git Commit Hook 联动
- [ ] 番茄钟专注模式
- [ ] 终端大小自适应 + 窗口过小提示
- [ ] README + 安装引导 + 字体推荐
- [ ] npm 发布准备 (`npx ganda`)

### Phase 5: 打磨发布 — 持续迭代

- [ ] 更多物种 + 进化链
- [ ] 成就系统
- [ ] 音效提示（终端铃声 `\x07`）
- [ ] 多语言支持
- [ ] CI/CD + 自动化测试

---

## 十、入口文件参考

```tsx
// packages/cli/src/index.ts
#!/usr/bin/env node
import React from 'react';
import { render } from 'ink';
import { App } from '@ganda/ui';

const { waitUntilExit } = render(<App />, {
  exitOnCtrlC: true,
  patchConsole: true,
  maxFps: 10,                // 终端游戏不需要高帧率
  incrementalRendering: true, // 减少闪烁
});

await waitUntilExit();
```

```tsx
// packages/ui/src/app.tsx
import React from 'react';
import { Box, useInput } from 'ink';
import { useGameStore } from './store/game-store';
import { useGameTick } from './hooks/useGameTick';
import { useScreen } from './hooks/useScreen';
import { HomeScene } from './scenes/HomeScene';
import { BattleScene } from './scenes/BattleScene';
import { MenuScene } from './scenes/MenuScene';
import { GameFrame } from './components/GameFrame';

const MIN_COLS = 60;
const MIN_ROWS = 24;

export const App: React.FC = () => {
  const { cols, rows } = useScreen();
  const scene = useGameStore((s) => s.currentScene ?? 'menu');

  useGameTick(60_000);

  if (cols < MIN_COLS || rows < MIN_ROWS) {
    return (
      <Box justifyContent="center" alignItems="center">
        <Text color="yellow">
          请将终端窗口调整至至少 {MIN_COLS}×{MIN_ROWS}
          (当前: {cols}×{rows})
        </Text>
      </Box>
    );
  }

  return (
    <GameFrame>
      {scene === 'menu' && <MenuScene />}
      {scene === 'home' && <HomeScene />}
      {scene === 'battle' && <BattleScene />}
    </GameFrame>
  );
};
```