# Prezi Skill

一句话生成 Prezi 风格的可交互演示文稿——拖拽缩放无限画布、双击节点对位飞行、8 套主题任选。

这是一个 **[Cowork](https://anthropic.com)** AI 助手 skill。把它装进你的 Cowork/Claude，直接说"用 X 主题做一个关于 Y 的演示"，AI 会自动调用 mmx-cli 生成配图、按主题视觉系统组装 HTML。

![preview](prezi-impress-presentation/examples/theme-cyberpunk.png)

## 快速开始

### 1. 体验 8 套主题

直接打开任一示例 HTML（或通过画廊页导航）：

```
open prezi-impress-presentation/examples/index.html
```

或单独看某个主题：`prezi-impress-presentation/examples/{kawaii|cyberpunk|handdrawn|formal|anime|cats|tech|vintage}/index.html`

### 2. 安装 skill 到 Cowork

把整个 `prezi-impress-presentation/` 文件夹复制到你的 Cowork skill 目录：

```bash
cp -r prezi-impress-presentation ~/.openclaw/skills/
# 或 Claude Code 用户：
cp -r prezi-impress-presentation ~/.claude/skills/
```

下次启动 Cowork，skill 会被识别。

### 3. 让 AI 给你做一个

在 Cowork 里说类似的话：

- "用赛博朋克主题做个关于我们公司 Q3 战略的演示"
- "做一个手绘风格的我去年旅行的回顾，5 个目的地"
- "给我做一个猫咪主题的领养指南"

AI 会：
1. 列出大纲（hub + 4–6 章节）让你确认
2. 用 mmx-cli 按主题特定 prompt 并行生成 5 张高清图
3. 按主题视觉系统（色板/字体/形状/动效/连线）组装 HTML
4. 输出可双击运行的完整文件夹

## 8 套主题预览

| 主题 | 适合什么 | 示例 |
|---|---|---|
| 🍰 **KAWAII** 可爱风 | 烘焙、生活、礼物、儿童 | [甜品时光](prezi-impress-presentation/examples/kawaii/) |
| 🌃 **CYBERPUNK** 赛博朋克 | 黑客、未来、电影、游戏 | [2099 夜城](prezi-impress-presentation/examples/cyberpunk/) |
| ✏️ **HAND-DRAWN** 手绘 | 日记、读书、旅行、教育 | [旅行手账](prezi-impress-presentation/examples/handdrawn/) |
| 📊 **FORMAL** 正式汇报 | 董事会、年报、投资 | [Q3 业务回顾](prezi-impress-presentation/examples/formal/) |
| 🌸 **ANIME** 动漫风 | 故事、影评、童话 | [海街少女的夏天](prezi-impress-presentation/examples/anime/) |
| 🐱 **CATS** 猫猫风 | 宠物、温情、童趣 | [三只猫的一周](prezi-impress-presentation/examples/cats/) |
| 💎 **TECH** 科技风 | 数据、产品、技术分享 | [数据宇宙](prezi-impress-presentation/examples/tech/) |
| 🥃 **VINTAGE** 复古杂志 | 历史、文学、人物传记 | [老上海 1930](prezi-impress-presentation/examples/vintage/) |

详细主题规格见 [SKILL.md 的 Theme Packs 章节](prezi-impress-presentation/SKILL.md#theme-packs)。

## 交互操作

参考 Prezi 经典的 *"move in any order"*：

- **默认 = 自由模式**：鼠标拖动平移、滚轮缩放——任意角度俯瞰整个画布
- **双击任意节点** → 立即切到演示模式，相机精准对位
- **演示中滚动滚轮** → 退回自由模式
- **Esc** → 鸟瞰
- **← →** → 演示模式下顺序翻页

## skill 文档

[`prezi-impress-presentation/SKILL.md`](prezi-impress-presentation/SKILL.md) — 650 行：

- 完整生成流程（大纲先行、图片来源策略、HTML 组装）
- 8 套主题的详细规格（色板、字体、形状、动效、配图 prompt 后缀）
- 17 条踩坑笔记（impress.js 与 panzoom 集成的真实陷阱）
- 一键切换主题的设计模式

## 技术栈

- [impress.js 2.0](https://github.com/impress/impress.js) — 相机/路径动画
- [panzoom 9.4](https://github.com/anvaka/panzoom) — 鼠标自由拖拽缩放
- [mmx-cli](https://github.com/MiniMax-AI/cli) — MiniMax 配图生成
- [Cowork](https://anthropic.com) — AI 助手平台

## License

MIT
