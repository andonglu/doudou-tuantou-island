# Kids Learning Art Spec V1.0 — 场景 / 人物 / 物品美术规范

> 本规范是「豆豆与团团岛」项目的统一视觉设计标准，源自 Kids Learning Design System V1.0
> （面向 6~12 岁儿童的 3D 世界自由探索式学习产品）。
> **与 `docs/food-nutrition-and-art-handoff.md` 的关系**：交接文档管「工程约束」（命名、体积、避让区、
> 禁改清单、发布流程），本文档管「视觉标准」（风格、色彩、造型、提示词、验收）。两者冲突时，
> **工程约束优先**——体积和避让区是硬限制，视觉风格在限制内实现。

---

## 0. 禁改清单（继承交接文档，任何重做都不得触碰）

- 豆豆 / 团团角色组件（`Girl` / `Dog` 等）与其叠加定位 CSS（`cqw` 坐标）。
- `src/game/world.ts` 坐标、`ISLES`、`HOTSPOTS`、碰撞范围。
- `html/` 目录（第三方版权图，不搬运、不提交）。
- 新增角色参考图只作**参考资产**存 `docs/art-reference/`，不进 `src/assets/`、不被运行时引用。

## 1. 整体设计定位

**核心理念：让孩子感觉自己进入了一个有趣、真实、温暖、可以自由探索的学习世界。**

| 目标 | 设计要求 |
|---|---|
| 趣味性 | 可爱、生动、有探索欲望 |
| 亲和力 | 温暖、柔和、没有距离感 |
| 认知性 | 信息清晰，知识点容易理解 |
| 一致性 | 所有场景、角色、图标风格统一 |

**风格定位：轻拟物、高品质 3D 卡通（premium stylized 3D cartoon）。**

- 3D 卡通造型，不是写实人物；物体保留真实世界的基本形状和结构。
- 表面材质细腻但不堆砌细节；光照柔和、阴影自然。
- 颜色明亮丰富，**避免荧光色和高饱和堆积**。
- **不要把一切玩具化**：苹果要看得出苹果的结构，椅子要有正确的椅腿和靠背，只在材质、比例、细节上卡通化。

### 1.1 与旧「软黏土」风格的差异（重做的依据）

| 维度 | 旧规范（软黏土 matte clay） | V1.0（轻拟物 3D 卡通） |
|---|---|---|
| 材质 | 完全哑光软陶，零高光 | 细腻材质 + **subtle highlights**，有轻微光泽但不塑料 |
| 细节 | 极简、近乎几何化 | 保留真实结构细节（苹果蒂凹陷、面包割纹、椅腿榫接关系） |
| 阴影 | 程序统一加的扁平接触阴影 | 自然柔和的接触阴影 + 环境光遮蔽感 |
| 色彩 | 暖色低饱和 | V1.0 色板（见 §2），pastel-inspired 但更明快 |
| 高光纪律 | 禁止一切高光点 | 允许**柔和大面积微高光**；仍禁止小圆点「塑料珠」高光 |

> 主岛 Canvas 已按 V1.0 整组重做（任务 G 完成）：`src/art/palette.ts` 把旧色统一映射到 §2 色板，
> `pigment.ts` 暗部混色改用深棕 `#594638`，`clay.ts` 去颗粒噪点（grain 置空）、柔化微高光与暖光，
> `island.ts` / `isles.ts` / `boat.ts` 整组换色；四座小岛新增树/灌木/花丛/海星装饰并升级地标
> （识字小屋加拱门与字牌、拼音加 á/ǎ 声调牌、英语 A/B/C 加木质牌面）。
> **几何布局与 `world.ts` 坐标、`ISLES`、`HOTSPOTS` 完全未动**；角色组件未动。

## 2. 色彩系统

### 2.1 品牌主色

| 名称 | 色值 | 用途 |
|---|---|---|
| Primary Blue | `#63B9E8` | 品牌主色 · 互动 · 导航 |
| Action Orange | `#FFAA55` | 重点操作 · 提示 · 奖励（**只做强调，不许满屏橙**） |
| Warm Cream | `#FFF5DF` | 背景 · 卡片 · 留白 |
| Nature Green | `#77C99A` | 正确反馈 · 自然 · 成长 |

### 2.2 辅助色

| 颜色 | 色值 | 使用场景 |
|---|---|---|
| 柔和粉 | `#F49AA5` | 表情、装饰 |
| 柔和紫 | `#A99AE8` | 想象、创意 |
| 天空蓝 | `#A8DDF3` | 场景背景 |
| 柔和黄 | `#FFD76B` | 星星、奖励 |
| 深棕 | `#594638` | 文字、轮廓（不用纯黑） |
| 浅灰蓝 | `#E9F2F5` | 辅助背景 |

### 2.3 占比参考（UI 与辅助视觉，不限制 3D 场景自然配色）

基础背景 45% · 品牌主色 25% · 自然辅助色 12% · 强调色 10% · 装饰辅助色 8%。

场景素材落地：天空/大面积背景用天空蓝→暖奶油渐变；草地/植物向 Nature Green 靠；
木质/土地向深棕的浅色调和靠；点缀（花、奖励、按钮）用橙/黄/粉，**单画面强调色面积 ≤10%**。

## 3. 人物设计规范（参考资产，暂不进运行时）

### 3.1 固定主角：一男一女

| 项目 | 男孩 Leo | 女孩 Mia |
|---|---|---|
| 年龄感 | 8 岁左右 | 8 岁左右 |
| 头身比 | 1:3.5 | 1:3.5 |
| 发型 | 深棕短发，圆刘海 | 深棕双丸子头 |
| 上装 | Primary Blue `#63B9E8` 圆领 T 恤 | Action Orange `#FFAA55` 背带裙 + 暖奶油内搭 |
| 下装/鞋 | 暖奶油短裤 + 白球鞋 | 白球鞋 + 奶油短袜 |
| 点缀 | 胸前柔和黄 `#FFD76B` 小星星 | 裙袋 Nature Green `#77C99A` 小叶子 |
| 五官 | 圆润明亮大眼、简鼻、自然嘴，肤色暖调 | 同左 |
| 材质 | 柔和细腻 3D 材质，微高光，无塑料感 | 同左 |

### 3.2 一致性铁律（AI 生成最容易翻车的地方）

1. 以 `docs/art-reference/character-boy-turnaround.png` / `character-girl-turnaround.png` 为唯一身份基准。
2. 三视图（正/侧/背）+ 固定服装配色 + 固定五官比例 + 固定材质灯光。
3. **表情动作可变，身份不可变**。每次生成都必须带三视图作 reference image。
4. 动作库（后续按需生成）：Idle / Walk / Run / Jump / Wave / Point / Think / Happy / Sad / Speak。

### 3.3 与现有豆豆/团团的关系

现有运行时角色（豆豆女孩 + 团团狗）**不动**。Leo/Mia 是产品未来 3D 化与英语玩法的角色基准；
若未来决定替换，需另开任务并同步改避让区，不在本规范范围内擅自执行。

## 4. 场景设计规范

### 4.1 风格与构图

- 统一 3D 卡通世界；结构真实、空间关系合理；主要物体辨识度高，装饰不喧宾夺主。
- 物品间留足探索空间，**场景不拥挤**；广角横幅中景深轻微、透视温和（约 35mm 等效，微俯视）。
- 光照：柔和全局光，主光来自**左上**，暖色自然阴影；天空用天空蓝→暖奶油渐变。

### 4.2 本项目三张横幅（工程约束继承交接文档）

| 场景 | 落盘路径 | 规格 | 人物避让区（必须留空地） |
|---|---|---|---|
| 厨房 | `src/assets/cook/clay-kitchen-scene.jpg` | 1400×365 JPG q85~90 ≤180KB | `x=830..1125, y=140..365` |
| 菜园 | `src/assets/garden/clay-garden-scene.jpg` | 同上 | `x=1090..1370, y=145..365` |
| 客厅 | `src/assets/pet/clay-living-scene.jpg` | 同上 | `x=590..900, y=145..365` |

- 左下角 `x=0..260, y=315..365` 叠文字标签，保持低对比度留白。
- **底图不画任何人物/动物**；避让区内只允许干净地板/草地/路面。
- 生成流程：4:1 高分辨率出图 → 按 1400/365 居中裁切 → LANCZOS 缩放 → JPG q85~90。
- 未来场景扩展（交接文档之外的英语学习场景）：Bedroom / Bathroom / School / Supermarket / Park / Hospital，
  规格与避让区届时按叠加组件另行定义。

### 4.3 可交互物品三态（程序实现，不进底图）

Normal 正常 / Hover 放大 1.03~1.08 + 柔和高亮 / Selected 明显高亮 + 轻微弹跳。
高亮不得遮挡物品本身；学习成功用星星粒子轻量反馈。**三态全部由代码/CSS 实现，禁止画进素材。**

## 5. 物品 / 图标设计规范

### 5.1 分类与风格

| 类型 | 风格 | 本项目对应 |
|---|---|---|
| 物品图标 | 3D 卡通 | `src/assets/food/{foodId}.webp`（48 张） |
| 学习图标 | 3D 卡通 | 狗饭 `dish-{recipeId}.webp`（6 张）、营养精灵（任务 D） |
| 功能/状态图标 | 简洁矢量 | 现有 SVG 组件，不重做 |
| 奖励图标 | 3D 卡通 | 星星/贝壳等，后续按需 |

**禁止混风格**：同一类别必须整组替换，不允许一半旧黏土一半新 3D 卡通。

### 5.2 食物图标规格（工程约束不变）

- 512×512 透明底 WebP，主体居中占宽 78%~84%，3/4 微俯视。
- 食物 ≤30KB / 狗饭 ≤35KB；q=85 起步，超标逐级降 q。
- **后处理管线（继承已验证经验）**：
  1. alpha 规整：`≤6 → 0`，`≥248 → 255`（消除全画布「雾」导致的体积膨胀）；
  2. alpha bbox 裁切 → 按 fill 比例居中 → LANCZOS 到 512；
  3. 接触阴影：轮廓底部带状 + 高斯模糊后**阈值归零**（防硬边矩形）；
  4. WebP `method=6` 逐级降 q 至达标。
- V1.0 材质调整：允许物体表面**柔和微高光**（左上大面积、低对比），仍禁止小圆点高光、噪点、粗黑描边。
- 结构准确性优先：芝麻=木勺盛白色小颗粒（不是蘑菇）、土豆土黄≠红薯橙红、猪瘦肉明显浅于牛肉、
  香菇褐色伞盖、狗饭统一奶白陶瓷圆碗+薄荷蓝条纹只换内容物。

## 6. 知识插画规范（未来英语学习模块）

- 主体必须是画面核心；知识点与标注有清晰空间对应；连接线短、直、准确；标注卡片统一样式。
- 人体知识：眼/牙/血液/肌肉/骨骼/肠道/皮肤按真实解剖位置标注，可用局部放大/半透明辅助，
  **不为可爱牺牲知识准确性**，也不画写实到吓人的解剖。
- **分工铁律：AI 只生成主体插画；文字、标签、连接线、按钮一律程序绘制**（防拼写错误、便于本地化与交互）。

## 7. UI 与动效（程序侧参考，本规范不直接改代码）

- 卡片圆角 16~24px、主按钮 12~18px、弹窗 20~28px、标签胶囊形；阴影柔和低对比、边框浅色细线。
- 字体：中文 Noto Sans SC；英文 Nunito / Baloo 2；重点单词 Nunito ExtraBold；正文 Regular。
  字号：页面标题 28~36 / 单词 32~44 / 卡片标题 20~24 / 正文 16~18 / 辅助 14~16。
- 动效：UI 150~250ms、卡片展开 200~350ms、奖励 400~800ms；避免闪烁与过度弹跳。

## 8. AI 生成提示词体系

### 8.1 生成顺序（每次都必须）

风格 → 素材类型 → 构图 → 色彩材质 → 质量要求与禁止事项。

### 8.2 全局风格提示词（Global Visual Style Prompt，所有任务前置）

```text
Premium-quality stylized 3D cartoon visuals for a children's English learning and
exploration platform (ages 6-12). Friendly, warm, playful, approachable.
Soft rounded shapes with believable real-world structure and proportions.
Smooth refined materials with subtle soft highlights (NOT glossy plastic).
Soft global illumination, light from upper-left, gentle warm contact shadows.
Rich but balanced pastel-inspired palette:
primary blue #63B9E8, action orange #FFAA55, warm cream #FFF5DF,
nature green #77C99A, soft pink #F49AA5, soft purple #A99AE8,
sky blue #A8DDF3, soft yellow #FFD76B, dark brown #594638 (text/outline only).
Clear silhouettes, consistent visual weight, commercial children's game polish.
NO neon colors, NO harsh shadows, NO thick black outlines, NO flat clipart,
NO speckles/dots/grain/noise, NO tiny round specular dots, NO random decorations,
NO distorted anatomy, NO text or watermarks.
```

### 8.3 分类附加提示词

| 素材 | 额外指定 |
|---|---|
| 人物 | 三视图 reference 必带；年龄/服装/动作/表情；身份不变 |
| 食物图标 | 真实结构（蒂/叶/割纹/纹理）、`background:transparent`、floating with NOTHING beneath（阴影后处理加）、1:1 |
| 场景横幅 | 4:1、微俯视 35mm、无人物无动物、避让区留空地、左下低对比度 |
| 知识插画 | 解剖/结构准确性、标注位置留白、不生成文字 |
| UI 图标 | 简洁矢量、统一线宽、透明底 |

### 8.4 工程注意

图片生成模型不负责最终文字排版；AI 出主体，程序出文字/标签/连接线/按钮，最后组合。

## 9. 资源管理与验收

### 9.1 目录约定（贴合现有工程，不另起 Assets/ 炉灶）

```
docs/art-reference/          # 视觉基准板、角色三视图、风格样张（参考资产，不进运行时）
src/assets/food/             # 食物 + 狗饭图标（运行时，imageRegistry 自动替换）
src/assets/{cook,garden,pet}/# 三张场景横幅
src/assets/nutrients/        # 营养精灵（任务 D，整组替换）
```

每个参考资产在 `docs/art-reference/README.md` 登记：资源 ID、用途、生成提示词摘要、审核等级。

### 9.2 验收标准

| 验收项 | 判断标准 |
|---|---|
| 风格一致性 | 统一轻拟物 3D 卡通，与基准板同族 |
| 角色一致性 | 与三视图身份一致（服装/五官/比例） |
| 色彩一致性 | 符合 §2 色板与占比 |
| 比例/结构 | 真实结构可辨认，不玩具化失真 |
| 材质质量 | 微高光柔和，无廉价塑料感、无噪点 |
| 构图 | 平衡清晰，避让区干净 |
| 儿童友好 | 亲切易懂，无吓人元素 |
| 教育准确性 | 知识内容正确（芝麻≠蘑菇等） |
| 技术可用性 | 尺寸/透明底/体积达标 |

审核分级：**A** 可直接用 / **B** 修改后可用 / **C** 重新生成。

## 10. 落地实施计划（四阶段）

| 阶段 | 内容 | 状态 |
|---|---|---|
| 1 视觉基准 | 基准板 + Leo/Mia 三视图 + 材质光照配色定稿 | 本轮执行 |
| 2 素材样张 | 3 张横幅重做 + 3 张食物图标样张（apple/milk/bread），**用户确认风格** | 本轮执行 |
| 3 整批重做 | 确认后 48 食物 + 6 狗饭整批按新规范重做（含营养精灵任务 D 决策） | 待确认 |
| 4 界面体系 | UI 组件/单词卡/对话界面/知识插画模板（英语学习模块启动时） | 未来 |

每批改动照旧：`npm test` + `npm run build` 全绿 → `public/sw.js` CACHE +1 → 显式 `git add` 具体路径 →
push 遇代理 TLS 错误清 `HTTP_PROXY/HTTPS_PROXY` 环境变量并 `git -c http.proxy= push origin main`。