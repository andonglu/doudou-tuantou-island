# 美术资源规范化重做 · 执行提示词（基于 V2.0 视觉规范 + 产品总体规范 V1.0）

> 使用方法：在另一台设备上 `git pull origin main` 后，把下方分隔线内的全部内容作为提示词发给该设备的 AI 编程助手。
> 该任务要求执行设备具备 AI 生图能力（如 ImageGen，可传入参考图），本地需有 Python（PIL/numpy）或 ffmpeg 做后处理。
> 本提示词取代旧版 `docs/art-rework-v1-prompt.md`（已删除），不再采用 V1.0 的 3D 轻拟物方向。

---

你接手「豆豆与团团岛」仓库（`https://github.com/andonglu/doudou-tuantou-island.git`），任务是把本仓库此前后续提交（`81b6328`、`998d1f5` 等）里产出的、**仍是旧「3D 软黏土渲染 / 软陶渐变矢量」风格的美术资源**，按项目**现行基线规范 V2.0（精致手绘卡通 2D）**统一重做，并满足产品总体规范的交付、留档、元数据与验收要求。

## 一、开工前必读与规范优先级（不读完不准动手）

1. 先执行 `git pull origin main`，确认本地已包含提交 `88fadae`（新增两份规范文档）及合并提交 `32cc5ec`。若远程已有更新，以最新代码为准并先妥善处理冲突。
2. 完整阅读以下文件：
   - **`docs/儿童英语浏览器 2D 探索游戏视觉与地图设计规范.md`（Visual & World Design Specification V2.0，视觉与地图最高视觉基准）**——重点读：§0.1/0.2 原则与优先级、§1.2/1.3/1.4 画风与风格边界、§2 色彩系统、§7 学习物品、§11 UI、§12 AI 素材生成（三级提示词、12.5 后处理、12.6 Approved Style References）、§14 资源格式、§15 命名与元数据、§16 验收标准与 C 级否决项、§18 AI 使用规则、§19 替代关系、附录 A/C。
   - **`docs/儿童英语探索游戏_产品总体设计与专项规范_V1.0.md`（产品总体与专项规范）**——重点读：§0.2 规范优先级、§04 交互与 UI、§06 UI/UX、§07 角色与 NPC、§13 资产制作与交付通用规范（交付包、AI 生成留档、状态流）、§14.2/14.4 变更流程与 AI 编程助手规则。
   - 现有工程实现参考（只读为主）：`src/art/iso/tokens.ts`、`src/art/iso/paint.ts`（看暖棕墨线与线宽约定）、`src/components/food/imageRegistry.ts`、`src/components/food/FoodIcon.tsx`、`PetDishIcon.tsx`、`NutrientSprite.tsx`、`docs/food-nutrition-and-art-handoff.md`（**只继承其工程硬约束与红线**：文件自动替换机制、尺寸体积、人物避让区、版权红线、科普红线；其中 §2 的「软黏土」视觉规范已失效）。
3. **替代关系与优先级铁律**：
   - V2.0 明确**替代**旧 3D 视觉规范 V1.0（`docs/kids-learning-art-spec-v1.md` 及交接文档 §2 的软黏土视觉要求）。**禁止**把旧 V1.0 的「轻拟物 3D、subtle 3D highlights、style-board.jpg 3D 基准板」当作本次视觉目标。
   - 发生冲突时严格按优先级裁决：①儿童安全/教育内容与物体结构准确性 → ②游戏可读性、可操作性、交互与无障碍 → ③V2.0 全局风格与技术规则 → ④局部艺术表现。工程规格（文件名、体积、避让区）在不违背上述 1~3 条时继续执行。
   - 按产品规范 §14.4 与 V2.0 §18.1：**遇到无法裁决的规范冲突，停下来报告冲突与影响，不要自行选一个版本覆盖另一个**，也不要借机重建项目、替换技术栈（本项目用 React + Zustand + Canvas 2D 等距渲染，**不要引入 Phaser/Tiled**）。

## 二、目标画风与参考锚点（和上一版 3D 方案的本质区别）

1. **统一画风：精致手绘卡通 2D（Polished Hand-painted Cartoon）**，与项目现有等距地图资产同族：
   - 清楚、统一粗细的手绘轮廓：使用暖棕/深棕系（参考 `#594638` 系，参照 `src/art/iso/paint.ts` 的 `LINE_W`/`INK` 视觉比例），**不用纯黑粗描边**，同一批资产描边粗细一致，内部结构线更淡。
   - 左上主光（upper-left），明暗用**色块分层 + 少量柔化过渡**塑造体积，配暖棕色柔和投影（偏右下）；**禁止 3D 渲染质感、塑料/镜面高光、小圆点高光、大面积油腻径向渐变、扁平 generic clipart、像素风**。
   - 适量笔触纹理但不堆噪点/颗粒；轮廓清晰、剪影可读（§16.1），细节不喧宾夺主。
   - 色板对齐 V2.0 §2.1 品牌基础色（即 `src/art/iso/tokens.ts` 的 `C`）：primary `#63B9E8`、action `#FFAA55`（只做重点强调）、cream `#FFF5DF`（卡片/背景底）、success `#77C99A`、pink `#F49AA5`、purple `#A99AE8`、sky `#A8DDF3`、yellow `#FFD76B`、text `#594638`（文字与深色图形）、surface-muted `#E9F2F5`；文字用深棕 `#594638` 不用纯黑。
2. **只读的 Approved Style References（本次生图必带的参考图）**：
   - 学习物品基准：`src/assets/iso/i-apple.webp`、`i-bread.webp`、`i-milk.webp`、`i-book.webp`、`i-cup.webp`、`i-pencil.webp`、`i-chair.webp`（现有 7 张手绘学习物品，直接决定本次物品线条、笔触、明暗与色温）。
   - 环境/道具基准：`src/assets/iso/p-tree.webp`、`p-bush.webp`、`p-bench.webp`、`p-nutrition.webp`、`p-match3.webp`；建筑参考 `src/assets/iso/b-school.webp`、`b-bakery.webp`。
   - 先运行/用浏览器打开 `design/iso/asset-review.html`（或直接查看上述 webp）核对这批参考资产的真实视觉效果。**不要拿 `docs/art-reference/style-board.jpg` 或 `docs/art-reference/samples/` 下三张旧 3D 样张当生图参考**（它们是已废弃的 3D 方向）。
3. **视角边界（重要，防止把知识图和 UI 图标画坏）**：
   - 本次重做的 `src/assets/food/*.webp` 是**弹窗 UI 内的食物/狗饭图鉴与课堂图标**（通过 `FoodIcon`/`PetDishIcon` 以 DOM `<img>` 展示），**不是放进 Tilemap 的地图物件**，因此不强求 2:1 菱形底座或等距地面锚点；采用整组统一的微俯视 3/4 视角（或统一正面偏 3/4），但线条、色块、笔触、光向和阴影必须与上述手绘参考图同族。
   - 人体/营养关系/物理小实验等**知识示意 SVG 插画**属于 UI 内程序绘制图形，优先保证知识准确与可读性（V2.0 §0.2 优先级 1~2 高于等距投影规则），不要强行把心脏/血管/火苗/人体画成等距视角。

## 三、硬性红线（任何一条违反即判 C 返工）

1. **禁改角色与地图逻辑**：
   - 不改 `src/components/Girl.tsx`、`Dog.tsx`、`characters.test.ts`、`src/assets/actions/`、`src/assets/doudou.png`、`tuantuan.png`、`src/game/world.ts`、`ISLES`、`HOTSPOTS`、碰撞与寻路（`src/game/pathfinding.ts`）。
   - **不改等距地图本体**：不动 `src/assets/iso/`、`src/art/iso/`、`src/game/maps/`、`src/components/TownScene.tsx`、`src/App.tsx` 的主岛挂载关系。`src/assets/iso/` 的文件**只准读取作参考，不准覆盖或删除**。
   - 旧主岛静态背景 `src/assets/island-world.webp` 与 `Scene.tsx`/`SceneArt.tsx` 合并后已不再由 `App.tsx` 挂载：不要重做它们，也不要顺手删除，在最终汇报中列为待负责人确认的遗留项。
2. **版权与仓库卫生**：
   - `html/` 目录（第三方版权网页图）绝不复制进游戏、绝不提交；`sunlogin_service_backup.reg`、`key/`、`key.zip`、`certs/` 绝不提交。**严禁 `git add .` / `git add -A`**，每次显式 `git add` 具体文件或目录路径。临时原图、对照图、调试脚本放临时目录或用完删除（AI 原图如需留档，放仓库外或按负责人指定目录，不往 `src/` 塞几 MB 原图）。
3. **食物 vs 精灵五官规则**：食物单品与狗饭成品图标**不画五官、不画手脚、不画卡通笑脸**（鱼可保留自然小鱼眼结构）；只有营养小精灵允许有五官且整组统一。
4. **文字与交互程序负责**（V2.0 §0.1 原则 4、§7.3、§12.1）：所有中文、英文单词、字母、数字、标签、按钮、选中/悬停高亮、引线与连接线由代码/CSS/SVG 程序绘制；位图素材内禁止文字、伪文字、logo、水印、包装品牌字（牛奶盒只画蓝白波浪纹，橄榄油标签留空白）。选中高亮（如缩放 1.05、外发光、高亮描边）继续由 CSS/组件实现，不画进 webp。
5. **科普与教学准确红线**：
   - 不改 `foods.ts` 营养数值、`nutrients.ts` 阈值、`levelForAmount`、UI 三档 `levelLabel`；不写「吃 XX 治病」类绝对化文案。
   - 不改任何 `public/audio/*.mp3`、`voiceTexts.ts`、`voice-items.json` 及 manifest（保证语音测试通过）。
   - 物品结构必须准确（V2.0 §16.6 学习物品结构错误直接判 C）：苹果≠番茄（苹果高圆+斜柄+绿叶；番茄扁圆+五角星萼片）、`sesame` 芝麻=木勺或浅碟盛白色小颗粒（不是蘑菇）、`mushroom`=褐色伞盖香菇、`potato` 土黄≠`sweet-potato` 橙红、`pork-lean` 颜色明显浅于 `beef`、红薯切开露橙黄瓤、豆腐嫩白方块等。

## 四、具体执行范围与任务（严格限定在以下范围）

### 任务 1（P0）：`src/assets/food/` 54 张图标整批重做（3D 软黏土 → 2D 精致手绘卡通）

- **整组替换**：覆盖 `src/assets/food/` 下现有 **54 个同名 `.webp`**（48 个食物 id 以 `src/game/nutrition/foods.ts` 的 `FOODS` 为准；6 个狗饭 `dish-{recipeId}` 以 `src/game/petFood.ts` 的 `PET_RECIPES` 为准）。先列出目录文件并核对与代码 id 完全一致；保持文件名与数量不变，利用 `imageRegistry.ts` 自动替换，业务组件零改动。同一批必须同一画风、同一线宽、同一光向、同一尺寸感，**禁止半新半旧**。
- **6 张狗饭一致性**：`dish-*` 全部使用**同一种奶白色圆碗 + 外壁薄荷蓝条纹**，只换碗内食物内容（蛤蜊玉米汤 / 鸡肉胡萝卜粥 / 牛肉红薯拌饭 / 鱼肉蒸蛋羹 / 牛肉白菜小丸子 / 鸡蛋豆腐羹，配料对照交接文档任务 C），3/4 视角看清碗里内容。
- **生图提示词（严格按 V2.0 §12.2 三级结构）**：
  - Level 1：完整带上 V2.0 §12.2 的 Global Art Style Prompt，但对纯 UI 物品图标明确注明 `used as a UI item icon inside modal cards, consistent slight 3/4 view (no ground diamond tile needed)`，并保留 `AVOID: 3D render appearance, pixel art, flat generic clipart, excessive gradients, neon colors, watermarks, labels and typography`。
  - Level 2：食物/厨房餐桌主题语境（暖奶油/自然清新背景氛围描述，但输出必须透明底）。
  - Level 3：按规范模板逐项填 `ASSET TYPE: Learning Object / Food Icon`、`ASSET NAME`、`PURPOSE`、`SHAPE AND STRUCTURE`（具体食物真实结构与细节）、`COMPOSITION`（full object visible, centered, generous margin）、`LIGHTING: upper-left`、`MATERIAL: hand-painted cartoon surface, subtle brush texture, clean consistent warm-brown outline`、`BACKGROUND: transparent`、`OUTPUT: 512x512 WebP with alpha`、`REFERENCE: [附上 src/assets/iso/i-apple.webp 等已批准参考图]`、`ACCURACY`（该食物易混淆结构约束 + `no face, no eyes, no mouth, no limbs` + 接触阴影留空后期加或仅保留极淡底部接触影）。
  - 每张图把完整 prompt、模型/工具名、生成日期、关键参数保存到留档 JSON（见任务 5 元数据），不得只改图不留档。
- **后处理（复用/改造 `scripts/iso-assets.py` 的 clean_alpha / tight_box 思路，为食物图标写独立脚本，不改 `iso-assets.py` 以免误伤地图资产）**：
  1. 透明通道检查与残底清理：参考 `iso-assets.py` 的 `clean_alpha`（如 `alpha<=26` 归零并线性重映射，或先验证阈值不啃掉浅色食物如馒头/豆腐/牛奶的抗锯齿边；处理后放大检查边缘**无白晕、无灰雾、无黑边、无方形鬼影**——边缘严重污染是 §16.6 判 C 项）。
  2. alpha bbox 紧裁切 → 按目标画布比例居中（主体占 512×512 画布宽度约 **76%~84%**，整组统一 fill）→ LANCZOS 缩放至 **512×512**。
  3. 底部接触表现：优先让生图本身或后处理生成**极柔和暖棕色（`#594638` 低透明度）底部接触影**，模糊后阈值清理外圈残雾，确保透明底干净；也可不加阴影保持纯图标悬浮，但整组 54 张规则必须统一。
  4. WebP `method=6` 压缩，从 `q=88` 起逐级降 q，兼顾手绘笔触清晰度（V2.0 §14.2：不要为了压缩率牺牲透明边缘质量或手绘细节）与体积上限：**食物单张 ≤30KB、狗饭单张 ≤35KB**。
- **批次自检**：先做 **3 张代表性样张**（建议 `apple` 直接对比参考 `i-apple.webp`、`sesame` 防结构错误、`dish-clam-corn-soup` 验证碗具一致性）与参考图并排检查画风同族后，再批量生成剩余 51 张（避免 V2.0 §18.2 所说的风格漂移后批量返工）。全部完成后生成一张 6×9 拼贴对照图目检，并缩到 64px 检查辨识度，确认后删除临时对照图。

### 任务 2（P0/P1）：营养与身体知识 SVG 配图改为 V2.0 手绘语言

以下文件目前注释和样式写着「软陶风」、使用大量球体径向渐变和旧 3D 色值，请在**不改变组件 props 接口、点击/跳转回调、viewBox、关键 DOM/class 名和测试断言**的前提下重做视觉：

- `src/components/food/BodyModel.tsx`、`src/components/food/BodyPartIcon.tsx`
  - 身体部位示意（teeth/muscle/gut/eye/blood/bone/skin）：解剖位置准确（优先级 1），引线短直、互不交叉、胶囊标签不挡五官；保留现有 `CALLOUTS` 避让机制。
  - 视觉去「软陶球体渐变」：改为**色块分层 + 统一暖棕描边（`#594638` 半透明系）+ 左上亮部色块 + 柔和暖棕阴影**，色板取 V2.0 §2.1，收敛高饱和大红/大蓝。标注文字与连线继续 SVG/DOM 程序绘制。
- `src/components/food/NutrientCompareArt.tsx`、`src/components/food/NutrientFlowDiagram.tsx`
  - 保留「食物 → 营养精灵 → 身体部位」流动粒子动画与 `onOpenNutrient` 回调；曲线连接线用 SVG 画，文字程序排版。
  - 将旧高饱和色（如 `#F25555` 等）与重渐变替换为 V2.0 §2.1 色板与同色系浅深阶；适配任务 1 替换后的 `<img>` 食物图标尺寸不溢出、不变形。

### 任务 3（P1）：剧情小课堂与消消乐的 UI 视觉对齐（不碰地图投影）

- `src/components/nutrition/lesson/LessonStage.tsx`（必要时连带 `LessonMap.tsx`、`LessonPlayer.tsx` 少量内联 SVG 和 `src/styles.css` 中 `lp-*` 规则）：
  - 不改 `lessonSim.ts`、课程数据 `lessons.ts`、step 状态机、按钮交互 class/data 属性与文案；不改语音触发逻辑。
  - 课堂内嵌 SVG 插画（小火车、火苗实验、砖块塔、血管管道红细胞/氧气泡、泡泡雨、彩虹餐盘、奖章等）目前偏扁平矢量或旧软陶渐变：按 V2.0 §1.3 和 §11「UI 与游戏地图使用相同色彩和手绘语言」，为内嵌插画补统一暖棕细轮廓、色块分层与左上光方向（UI 简单图标 SVG 可保持简洁，但整组风格要统一），色板换为 §2.1。
  - 检查所有嵌入 `<FoodIcon>` 的新 2D 手绘图标在托盘、收集槽、泡泡等容器里居中对齐、不撑破按钮。
- `src/components/MatchModal.tsx` 与 `src/styles.css` 的 `.match-*` 段：
  - **保留全部交换、下落、消除爆点、光环、小星星飞散动画及 `matchView.ts` 逻辑不动**。
  - 把 `.match-board-stage`、`.match-tile-card`、HUD 胶囊的旧软陶厚重阴影与 `#ffd24d`/`#f0851a` 大面积高饱和铺色，调整为 V2.0 §11 卡片语言：奶油 `#FFF5DF` 底、细暖棕边框或浅色边框、柔和低对比阴影，action `#FFAA55` 只用于选中/重点按钮点缀，primary `#63B9E8` 用于交互反馈，success `#77C99A` 用于正确/达成反馈，文字深棕 `#594638`。交互三态（Normal / Hover 轻放大 / Selected 高亮）保持程序 CSS 实现（V2.0 §4.3 精神/交接 §4.3）。

### 任务 4（P2，可选但默认推荐做决策记录）：9 个营养小精灵与顶部 JPG 横幅

- **营养小精灵**：`src/assets/nutrients/` 目前不存在，全部走 `NutrientSprite.tsx` 内置 SVG。若决定整组升级（9 个 id：`carbs, protein, fat, vitaminC, vitaminA, calcium, iron, vitaminD, fiber`），必须 9 个一次整组按同一手绘素体+同一五官模板生成（表情可爱、色板对齐 §2.1），胸口徽章字母/符号建议程序叠加或生成后核对无误，512×512 透明 WebP 单张 ≤35KB，放 `src/assets/nutrients/{id}.webp` 自动生效；若不做，明确保持现有 SVG 并在汇报和文档里写明原因，不留半 SVG 半位图状态。
- **旧 3D 软黏土场景横幅**：`src/assets/match/doudou-tuantuan-match-scene.jpg`（本次本地改过的消消乐横幅）以及厨房/菜园/客厅 `clay-kitchen-scene.jpg` / `clay-garden-scene.jpg` / `clay-living-scene.jpg` 目前仍是 3D 软陶渲染图。按 V2.0 §1.3 它们与手绘世界存在风格差，但属于弹窗装饰横幅而非地图本体，**本批默认不阻塞主线**：若你时间与生图额度允许，可按 V2.0 §12.4 手绘横幅思路重绘（输出严格裁成 **1400×365 JPG q85~90 ≤180KB**、无人物无动物、文字区留低对比、人物避让区按交接文档留空：`厨房 x830..1125,y140..365`、`菜园 x1090..1370,y145..365`、`客厅 x590..900,y145..365`），覆盖同名文件；不做则列入遗留清单由负责人排期。

## 五、规范文档同步、资产元数据与状态登记（产品规范 §13、§14.2 强制要求）

「不得只改代码而不更新已失效的规范」。完成代码与图片修改后，必须同步做以下文档与元数据工作：

1. **标记旧规范失效**（不删除历史文件，只加清晰归档声明）：
   - 在 `docs/kids-learning-art-spec-v1.md` 文件顶部标题下方插入引用块说明：本文 V1.0 3D 视觉方向已被《儿童英语浏览器 2D 探索游戏视觉与地图设计规范》V2.0（`docs/儿童英语浏览器 2D 探索游戏视觉与地图设计规范.md`）正式替代，视觉与 AI 生图一律以 V2.0 为准，本文仅作历史归档。
   - 在 `docs/food-nutrition-and-art-handoff.md` 顶部加同样说明（其 §2 软黏土视觉与「重做 3D 图标」任务描述已被 V2.0 取代；尺寸、体积、避让区、版权与科普红线在符合 V2.0 前提下继续有效）。
2. **更新 `docs/art-reference/README.md`**：把 3D `style-board.jpg`、`samples/apple.webp`、`milk.webp`、`bread.webp` 及 Leo/Mia 3D 三视图的审核/状态标注为 `deprecated`（说明被 V2.0 替代，**不再作为视觉参考**），防止后续 AI 误拿 3D 参考图生图；同时登记本批新参考关系（以 `src/assets/iso/i-*.webp` 等为 Approved Style References）。
3. **建立/更新资产元数据登记文件** `docs/asset-registry.md`（如已存在则更新，不存在则新建）：
   - 为本次重做的每个资产（或按 54 图标逐条/分组清晰列出，54 张图每张单独一行记录 `assetId` 和 `prompt` 留档路径/摘要）记录 V2.0 §15.3 字段：`assetId`、`name`、`category`（如 `objects/food`、`ui/illustrations`）、`file`（实际仓库相对路径）、`format`（webp/svg）、`canvasSize`、`anchor`（UI 居中，说明不适用地图锚点）、`projection`（UI 3/4 视角或正面示意，非 Tilemap）、`lightDirection`（`upper-left`）、`collision`（UI 组件点击区，程序控制）、`source`（生成工具/模型或代码绘制）、`prompt`（生成提示词全文存放到 `design/prompts/art-v2-rework-prompts.json` 之类的留档文件中，这里写路径或摘要）、`license`（项目自生成/商用条款说明）、`version`（如 `v02`）、`status`（流程按产品规范 §13.4：`planned → generating → review → approved → integrated`）。
   - **状态纪律**：刚生成未截图核验的标 `review`；只有完成第 12.5 节 9 项检查（Alpha、边缘、透视/方向、光向、比例、与批准参考对比、结构准确、尺寸格式压缩、命名与元数据登记）且 `npm test`/`npm run build` 通过后才改为 `approved`；并在交付说明中注明正式提交属于项目负责人批准集成。

## 六、验证、缓存与提交推送流程

1. **PWA 缓存 +1**：把 `public/sw.js` 第 1 行 `const CACHE = 'doudou-island-v20'`（若上游已调高则取当前值）的数字 +1（例如改为 `'doudou-island-v21'`），只改这一行。
2. **自动化测试与构建（必须全绿，禁止改断言凑绿）**：
   - `npm test`：当前基线 36 个测试文件 / 246 个测试全过。重点确认 `characters.test.ts`（角色没动）、`voice.test.ts`（语音没动）、`foodIcons.test.ts`、`lessonSim.test.ts`、营养 store/legacySave 测试以及全部 `src/game/maps/`、`src/art/iso/` 测试通过。
   - `npm run build`（含 `tsc --noEmit` 与 vite build）通过。
   - 脚本检查 `src/assets/food/` 恰好 54 个文件、全部 512×512 带透明通道、食物 ≤30KB、狗饭 ≤35KB，且 `src/assets/iso/` 未被本次提交改动（可用 `git diff --name-only origin/main -- src/assets/iso` 自检为空）。
3. **浏览器实测截图（有浏览器/无头 Edge 或 Chrome 环境就必须做）**：
   - 桌面 1280px 与手机 390px 两种视口检查：食物探索馆网格（5 列或自适应）图标大小一致、无白边方框、64px 下苹果/番茄/芝麻可区分；点开详情大图清晰；身体小剧场引线不交叉不挡五官、点击部位正常；健康餐厅/小课堂前几步能正常进行且新图标不溢出；消消乐能正常选中、交换和消除；`document.documentElement.scrollWidth <= window.innerWidth` 无横向滚动。
   - 截图、对照拼图、临时 Python/Node 脚本用完删除，不要留在 git 工作区里提交。
4. **提交前同步与显式暂存**：
   - 先 `git pull --no-rebase origin main`，如有冲突在不回退他人地图与功能的前提下合并。
   - 拆小提交，**显式 `git add` 具体路径**（绝不 `git add .`），例如：
     1) `assets(food): 54 张食物与狗饭图标按 V2.0 精致手绘 2D 规范整批重做`（加 `src/assets/food/*.webp` 与提示词留档 JSON）
     2) `art(nutrition): 身体/营养配图与课堂、消消乐 UI 对齐 V2.0 色板和手绘轮廓语言`（加修改的具体 tsx 与 `src/styles.css`）
     3) `docs(art): 归档旧 V1.0 3D 视觉规范并登记 V2.0 资产元数据`（加规范归档说明、`docs/art-reference/README.md`、`docs/asset-registry.md`、`public/sw.js`）
   - 推送 `git push origin main`。若遇代理 TLS/handshake 报错，不修改全局 git 配置，仅对当次命令绕开代理和环境变量执行：
     `HTTP_PROXY= HTTPS_PROXY= http_proxy= https_proxy= git -c http.proxy= push origin main`
5. **最终汇报格式**：
   - 规范冲突与处理记录（若中途遇到冲突需停下报告的点，以及你已按优先级处理的项）
   - 重做的资产数量与路径清单、修改的代码文件清单、更新的文档清单、`sw.js` 新版本号
   - `npm test`、`npm run build` 结果与体积极值（最大/最小 KB）
   - 按 V2.0 §16.6 给出本批资产自评等级（A/B/C）及理由
   - 遗留项（旧 `Scene.tsx`/`island-world.webp` 不再挂载的处理决策、未重绘的 3D 场景横幅清单、营养精灵是否整组重做等），供负责人决策，不擅自扩大范围。
