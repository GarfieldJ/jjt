# Theme System Spec

每个主题是一组独立的视觉系统，包含 9 个维度：

| 维度 | 作用 |
|---|---|
| `colors` | bg / accent / accent2 / frame / body / muted 六色调 |
| `background` | 背景纹理/动效（grid / aurora / paper / scanlines / none） |
| `shape` | 节点形状（circle / hexagon / rounded-square / sketchy-blob / cat-head / square） |
| `border` | 节点边框（neon / dashed / sketch / minimal） |
| `font` | 字体栈（中英搭配） |
| `animations` | 入场 / 节点 / 转场 / 连线流动效果 |
| `links` | 连线风格（dashed / solid / sketchy / neon） |
| `imagePromptSuffix` | mmx 生成图片的固定风格后缀 |
| `topic` | 主题样本 topic |

---

## 1. KAWAII · 甜品时光

| 维度 | 值 |
|---|---|
| colors | bg `#fff0f7` · accent `#ff8fb1` · accent2 `#ffd166` · frame `#ffd1dc` · body `#5d3954` |
| background | 飘浮的心、星星、奶油色软光斑 |
| shape | rounded rectangle radius 60px（圆滚滚不全圆） |
| border | 4px 双层（白内圈 + accent 外圈） |
| font | `Quicksand` + `M PLUS Rounded 1c` |
| animations | 入场 bouncy（overshoot cubic-bezier）；节点轻摆 (wiggle)；hover 蹦跳；闪闪粒子 |
| links | 粉色虚线 + 心形 marker，柔和发光 |
| imagePromptSuffix | "kawaii cute pastel illustration, pink and cream, sparkles, soft rounded forms, sticker art" |
| topic | 周末甜品烘焙日记 |

## 2. CYBERPUNK · 2099 夜城

| 维度 | 值 |
|---|---|
| colors | bg `#060010` · accent `#ff007a` · accent2 `#00ffff` · frame `#6e00ff` · body `#e0e6ff` |
| background | 扫描线 + 微噪点 + 远景霓虹涂鸦 |
| shape | hexagon (clip-path polygon, 切角八边形) |
| border | hard neon stroke + chromatic offset (RGB 错位) |
| font | `Orbitron` + `Major Mono Display` + 等宽中文 |
| animations | 入场 glitch wipe；节点 RGB 抖动；hover 强化辉光；连线高速流动 |
| links | 双层霓虹 + 极快 dash flow（1.2s/圈）+ 三角箭头 |
| imagePromptSuffix | "cyberpunk neon-noir cinematic, hot pink and cyan neon, rain-soaked streets, blade runner atmosphere" |
| topic | 2099 夜城档案 |

## 3. HAND-DRAWN · 旅行手账

| 维度 | 值 |
|---|---|
| colors | bg `#f5e8d0` · accent `#2a2418` · accent2 `#c89b6e` · frame `#c1572b` · body `#3a3022` |
| background | SVG noise 纸张纹理 + 边缘暗角 + 偶尔的咖啡渍 |
| shape | sketchy blob (SVG path 不规则圆) |
| border | hand-drawn 不规则虚线 + 轻微抖动 |
| font | `Caveat` + `Ma Shan Zheng`（手写中文）|
| animations | 入场 ink-bleed（radial scale + blur）；节点偶尔轻摆（页面晃动感）|
| links | 虚线，长短随机；笔触感 marker，类似铅笔涂画 |
| imagePromptSuffix | "hand drawn pen and ink with watercolor wash, sketchnote, casual loose lines, cream paper" |
| topic | 一周旅行手账 |

## 4. FORMAL · Q3 业务回顾

| 维度 | 值 |
|---|---|
| colors | bg `#0e1a2b` · accent `#5b8def` · accent2 `#a3c1ff` · frame `#1f3257` · body `#e8edf5` |
| background | 极简 — 单层非常轻微的渐变，不抢戏 |
| shape | rounded square radius 12px（稳重） |
| border | 1px 细边，无 glow |
| font | `IBM Plex Sans` + `Inter` + `Noto Sans SC` |
| animations | 仅 fade，全局保守，无弹跳无闪烁 |
| links | 单层细实线（1.5px） + 简洁箭头 |
| imagePromptSuffix | "professional corporate infographic, navy and white, abstract data visualization, minimalist" |
| topic | Q3 业务回顾 |

---

## 拓展主题（后续可扩）

- **ANIME**（动漫/吉卜力风）：watercolor 滤镜，云雾飘动，圆形带光晕
- **CATS**（猫猫风）：clip-path 猫头剪影（含两个三角耳朵），cream 暖色，肉垫装饰
- **VINTAGE**（老上海）：sepia + 金色，方形带 art deco 边角装饰
- **MINIMAL**（极简黑白）：纯文字驱动，方形 hairline 边，无图无装饰
- **NATURE**（自然森林）：有机叶子边框，绿色渐变
- **FILM**（电影海报）：letterbox 黑边，戏剧光照

---

## 一键切换

skill 中文档化 ThemePack 接口，未来生成新 deck 只需改主题 token 即可换装：

```js
// theme-pack.js
const PACKS = {
  kawaii:    { ... },
  cyberpunk: { ... },
  // ...
};
applyTheme('kawaii');
```

切换不重新生成图片——但配图风格会与主题不匹配。建议每个 deck 保留对应主题的图，用主题切换换 CSS 即可对比视觉。
