# Prezi Skill · 8 Themes Gallery

Prezi 风格演示文稿生成器 — 通过 [Cowork](https://anthropic.com) AI 助手 + impress.js + panzoom + mmx-cli 一句话生成完整可交互演示。

[直接看 8 套主题画廊](themes/index.html) · [skill 文档](skills/prezi-impress-presentation/SKILL.md)

---

## 8 套主题

每套主题 = 完整独立的视觉系统：色板 / 字体 / 节点形状 / 入场转场 / 连线风格 / 配图风格。

| 主题 | Topic | 节点形状 | 关键动效 | 字体 |
|---|---|---|---|---|
| 🍰 [KAWAII](themes/kawaii/) | 甜品时光 | 圆角矩形 60px | 弹跳入场 + 摇摆 | Quicksand · 圆体 |
| 🌃 [CYBERPUNK](themes/cyberpunk/) | 2099 夜城档案 | 切角八边形 | clip-path 八角展开 + RGB 抖动 | Orbitron · Major Mono |
| ✏️ [HAND-DRAWN](themes/handdrawn/) | 旅行手账 | 不规则有机 blob | 纸张抖落 + 形状形变 | Caveat · 马善政 |
| 📊 [FORMAL](themes/formal/) | Q3 业务回顾 | 圆角矩形 12px | 仅 fade，克制 | IBM Plex · Inter |
| 🌸 [ANIME](themes/anime/) | 海街少女的夏天 | 全圆 | 水墨晕染浮起 | Klee One · 宋体 |
| 🐱 [CATS](themes/cats/) | 三只猫的一周 | 猫头剪影（圆 + 三角耳） | 扑跳 + 眨眼 | Klee One · 圆体 |
| 💎 [TECH](themes/tech/) | 数据宇宙 | 六边形 | clip-path Boot 展开 | Inter · JetBrains Mono |
| 🥃 [VINTAGE](themes/vintage/) | 老上海 1930 | Art Deco 拱门 | 金光浮现 | Playfair Display · 宋体 |

## 交互模型

参考真实 Prezi 的 *"move in any order"* 设计：

- **默认 = 自由模式**：鼠标拖动平移、滚轮缩放，可以任意角度俯瞰整个画布
- **双击任意节点** → 立即切到演示模式，相机精准对位到该节点
- **演示中滚动鼠标** → 退回自由模式
- **Esc** → 鸟瞰整个画布
- **← →** → 演示模式下按顺序翻页

## 关键技术决策

工程上踩过几个真坑（都已沉淀到 SKILL.md）：

1. **动画必须放在 `.node` 内层**，不能放 `.step`。`.step` 是 impress 的定位容器，加 `transform` 会让所有节点叠到 (0,0)。
2. **`#flow-path` SVG 必须放视口固定层**（`position: fixed; width: 100vw; height: 100vh`），用 `getBoundingClientRect()` 每帧重绘。impress 的相机变换对 SVG 子元素不能简单复合。
3. **`#overview` 必须 `pointer-events: none`**。它是 scale=9 的最后 step，否则会盖住所有点击。
4. **panzoom 9.4 吞掉 dblclick 事件**。用 pointerdown/up 自检测双击。
5. **impress.js 内置 click 监听器** 会让单击 step 飞 1.4s。capture 阶段拦截。
6. **`impress().goto(stepEl, 0)`** —— 第二参数 0 是瞬移；不传会用默认 1.4s 飞行，与双击逻辑视觉上打架。

## 技术栈

- [impress.js 2.0](https://github.com/impress/impress.js) — 相机/路径动画引擎
- [panzoom 9.4](https://github.com/anvaka/panzoom) — 鼠标自由拖拽缩放
- [mmx-cli](https://github.com/MiniMax-AI/cli) (MiniMax) — 主题图片生成
- [Cowork](https://anthropic.com) AI 助手 — 整套生成的协作工具

## 项目结构

```
themes/                          # 8 套主题 demo
  kawaii/ | cyberpunk/ | ...    # 每套含 5 张图 + index.html + 共享依赖
  index.html                    # 画廊导航
  _themes-spec.md               # 主题规格文档
skills/
  prezi-impress-presentation/   # 可复用的 Cowork skill
    SKILL.md                    # 650 行：完整生成流程 + 8 套主题模板 + 17 条踩坑
README.md
.gitignore
```

## 用法

直接打开 `themes/index.html` 浏览所有主题，或单独打开任一 demo：

```
open themes/kawaii/index.html
```

每个 demo 是完整自包含的（HTML + impress.js + panzoom.min.js + 5 张图），可以拷贝到任何地方独立运行。

## 自定义新主题

参考 SKILL.md 中的 "Theme Packs" 章节。一个完整新主题需要：
1. 选定 5 个色板 token（bg / accent / accent2 / frame / body）
2. 选定字体栈（中英搭配）
3. 选定节点形状（CSS clip-path 或 border-radius）
4. 选定入场动画 keyframes（**记得放 .node 不放 .step**）
5. 选定连线风格（实/虚、单/双层、流动/静态）
6. 用 mmx-cli 按主题特定的 prompt suffix 生成 5 张图（hub + 4 chapters）

## License

MIT — 因为 [impress.js](https://github.com/impress/impress.js/blob/master/LICENSE) 也是 MIT。
