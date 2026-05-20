# Prezi Skill

一句话生成 Prezi 风格的可交互演示文稿——拖拽缩放无限画布、双击节点对位飞行、8 套主题任选。

**这是一个 agent-agnostic 的 AI 助手 skill**——任何能运行 bash + 写文件的 AI agent 都能跑（Claude Cowork、OpenClaw、Claude Code、Cursor、Continue、Copilot、各种 IDE 插件...）。

![preview](prezi-impress-presentation/examples/theme-handdrawn.png)

## 快速开始

### 1. 体验 8 套主题

直接打开任一示例 HTML（双击运行，无需服务器）：

```
open prezi-impress-presentation/examples/index.html
```

或单独看某个主题：`prezi-impress-presentation/examples/{kawaii|cyberpunk|handdrawn|formal|anime|cats|tech|vintage}/index.html`

### 2. 把 skill 装到你的 AI agent

把整个 `prezi-impress-presentation/` 文件夹复制到你的 agent skill 目录：

```bash
# OpenClaw
cp -r prezi-impress-presentation ~/.openclaw/skills/

# Claude Code / Cowork
cp -r prezi-impress-presentation ~/.claude/skills/

# 其他 agent：参考它们各自的 skill 目录约定
```

下次启动 agent 时 skill 会被识别。

### 3. 让 AI 给你做一个

跟 AI 说类似的话：

- "用赛博朋克主题做个关于我们公司 Q3 战略的演示"
- "做一个手绘风格的我去年旅行的回顾"
- "给我做一个猫咪主题的领养指南"

AI 会：
1. 列出大纲（hub + 5 章节 + 每章 2–3 子节）让你确认
2. **检测它有没有图片生成能力**（任何已配置的 image-gen 工具/MCP），有就用；没有就问你怎么处理（你提供图 / 网图搜索 / 用纯文字版）
3. 按主题视觉系统组装 HTML
4. 输出可双击运行的完整文件夹

## 关于图片生成

Skill 是 **图源不可知** 的——它只关心"这个 agent 能不能拿到图"，不绑定任何具体工具：

| 路径 | 何时用 |
|---|---|
| **A · 你自己提供** | 优先级最高。把图丢进文件夹按约定命名（`hub.jpg`, `ch1.jpg`, ...） |
| **B · agent 已配置的图片生成** | 由 agent 检测：mmx-cli / OpenAI / Stable Diffusion / FLUX / Midjourney 等任意一个 |
| **C · 网图搜索 + 验证** | 适合真实场景（剧照、人物、地标）。agent 调用搜索工具 + curl 下载 |
| **D · 纯文字 fallback** | 没有图源时，用便签纸样式的纯文字卡片，效果一样可看 |

> 注：原作者用的是 [mmx-cli](https://github.com/MiniMax-AI/cli)（MiniMax）作为图源，但 skill 不依赖它。你的 agent 配置了什么就用什么。

## 8 套主题预览

| 主题 | 适合什么 | 布局比喻 | 示例 |
|---|---|---|---|
| 🍰 **KAWAII** | 烘焙、生活、礼物、儿童 | 可爱蛋糕分层 | [甜品时光](prezi-impress-presentation/examples/kawaii/) |
| 🌃 **CYBERPUNK** | 黑客、未来、电影、游戏 | 电路板/数据总线 | [2099 夜城](prezi-impress-presentation/examples/cyberpunk/) |
| ✏️ **HAND-DRAWN** | 日记、读书、旅行、教育 | 旅行路线图（5 城 + 子景点） | [旅行手账](prezi-impress-presentation/examples/handdrawn/) |
| 📊 **FORMAL** | 董事会、年报、投资 | 金字塔/瀑布层级 | [Q3 业务回顾](prezi-impress-presentation/examples/formal/) |
| 🌸 **ANIME** | 故事、影评、童话 | 树枝分散 | [海街少女的夏天](prezi-impress-presentation/examples/anime/) |
| 🐱 **CATS** | 宠物、温情、童趣 | 爪印小径 | [三只猫的一周](prezi-impress-presentation/examples/cats/) |
| 💎 **TECH** | 数据、产品、技术分享 | 知识图谱 DAG | [数据宇宙](prezi-impress-presentation/examples/tech/) |
| 🥃 **VINTAGE** | 历史、文学、人物传记 | 老相册翻页 | [老上海 1930](prezi-impress-presentation/examples/vintage/) |

每个主题 = 一个完整的视觉系统：色板 / 字体 / 节点形状 / 入场动画 / 连线风格 / 配图提示词后缀 / 推荐布局比喻。

详细规格见 [SKILL.md 的 Theme Packs 章节](prezi-impress-presentation/SKILL.md#theme-packs)。

## 交互操作

参考 Prezi 经典的 *"move in any order"*：

- **默认 = 自由模式**：鼠标拖动平移、滚轮缩放——任意角度俯瞰整个画布
- **双击任意节点** → 立即切到演示模式，相机精准对位
- **演示中滚动滚轮** → 退回自由模式
- **Esc** → 鸟瞰
- **← →** → 演示模式下顺序翻页

## skill 文档

[`prezi-impress-presentation/SKILL.md`](prezi-impress-presentation/SKILL.md) — 660+ 行：

- Agent 能力发现与 4 种图源 fallback 策略
- 完整生成流程（大纲先行 → 图源选择 → HTML 组装 → 验证）
- 8 套主题的详细规格（色板、字体、形状、动效、布局比喻、配图 prompt 后缀）
- 17+ 条踩坑笔记（impress.js 与 panzoom 集成的真实陷阱）

## 技术栈

- [impress.js 2.0](https://github.com/impress/impress.js) — 相机/路径动画引擎（MIT）
- [panzoom 9.4](https://github.com/anvaka/panzoom) — 鼠标自由拖拽缩放（MIT）
- 任意 AI agent + 任意 image-gen 工具（用户/agent 选择）

## License

MIT
