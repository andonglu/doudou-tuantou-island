# 美食营养王国与后续美术资源交接文档（给其他 AI 工具）

> **⚠️ 画风部分已归档（2026-12-31）**：本文档的「工程约束」（命名、体积、避让区、禁改清单、发布流程）**继续有效**；
> 但其中涉及画风、配色、渐变、3D 质感的描述**已被 V2.0 取代**，现行视觉基线见 **`docs/art-rework-v2-prompt.md`**。

本文档用于交接给后续接手本仓库的 AI 编程工具 / 生图工具。目标是：**在不破坏现有玩法、存档、角色设计和离线语音的前提下，继续扩充食物营养内容与美术资源。**

请先完整读完第 0、1、2 节再动手，尤其是「不要改什么」和「人物避让区」。

---

## 0. 硬性约束（不要违反）

1. **人物和宠物形象不改**：
   - 不要修改 `src/components/Girl.tsx`、`src/components/Dog.tsx`、`src/components/characters.test.ts`、`src/assets/actions/` 下的角色动作帧、`src/assets/doudou.png`、`src/assets/tuantuan.png`。
   - 场景图里**一律不要画豆豆、团团或任何人物立绘**。游戏会在前端用 DOM 叠加真实的 `<Girl />` 和 `<Dog outfit={...} />` 组件（`Girl.tsx` / `Dog.tsx` 负责渲染，还会自动带上孩子给团团换的围巾/蝴蝶结/斗篷等 outfit）。背景里画死了人物会出现“两个豆豆”“两只狗”，而且狗的造型会和游戏内的团团不一致。
2. **版权红线**：
   - `html/完善食物知识.html` 及其 `_files` 里的配图是 ChatGPT 联网搜来的第三方网站图片（ArtStation、rawpixel、Fiverr 等，部分带水印/品牌字标），**绝对不要直接复制进游戏或提交进仓库**。它们仅可在本地参考风格。
   - `design/reference/clay-style-1.jpg` ~ `clay-style-3.jpg` 是用户提供的三张场景风格参考拼图（厨房+菜园+客厅各拼在一张里）。只用来给生图模型做风格参考，不要直接把参考图裁切当游戏资源发版。
3. **营养科普表述红线**：
   - 所有营养素缺乏统一表述为「长期摄入不足 / 长期缺乏**可能**出现……」「增加……的可能性」，禁止写「吃 XX 治 XX 病」「缺铁只要吃菠菜」之类绝对化或替代医疗的句子。
   - 给孩子看的界面只显示「含量丰富 / 含有 / 少量」三档（`levelLabel`），不要堆卡路里或毫克数字。每 100 克参考数值只存在于数据文件与家长中心。
   - 新增食物营养素含量要参考《中国食物成分表》、中国营养学会《中国居民膳食指南（2022）》、USDA FoodData Central、WHO Healthy Diet；**每 100 克参考数值（amount）填好后，高/中/低等级由 `levelForAmount` 按 `nutrients.ts` 的阈值自动计算**，不要在 UI 或数据里手写 level 字符串。
   - 代码里 `content.ts` / `petFood.ts` 的人类营养知识与**狗饭分开**：狗饭只用对狗安全的食材；巧克力、葡萄、洋葱、夏威夷果绝不能写进 `PET_RECIPES`。

---

## 1. 当前已完成内容与代码地图

本次已经提交上线的内容（存档版本 `SAVE_VERSION = 5`）：

- 主岛新热点：`Scene.tsx` 中 `{ id: 'nutrition', label: '营养王国', modal: 'nutrition' }`（位于菜园/金币宝箱附近），打开 `src/components/nutrition/NutritionHubModal.tsx`。
- 一个 Hub 弹窗内含 5 个子标签：
  - `FoodExplorer.tsx`：食物探索馆（图鉴 + 分类小游戏，30 种食物 × 8 大类）。
  - `NutrientLab.tsx`：营养元素实验室（9 种营养小精灵 + 作用/长期缺乏 + 对比小动画 + 食物反向跳转）。
  - `BodyHealth.tsx`：身体健康小剧场（7 个身体部位 + 选 3 样友好食物任务）。
  - `HealthyMeal.tsx`：健康餐厅（9 个早/午/晚餐盘搭配任务，`meal.ts` 按餐盘结构评价）。
  - `NutritionQuiz.tsx`：营养侦探（情境选择题，每局 5 题，记录错题精灵）。
- 菜园 → 食材库 → 狗饭厨房 → 喂团团闭环：
  - `garden.ts` 的 4 种作物（`carrot`、`tomato`、`cabbage`、`corn`）收获后进入 `SaveState.pantry`（食材库）。
  - `src/game/petFood.ts` 定义 6 个狗饭 `PET_RECIPES`，`store.ts` 中 `startCooking(recipeId)` 消耗 `pantry`、缺的食材按 2 金币/样补买；成品存 `SaveState.petMeals`；`pet.foodReady` 是自动同步的成品总份数。
  - 3 个旧弹窗已换用新场景横幅和插画图标：`CookingModal.tsx`、`GardenModal.tsx`、`PetHomeModal.tsx`。
- 存档与奖励：
  - `SAVE_VERSION = 5`；`backup.ts` 的 `normalizeSave` 负责把旧版 `foodReady` 折算成蛤蜊玉米汤、清洗 `pantry` / `petMeals` / `nutrition` 的非法 id。
  - 防刷规则：首次认识食物 +2 金币（每个 id 仅一次），首次点亮营养精灵 +5 经验（仅一次）；餐盘/分类/侦探小游戏共享**每天前 5 次**金币奖励（`economy.ts` 的 `NUTRITION_GAME_DAILY_LIMIT`），经验统一走 `xpGainWithinDailyCap`（每日 100 上限）。
  - 家长中心（`ParentModal.tsx`）底部有营养进度报告。
- 离线语音：
  - `src/game/nutrition/voiceTexts.ts` 汇总了全部需离线语音的固定文案（`NUTRITION_VOICE_TEXTS`），已被 `scripts/voice-items.mjs` 自动读取。
  - 110 条营养语音 mp3 **已生成并入库**在 `public/audio/`。
  - **文件名规则**：`voice.ts` 的 `voiceFileName(text, lang)` 对 `text.length <= 30` 用旧的 UTF-8 hex 文件名（保证老字词不变）；对 `text.length > 30` 用 `n{fnv1a哈希}{base36长度}-{lang}.mp3` 短文件名（避免 Windows 255 字节文件名 / 260 路径长度上限）。`scripts/voice-items.mjs` 里有完全相同的实现，**改一处必须同步另一处**。
- PWA 缓存：`public/sw.js` 的 `CACHE` 当前为 `'doudou-island-v17'`。**每次发布可见改动前把它 +1（例如改成 `v10`）**，让平板/手机上已安装的 PWA 顺利更新缓存。

### 图标自动替换机制（重要，生图后不用改代码）

`src/components/food/imageRegistry.ts` 用 Vite 的 `import.meta.glob` 预扫描两个目录：

| 组件 | 优先加载的图片路径（放在 `src/assets/` 下） | 找不到图片时的兜底 |
| --- | --- | --- |
| `FoodIcon` | `src/assets/food/{foodId}.webp` 或 `{foodId}.png` | `FoodIcon.tsx` 内置软黏土 SVG 插画 |
| `PetDishIcon` | `src/assets/food/dish-{recipeId}.webp` 或 `.png` | `PetDishIcon.tsx` 内置狗饭碗 SVG 插画 |
| `NutrientSprite` | `src/assets/nutrients/{nutrientId}.webp` 或 `.png` | `NutrientSprite.tsx` 内置营养精灵 SVG 插画 |

也就是说：只要按下面的文件名和规格把图放进对应目录并提交，代码**一行都不用改**，全游戏（图鉴、菜园地块、厨房卡片、宠物喂食栏、营养徽章、健康餐厅餐盘、侦探选项）都会自动用上新图。建议优先用 **WebP**（同尺寸比 PNG 小很多），PNG 兼容兜底也已支持。

---

## 2. 目标美术风格规范（「明亮软黏土 3D」）

参考图在仓库内：

- `design/reference/clay-style-1.jpg`（上：厨房 / 中：菜园稻草人 / 下：客厅）
- `design/reference/clay-style-2.jpg`（上：厨房双窗 / 中：菜园苹果树+鸟屋 / 下：客厅泰迪熊）
- `design/reference/clay-style-3.jpg`（上：厨房料理书立 / 中：菜园手推车 / 下：客厅书架泰迪熊）

注意：这三张是**多格拼图**，正式游戏横幅只画**一格完整场景**（不要画成三格拼图或带白分隔线的图）。

### 2.1 统一色板

| 用途 | 色值（参考，可在同色系微调） |
| --- | --- |
| 奶油墙面 / 橱柜门板 | `#FDF2DF` / `#F5DFC0` / 门板 `#FFF6E7` |
| 蜂蜜色木头（架子、桌面、栅栏） | 亮面 `#F9C980` → 中间 `#EEB060` → 暗面 `#D58C3A` |
| 淡蓝家电/水壶/奶锅（招牌点缀色） | 高光 `#BCEAF8` → 中间 `#80CCE8` → 暗部 `#56A7CC` |
| 木地板 / 地面 | `#F0C488` → `#F8D5A2` |
| 黄色沙发 | 亮 `#FFE27C` → 中 `#F9BE42` → 暗 `#DE9724` |
| 番茄红 | `#F24B3C`（暗 `#C82D28`，亮 `#FF8E80`） |
| 胡萝卜橙 / 谷物黄 | `#F98A2D` / `#FFD44A` |
| 叶片绿 / 草地绿 | 深叶 `#4E9B36`、中叶 `#6BBE4B`、嫩叶绿 `#9EDF72`、草地 `#88D35C` |
| 土壤 | `#B77949` → `#8E522B` |
| 天空 | `#7ED5FA` → `#DCF8FF` |

### 2.2 造型、光影、构图规则

- **造型**：圆润、厚实、矮胖一点的软陶/黏土块感（chunky, plump, rounded polymer clay forms），所有边角都倒圆（不要尖锐直角）。
- **光影材质**：哑光软陶质感（smooth matte polymer clay, soft diffuse studio lighting from top-left）；明暗过渡宽而柔，暗部是同色系加深（不要发灰发脏）；脚下有短而暖的柔和接触阴影；**不要一颗颗刺眼的大白高光点，不要写实干裂纹/噪点/毛绒颗粒，不要粗黑描边**。
- **食物图标与营养精灵的区别**：
  - **食物单品和成品菜图标不画五官、不画手脚**（它们是认识真实食物的图鉴，要像食物本身）。小插曲：鱼可以画小小的自然鱼眼圆点，但不要画卡通笑脸。
  - **营养小精灵才画五官**（圆溜溜眼睛、小腮红、微笑），而且整组 9 个要共用同一套五官风格。
- **绝对禁止出现在图片里的东西**（写进每张图的负面提示词）：
  - 任何文字、汉字、字母、数字、品牌 logo、水印、二维码、价格标签；
  - 包装上的真实品牌名（牛奶盒用蓝色波浪纹代替文字即可）；
  - 人物、豆豆、团团、人脸（食物除外）、多格拼图边框、分格白线。

### 2.3 通用提示词后缀（英文，可直接拼在所有生图 prompt 末尾）

**图标/物品类后缀：**

```text
, cute stylized 3D clay miniature, smooth matte polymer clay texture, plump rounded chunky shapes,
soft studio lighting from top-left, soft diffused shading without harsh white specular dots,
short warm contact shadow, slightly elevated 3/4 view, centered with generous margin,
isolated on pure white background, no face, no eyes, no mouth, no arms, no legs,
no text, no letters, no numbers, no labels with words, no logos, no watermarks, no brand names,
no realistic crumbs or noise texture, clean children's game art icon
```

（营养小精灵专用时把 `no face, no eyes, no mouth, no arms, no legs` 删掉，换成 `cute simple chibi face with two round dark eyes and tiny smile, rosy cheeks`，且 9 个精灵必须用同一段面部描述批量生成。）

**场景横幅后缀：**

```text
, bright cozy stylized 3D clay world environment, Pixar-like soft claymation toy render,
smooth matte clay surfaces, plump rounded chunky furniture and props, cream and pastel palette,
soft warm sunlight from window, gentle ambient fill, soft short contact shadows, no dark outlines,
wide panoramic composition, no people, no children, no dogs, no characters, no mascots,
no text, no letters, no words, no logos, no watermarks, no picture-in-picture, single scene only
```

---

## 3. 待办资源与开发任务清单（按优先级）

> 完成后请按第 5 节跑测试和构建，并提交 push 到 `origin main`（或按负责人指定的分支提 PR）。

### 任务 A（P0，纯替换图片文件，零代码改动）：三张场景横幅的 AI 3D 渲染版

> **已完成（2026-12-30，提交 `3dfb411`）**：三张横幅已替换为 1400×365 JPG（厨房 68.9 KB / 菜园 83.5 KB / 客厅 75.1 KB，上限 180 KB）。厨房右下、菜园右下、客厅中部的三个角色叠加避让区均已留空，左下角文字标签区留白。下面的提示词保留，供后续重绘参考。
>
> **V1.0 风格重做（2026-12-30 晚）**：按新美术规范 `docs/kids-learning-art-spec-v1.md`（轻拟物 3D 卡通，替代旧「软黏土」风格）整组重做三张横幅并覆盖同名文件：厨房 76.4 KB / 菜园 87.4 KB / 客厅 64.7 KB（1400×365 JPG q88）。避让区与左下标签区已逐张画框核验留空（菜园谷仓移到最右缘、厨房圆桌左移避开标签区）。视觉锚点见 `docs/art-reference/style-board.jpg`。食物图标新风格样张在 `docs/art-reference/samples/`（apple/milk/bread），**待确认后整批重做 54 张，现阶段运行时图标仍为旧软黏土风格**。

当前三张横幅是用 SVG 矢量分层渲染导出的（色彩构图已对齐参考图，但质感是“矢量插画感”，不是真 3D 渲染感）。可以用生图模型生成**真正有 3D 渲染厚度**的同构图底图直接替换。

**只需覆盖这三个同名文件（路径、文件名不要改）**：

| 场景 | 覆盖目标路径 | 尺寸要求 | 用于哪个弹窗 |
| --- | --- | --- | --- |
| 厨房 | `src/assets/cook/clay-kitchen-scene.jpg` | **1400 × 365 px**，JPG 质量 85~90，单张 ≤ 180KB | `CookingModal.tsx`（小厨房） |
| 菜园 | `src/assets/garden/clay-garden-scene.jpg` | 同上 | `GardenModal.tsx`（小菜园） |
| 客厅 | `src/assets/pet/clay-living-scene.jpg` | 同上 | `PetHomeModal.tsx`（团团的客厅） |

如果生图工具只能出 16:9 或 3:1 的图，**先在本地裁切/重采样成精确的 1400×365** 再覆盖（保持 `src/styles.css` 里 `.clay-scene-banner` 的 `aspect-ratio: 1400 / 365` 不用动，前端不会二次裁切它）。也可以用 ffmpeg 转格式：`ffmpeg -i input.png -vf scale=1400:365 -q:v 3 out.jpg`。

#### 人物叠加避让区（极重要）

前端会把 `<Girl>` 和 `<Dog>` 叠在画面下方。**在这三个矩形区域内请不要放关键道具、家具正面细节、文字或高对比杂物，只保留干净的地板/草地/地毯地面**（可以有柔和地面阴影；人物身体叠在柜子或书架下沿前面一点点是允许的，但关键小物件不要落进去）。坐标基于 1400×365 图片像素：

| 场景 | 豆豆+团团叠加覆盖区（`x1..x2, y1..y2`） | 位置说明 |
| --- | --- | --- |
| 厨房 | `x = 830 .. 1125`，`y = 140 .. 365` | 操作台右端（x≈860）与蓝冰箱左缘（x≈1110）之间的**空地地板**。人物高约 180px，脚在 y≈360，头顶会到 y≈145 |
| 菜园 | `x = 1090 .. 1370`，`y = 145 .. 365` | 右侧谷仓门前 / 小土路上的**空草地与路面**。注意别让浇水壶放这里 |
| 客厅 | `x = 590 .. 900`，`y = 145 .. 365` | 茶几右缘（x≈520）与电视柜左缘（x≈890）之间的**木地板空地**。这里会有书架最底层在人物身后被部分挡住，书架主体放高处即可 |

其他区域约束：
- 左下角 `x = 0 .. 260, y = 315 .. 365` 会叠一个半透明白色文字标签（文案由前端写，图里别自己写字）。桌面端别在左下角放需要看清主体的小物件；手机端这个标签会隐藏。
- 参考图对应主题构图提示（直接搭配第 2 节场景后缀使用）：

**厨房 prompt：**

```text
Wide panoramic cozy children's kitchen interior, cream warm walls, light honey-wood cabinets with cream doors
and round wooden knobs, left side large window showing bright blue sky and green treetops with a potted herb on
sill, curved silver faucet sink and a cream bowl of red apples and oranges on the counter, wooden utensil rack
with spatulas and an orange wooden spoon and a blue gingham oven mitt hanging, center a cute pastel blue pot with
dome lid on a small stove under a rounded pastel-blue range hood, open wooden shelves on right of hood holding
glass jars with no labels and a wooden cookbook stand showing a picture of soup bowl (no words), small potted
herbs on counter, right side a pastel-blue rounded refrigerator with a yellow star magnet, a carrot magnet and
a blank yellow sticky note, trailing green plant on top of fridge, warm light wood floor in the foreground,
the right-center floor area between counter and fridge kept completely empty
```

**菜园 prompt：**

```text
Wide panoramic sunny backyard vegetable garden, bright blue sky with fluffy white clouds and soft rolling
green hills in distance, light wooden fence across the middle, big round-canopy green apple tree on the left
with red apples and a tiny wooden birdhouse, a small white windmill with wooden blades on a distant hill,
a cheerful red barn with white cross-buck door on the right, three neat raised brown soil garden beds in the
left and center foreground growing plump red tomato plants, chunky orange carrots with green leafy tops,
round pale-green cabbages and golden corn stalks, a cute pastel-blue watering can decorated with a small white
daisy sitting on the grass around 70 percent from the left, sandy curved stepping-stone path leading toward
the barn, tiny white and yellow wildflowers on grass, the right foreground path and grass area kept open and
uncluttered
```

**客厅 prompt：**

```text
Wide panoramic warm cream living room interior for a child and a puppy, light honey wood floor with a large
oval cream rug with a pale-blue ring on the left-center, plump mustard-yellow rounded sofa on the left with
a cream cushion with a brown paw-print motif and a sky-blue gingham cushion with a star motif, large window
behind sofa with tied cream curtains showing blue sky and round green trees, big leafy potted plant beside sofa,
oval honey-wood coffee table in front of sofa holding a small stack of plain colorful books and a small white
vase of daisies, wooden bookshelf against center wall with colorful blank books and a small framed mountain
landscape painting (no text) above it, honey-wood TV cabinet and dark charcoal rounded TV on the right with a
warm floor lamp beside it, small paw-print framed picture on wall, a pastel-blue round dog bed with a white bone
motif and a tiny yellow ball on the right floor, the center foreground floor between coffee table and TV cabinet
kept completely clear and empty
```

替换后建议在 `PetHomeModal` / `CookingModal` / `GardenModal` 里检查：桌面（1280px 宽）和手机（390px 宽）下，豆豆和团团是否站在空地地板上、没挡住关键道具、左下文字标签在桌面上没挡住主角。

---

### 任务 B（P0，纯放文件，零代码改动）：30 种现有食物的 AI 软黏土单品图标

- 保存目录：`src/assets/food/`（目录当前可能不存在，新建即可）。
- 文件名：`{foodId}.webp`（推荐）或 `{foodId}.png`。
  - 举例：苹果保存为 `src/assets/food/apple.webp`；玉米保存为 `src/assets/food/corn.webp`。
- 规格：
  - 透明底 PNG 或 WebP（如果用纯白底生成，请先去背景成透明 alpha，并清掉边缘白边/白晕；**一定要保留食物下方那一小团柔和的暖棕色接触阴影**，这样放在卡片上更像摆在桌面上）。
  - 512×512 px，主体居中占画布宽度 78%~84%，3/4 微俯视角度。
  - 导出 WebP 质量 80~85，单张 ≤ 30KB（转换命令示例：`ffmpeg -i in.png -vf scale=512:512 -c:v libwebp -quality 82 out.webp`，或用 `sharp` / `cwebp`）。
- 一致性要求：30 张必须**同一批风格、同一光向、同一大小比例**，摆在一起不能有的扁平有的写实、有的巨大有的小不点。画好后把 30 张拼一张 5×6 对照表检查，并缩到 64px 检查是否一眼能分清（特别注意苹果 vs 番茄：苹果做高圆果身+斜果柄+长绿叶；番茄做略扁圆果身+绿色五角星萼片）。
- 下面是全部 30 个文件名对应的 id 和食物名（id 必须与下表**一字不差**）：

| 分类 | foodId（文件名去掉扩展名）= 中文名 |
| --- | --- |
| 水果类 (4) | `apple`=苹果、`banana`=香蕉、`orange`=橙子、`strawberry`=草莓 |
| 蔬菜类 (4) | `carrot`=胡萝卜、`tomato`=番茄、`broccoli`=西兰花、`cabbage`=白菜 |
| 谷物薯类 (4) | `rice`=米饭（奶白碗装白米饭）、`corn`=玉米、`bread`=面包（吐司切片或圆餐包）、`sweet-potato`=红薯（可画整根紫薯皮+切开露橙黄瓤半根） |
| 肉蛋鱼类 (4) | `egg`=鸡蛋（整蛋+切半露蛋黄的水煮蛋组合很直观）、`fish`=鱼肉（可画一条完整蓝银小鱼，无笑脸）、`chicken`=鸡肉（画金黄烤鸡腿/鸡腿肉块，能看出是肉不是鸡蛋）、`beef`=牛肉（鲜红色牛排厚块带白色大理石纹） |
| 奶制品 (3) | `milk`=牛奶（蓝白牛奶盒，只有波浪纹无字）、`yogurt`=酸奶（粉白酸奶杯，可带小勺）、`cheese`=奶酪（带圆孔的黄奶酪楔形块） |
| 豆类 (4) | `tofu`=豆腐（三块装白嫩的豆腐块或一块 3D 豆腐块）、`soybean`=黄豆（带豆荚+几粒圆黄豆）、`soy-milk`=豆浆（透明玻璃杯装乳白豆浆）、`red-bean`=红豆（一小堆红色椭圆豆子） |
| 坚果种子 (4) | `walnut`=核桃（一个带壳核桃+半个核桃仁）、`peanut`=花生（带网纹葫芦形花生壳，最好一个完整一个剥开露红衣花生仁）、`sesame`=芝麻（一小木勺或浅碟装白芝麻粒，别画成蘑菇）、`almond`=杏仁（3 颗水滴形棕色杏仁，分散摆开不重叠） |
| 油脂类 (3) | `avocado`=牛油果（切开一半带大圆核）、`olive-oil`=橄榄油（深绿玻璃瓶+金色瓶盖+空白橄榄枝图案标签，无文字）、`butter`=黄油（奶黄小方块放在小碟上） |

> 提示：这些食物图标放进目录后，`FoodIcon` 会自动用图片替换 SVG。所有用到 `<FoodIcon>` 的地方（图鉴、详情、分类篮、菜园地块、厨房食材标签、实验室来源食物、餐厅托盘与餐盘、侦探选项）都会自动更新，不需要改任何 tsx。
>
> **已完成（2026-12-30，提交 `ccf8760`）**：30 张食物 + 6 张狗饭图标已落盘 `src/assets/food/`，全部 512×512 透明底 WebP（q=85），食物 11.5~27.7 KB、狗饭 16.6~23.3 KB。
>
> **关于 `foodIcons.test.ts`**：原测试只对 `FoodIcon` 兼容 `<img>`，对 `PetDishIcon` 仍硬断言 `<svg>`，且「SVG 渐变 id 不重复」用例是拿真实 id 渲染、靠 SVG 的 `id=` 属性断言——图片一旦到位这两条必然失败。已改为：SVG 分支用注册表中不存在的 id（如 `__svg-fallback-apple`）走回落路径；另加一条图片分支用例，断言 `<img>` 的 `src` 一致、`alt` 正确。后续新增图标**不需要再改这个测试**。

---

### 任务 C（P1，纯放文件，零代码改动）：6 道狗饭成品菜图标

- 保存目录：`src/assets/food/`
- 文件名与规格：`dish-{recipeId}.webp`（512×512 透明底，≤35KB），**6 张统一使用同一种奶白色陶瓷圆碗（外壁一条薄荷蓝条纹）**，只换碗里的食物内容，3/4 俯视角度（能看到碗里装的什么）：

| recipeId（文件名 `dish-` 前缀后部分） | 中文名 | 碗里画什么 |
| --- | --- | --- |
| `clam-corn-soup` | 蛤蜊玉米汤 | 金黄清汤、2 个奶油色蛤蜊壳、金黄玉米粒、几片绿色葱花 |
| `chicken-carrot-porridge` | 鸡肉胡萝卜粥 | 奶白软烂米粥、浅米色鸡肉丝/小丁、橙色胡萝卜小方块 |
| `beef-sweetpotato-bowl` | 牛肉红薯拌饭 | 白米饭底、深棕红牛肉小方块、橙黄红薯块拌在一起 |
| `fish-egg-custard` | 鱼肉蒸蛋羹 | 嫩黄色光滑蒸蛋羹、粉白无刺鱼片碎、几粒绿色小豌豆 |
| `beef-cabbage-balls` | 牛肉白菜小丸子 | 铺几片嫩绿白菜叶、上面摆 3 个圆润棕色小肉丸 |
| `egg-tofu-custard` | 鸡蛋豆腐羹 | 金黄嫩蛋羹、3 块白嫩小豆腐块、几粒绿色葱花 |

放进去后 `<PetDishIcon>` 会自动换用新图（厨房标题、锅具展示、食谱卡片、宠物美食篮全部生效）。

---

### 任务 D（P1，谨慎选择）：9 个营养小精灵图标

现有 `NutrientSprite.tsx` 已经是「9 种圆润素体 + 同一套眼睛/腮红/微笑模板 + 胸口符号徽章」的 SVG 精灵，家族感很统一。

- **建议**：如果要做 AI 图版本，**必须 9 个一次性整组替换**，不能只替换其中 2~3 个导致一半 SVG 一半 3D 风格混杂。
- 如果整组替换，放进 `src/assets/nutrients/{nutrientId}.webp`（512×512 透明底，≤35KB），`NutrientSprite` 会自动换图：

| nutrientId | 营养名 / 精灵名 | 素体颜色与造型建议 | 胸口徽章 |
| --- | --- | --- | --- |
| `carbs` | 碳水化合物 / 能量精灵 | 明黄色圆球，周围一圈柔和太阳光芒 | 小闪电 |
| `protein` | 蛋白质 / 成长精灵 | 天蓝色圆角方块小力士 | 小星星 |
| `fat` | 脂肪 / 活力精灵 | 暖橙色圆润水滴 | 小油滴 |
| `vitaminC` | 维生素C / 免疫精灵 | 嫩绿色圆果形带一片小绿叶 | 字母 C（由 AI 写单个字母 C 通常没问题，若写歪就用代码补字） |
| `vitaminA` | 维生素A / 眼睛精灵 | 柔紫色圆角小盾牌 | 一只可爱眼睛图案 |
| `calcium` | 钙 / 骨骼精灵 | 奶白或浅天蓝圆角小方块 | 小骨头图案 |
| `iron` | 铁 / 输氧精灵 | 暖珊瑚红圆角小火车头造型身体 | 字母 Fe 或小车轮 |
| `vitaminD` | 维生素D / 阳光精灵 | 金黄色太阳圆脸造型带光芒 | 小太阳 |
| `fiber` | 膳食纤维 / 肠道精灵 | 草绿色三节小毛毛虫圆球身体带头顶小触角 | 小叶子或旋涡 |

注意 AI 在徽章里写字母容易写歪，**推荐做法是只生成无徽章素体+脸（或带脸素体），或者用现有的 SVG 精灵不动**。本任务优先级低于任务 A/B/C。

---

### 任务 B-补充（P1，纯放文件，零代码改动）：新增 18 种食物的 AI 3D WebP 图标

> **已完成（2026-12-30）**：18 张 WebP 已全部放进 `src/assets/food/`，`src/assets/food/` 现共 **54 个文件**（48 食物 + 6 狗饭）。全部 512×512 透明底、q=85、**10.4~25.0 KB**（上限 30KB）。造型严格按下表对照生成；土豆为土黄色（不与红薯混淆）、猪瘦肉明显浅于牛肉、香菇为褐色伞盖、绿豆为小豆堆配豆荚。**零代码改动，`foodIcons.test.ts` 未改即通过**（22 文件 / 133 测试）。`sw.js` 已升至 `v13`（`v12` 已被上游语音提交占用，图标改动必须再 +1，否则已缓存 v12 的用户拿不到新图）。
>
> 生图经验补充：模型输出的 PNG 常带一层 alpha 1~3 的全画布「雾」，且实心表面停在 alpha≈251 而非 255，两者都会让 WebP 体积翻倍。后处理时先把 `alpha<=6` 归零、`alpha>=248` 推满（只保留真正的抗锯齿边缘），再压体积——蓝莓因此从「必须降到 q=50 才达标」变成 q=85 只有 21.6KB。

18 种新食物代码与离线语音已完成（见任务 E 完成记录）。它们目前在 `FoodIcon.tsx` 里有**内置软黏土 SVG 兜底插画**，可以直接正常玩；但其余 30 种已经是 AI 3D 渲染 WebP，为了图鉴网格里 48 张图标质感完全一致，建议有生图能力的工具把这 18 张 3D 软陶图标也补齐。

- 规格与任务 B 完全相同：512×512 透明底 WebP（带柔和接触阴影，无五官、无文字水印），单张 ≤ 30KB。
- 放置目录：`src/assets/food/`，**放进目录就自动替换当前内置 SVG，不需要改任何代码或测试**（`foodIcons.test.ts` 同时兼容 `<img>` 与 `<svg>` 分支）。
- 18 个文件名 id 与画什么对照（未放 WebP 前可对照现在的 SVG 造型）：

| foodId | 中文名 | 建议造型 |
| --- | --- | --- |
| `kiwi` | 猕猴桃 | 一颗完整棕色毛皮果 + 半颗切开露鲜绿果肉黑籽 |
| `pear` | 梨 | 上小下大浅黄绿鸭梨带短柄和绿叶 |
| `watermelon` | 西瓜 | 一块绿皮红瓤三角西瓜切片带几粒黑籽 |
| `blueberry` | 蓝莓 | 4~5 颗带白霜的深蓝小圆果堆在一起 + 一片绿叶 |
| `mango` | 芒果 | 一颗饱满金黄带橙红晕的芒果 |
| `spinach` | 菠菜 | 3~4 片深绿长叶带粉红菜根扎成一小把 |
| `pumpkin` | 南瓜 | 扁圆橙黄色多棱小南瓜带短瓜柄 |
| `bell-pepper` | 甜椒 | 鲜红灯笼形甜椒，顶部厚绿蒂 |
| `cucumber` | 黄瓜 | 一根深绿长黄瓜 + 一片浅绿圆切片 |
| `mushroom` | 香菇 | 1~2 朵褐色厚伞盖带浅色花纹的香菇 |
| `green-bean` | 四季豆 | 3~4 根扇形摆开的绿色细长豆荚 |
| `noodles` | 面条 | 暖色木碗装汤面，配一双架在碗沿上的木筷 |
| `oats` | 燕麦片 | 小碗装浅麦色扁椭圆燕麦片，旁边散落几片 |
| `mantou` | 馒头 | 2~3 个白白胖胖圆馒头放在竹垫或小盘上 |
| `potato` | 土豆 | 两颗带小芽眼的土黄色椭圆土豆（别画成紫色红薯） |
| `shrimp` | 虾 | 2 只煮熟橙红色的弯虾，带明显的扇形虾尾 |
| `pork-lean` | 猪瘦肉 | 一块粉红色瘦猪肉排，边缘一小圈薄白脂肪（比牛肉色浅） |
| `mung-bean` | 绿豆 | 一小堆圆圆的绿色豆子，可配一小段绿色豆荚 |

---

### 任务 E（P1，数据与代码扩充）：食物从 30 种扩到 48 种

> **已完成（2026-12-30，在装有 ffmpeg 与 Huihui 中文语音的 Windows 机器上完成）**：`foods.ts` 已扩到 **48 种**；`nutrition.test.ts` 数量断言已改为 `toBe(48)`；18 个新食物在 `FoodIcon.tsx` 中补齐了专属内置 SVG 插画兜底；36 条新语音（18 个食物名 + 18 段口播稿）已用 `npm run voice:items` + `npm run voice:build` 合成 mp3（0 失败，总语音库达 378 条），`voice.test.ts` 全量校验通过；`sw.js` 缓存已升至 `v11`。剩下的只有上面「任务 B-补充」的 18 张 3D WebP 图标可选补齐，不需要再写数据代码。


当前 30 种食物覆盖了 8 大类，但坚果/油脂/奶类不宜为了凑数无限加多（教育原则是坚果油脂适量、奶类认识 3 种代表即可）。建议先扩 **18 种常见食物到 48 种**（水果、蔬菜、主食薯类、优质蛋白、豆制品大幅丰富）。

新增食物**只需在 `src/game/nutrition/foods.ts` 的 `FOODS` 数组末尾追加对象**（保持已有 30 种不动），每条包含：`id, name, category, appearance, nutrients: [{ nutrientId, amount }], pairingIds, eatingTip, funFact, voiceText`。`pairingIds` 只能引用已存在的 foodId。建议新增的 18 种及其每 100 克参考 `amount`（已按现有阈值核对过，录入后仍请按《中国食物成分表》/USDA 复核）：

| 新 foodId | 中文名 | category | 建议 nutrients（nutrientId: amount，每100克） | 食用/趣味要点提示（写进 eatingTip / funFact） |
| --- | --- | --- | --- | --- |
| `kiwi` | 猕猴桃 | `fruit` | `vitaminC: 62, fiber: 2.6, carbs: 14.7` | 去皮吃，毛茸茸外皮洗净再削皮避免沾毛；维C 比橙子还高 |
| `pear` | 梨 | `fruit` | `fiber: 3.1, carbs: 13.3` | 洗净去核，秋天水分足；梨皮也有膳食纤维 |
| `watermelon` | 西瓜 | `fruit` | `carbs: 7.6, vitaminC: 8.1` | 水分特别多很解渴，但糖也是糖不能抱着半个用勺子挖太多 |
| `blueberry` | 蓝莓 | `fruit` | `vitaminC: 10, fiber: 2.4, carbs: 14.5` | 表面白白的一层是天然果粉可以吃，洗干净即可；深蓝紫色来自花青素 |
| `mango` | 芒果 | `fruit` | `vitaminA: 54, vitaminC: 27, carbs: 15` | 切块去皮去核吃，个别小朋友吃芒果嘴边会过敏发红要告诉家长 |
| `spinach` | 菠菜 | `vegetable` | `vitaminA: 469, vitaminC: 32, iron: 2.9, calcium: 66` | 含草酸，先焯水再炒或煮汤口感不涩；植物铁吸收率不如瘦肉，搭配维C更好 |
| `pumpkin` | 南瓜 | `vegetable` | `vitaminA: 300, carbs: 6.5` | 橙黄色来自β-胡萝卜素，可蒸南瓜、煮南瓜粥；皮的粗纤维多一般去皮吃 |
| `bell-pepper` | 甜椒（彩椒） | `vegetable` | `vitaminC: 128, vitaminA: 157, fiber: 2.1, carbs: 6` | 有红、黄、绿不同颜色，不辣（甜椒不是辣椒）；维C 非常高，快炒比久煮更能保留维C |
| `cucumber` | 黄瓜 | `vegetable` | `vitaminC: 9, carbs: 3.6` | 顶花带刺，流水搓洗干净；水分多口感脆，小朋友别因为好吃就只吃黄瓜当菜 |
| `mushroom` | 香菇（鲜） | `vegetable` | `fiber: 3.3, carbs: 5.2, protein: 2.2` | 菌菇类一定要彻底煮熟，不吃野外不认识的野蘑菇；伞盖背面有褶皱纹 |
| `green-bean` | 四季豆 | `vegetable` | `vitaminC: 12, vitaminA: 35, fiber: 2.1` | 生四季豆含皂苷和植物红细胞凝集素，必须煮熟焖透才安全，绝不生吃 |
| `noodles` | 面条（煮） | `grain` | `carbs: 24, protein: 4.5` | 小麦做的主食；吃汤面连菜带蛋一起煮，营养比光吃白面条好 |
| `oats` | 燕麦片 | `grain` | `carbs: 61, protein: 12, fiber: 10` | 这里的 amount 按干燕麦片每100克；有β-葡聚糖膳食纤维；选原味燕麦，少选加很多糖的脆麦片 |
| `mantou` | 馒头 | `grain` | `carbs: 47, protein: 7` | 面粉发酵蒸熟，白白的很松软；刚出笼很烫吹一吹再吃 |
| `potato` | 土豆（马铃薯） | `grain` | `carbs: 17.2, vitaminC: 14, fiber: 2.2` | 是薯类主食不是普通蔬菜；发绿、发芽的土豆有龙葵素绝对不能吃 |
| `shrimp` | 虾 | `protein` | `protein: 18.6, calcium: 62` | 蛋白质高、脂肪少；要挑去虾线煮熟，虾壳虾头尖锐注意别扎嘴 |
| `pork-lean` | 猪瘦肉 | `protein` | `protein: 20, iron: 3, fat: 6` | 瘦猪肉也是铁和蛋白质好来源；肥肉脂肪多要少选，彻底煮熟不吃半生 |
| `mung-bean` | 绿豆 | `legume` | `protein: 21.6, fiber: 6.4, iron: 6.5` | 夏天常煮绿豆汤；豆子小小圆圆的绿色，提前泡水更容易煮开花 |

新增食物配套要做的事：

1. `src/game/nutrition/foods.ts`：在 `FOODS` 末尾加这 18 条完整 `Food` 对象（补齐 `appearance`、`pairingIds`（从现有+新食物里挑 3 个合理的）、`eatingTip`、`funFact`、`voiceText` 口播稿，文案长度风格参考现有 30 条）。`NUTRITION_VOICE_TEXTS` 会自动包含新文案。
2. `src/game/nutrition/nutrition.test.ts`：把 `expect(FOODS.length).toBe(30)` 改成 `expect(FOODS.length).toBe(48)`。该测试会自动检查 id 唯一、分类合法、搭配 id 存在、营养引用与等级阈值一致。
3. 图标：给这 18 种也按任务 B 的规格生成 `src/assets/food/{id}.webp` 放进目录（自动生效）。如果想让它们在没有 webp 时也好看，可以在 `src/components/food/FoodIcon.tsx` 的 `switch (id)` 里补简单 SVG case（不加 case 会走默认红色圆球兜底——有 webp 时不会走到 default）。
4. 健康餐厅与任务自动受益：餐盘托盘会自动多出新食物（`HealthyMeal.tsx` 遍历 `FOODS`），`nutrition.test.ts` 的「所有推荐食谱任务都存在可达成的完美组合」会继续跑。`mealTasks` 在 `src/game/nutrition/recipes.ts` 里可按需再补几道新任务（如果加了任务 id，无需改测试，`MEAL_TASKS` 长度变化会自动在 UI 显示，注意 `NutritionHubModal` 用的是 `MEAL_TASKS.length` 动态计算）。
5. **重新生成新食物的离线语音 mp3**：营养语音已经改用本机 **VoxCPM2 语音大模型**合成（不再是 SAPI 机械音），音色由固定参考音频 `scripts/voice-refs/nutrition-guide.wav` 锁定。只要本机已启动 VoxCPM2 服务（默认 `http://127.0.0.1:8000`，接口 `POST /tts/upload`，可用环境变量 `VOXCPM_URL` 覆盖）并且有 ffmpeg 即可：
   ```bash
   npm run voice:items      # 刷新 manifest.json（把新增食物名与口播稿加进去）
   npm run voice:nutrition  # 增量合成：只合成新食物/改过的文案，已合成的自动跳过；参考音频换了会全部自动重跑
   ```
   合成结果记录在 `scripts/nutrition-voice-manifest.json`（随仓库提交）。想全部重跑加 `--force`，只试跑前几条加 `--limit=3`。**注意**：老的 `npm run voice:build`（SAPI Huihui）只用于最初的汉字/拼音/字母语音——它会跳过已存在的 mp3，所以平时别删除营养 mp3 后再跑 `voice:build`，否则新补的营养语音会变回 SAPI 机械声。任务 D/E 跑完后若 mp3 文件名没变但内容更新，记得把 `public/sw.js` 的 `CACHE` 版本号再 +1 以清掉旧离线缓存。
   跑完必须确认 `voice-items.json` 总数比原来多出的条数都已生成 mp3，再跑 `npm test`（`voice.test.ts` 会检查清单里每条都真实有 mp3 文件，且文件名与 `voiceFileName` 完全一致）。如果你接手的运行环境没有 Windows SAPI 中文语音或 ffmpeg，**不要强行修改 `voice.test.ts` 跳过检查**，应把环境需求告诉用户，在有 Windows 语音环境的机器上完成语音合成再提交。

---

### 任务 F（P2，可选）：营养王国子玩法的顶部场景横幅

目前 `NutritionHubModal` 内部 5 个子玩法都是纯卡片布局，干净清爽；如果想要更像「探索岛场景」，可以给其中 3 个玩法各加一张 1400×365 无人物横幅：

- 保存到 `src/assets/nutrition/food-museum-banner.jpg`（食物探索馆：温暖的木质集市摊位/玻璃温室货架上摆满新鲜蔬菜水果奶酪面包，明亮奶油色调）、`healthy-restaurant-banner.jpg`（儿童健康餐厅：原木餐桌铺奶白桌布、中央摆着空的四格分餐盘和新鲜食材、背景是小厨房橱窗与黑板——黑板上不要写任何字，画食物简笔粉笔画即可）、`nutrient-lab-banner.jpg`（明亮的圆木科学小实验室：试管架装彩色果味液体、放大镜、显微镜玩具造型、植物盆栽，禁止画危险品标志或文字）。
- 规格同任务 A（1400×365，≤180KB），**底图里不要画人物**。若在这三张图上叠 `<Girl>`/`<Dog>`，在下方避开左下文字标签并留出干净地面。
- 接入方法：在对应子组件（`FoodExplorer.tsx`、`HealthyMeal.tsx`、`NutrientLab.tsx`）顶部加 `<GameSceneBanner src={...} caption="..." className="clay-scene-banner" />`（文件从 `../food/` 或对应位置相对引用；若加人物叠层参考 `CookingModal.tsx` 里的写法）。加完后在手机宽度 390px 下确认首屏不会把核心操作区挤得太靠下（横幅在手机上也应紧凑）。

---

### 任务 G（P2，可选）：主岛 Canvas 光影与房间背景微调

> **第 1 步已完成（2026-12-30）**：只改了 `src/art/clay.ts` 的 `ball()` 与 `disc()`，按下面建议值落地——
> `ball()` 第一层高光 `0.78 → 0.28` 且椭圆略放大（`0.2/0.11 → 0.26/0.15`），第二层 `0.28 → 0.12`（`0.09/0.05 → 0.11/0.065`）；
> 暗部色标 `shade 0.3/0.52 → 0.22/0.38`；`disc()` 外圈描边 `shade 0.28 → 0.16`、线宽系数 `0.045 → 0.035`，
> 白色内弧 `0.55 → 0.3`、线宽系数 `0.03 → 0.025`。已用 Edge 无头把 `paintIslandWorld` 画到离屏 canvas，
> 裁初始相机视口（camX=2810, camY=1708，即 `islandToWorld(640,478)` 起点）截修改前/后对比：
> 树冠、灌木、蘑菇的塑料白点消失、暗部变浅但立体感仍在，草地/屋顶/海水颜色未动、没有糊成一团。
> 22 文件 / 133 测试全绿，build 通过，`sw.js` 升至 `v14`。
>
> **第 2 步已完成（2026-12-31）：主岛 + 四座小岛地图整组按 V1.0 重做**。新增 `src/art/palette.ts`
> （V1.0 色板 + 旧色→新色映射表，约 150 项），`island.ts` / `isles.ts` / `boat.ts` 的全部色值经 `P()` 映射；
> `pigment.ts` 暗部混色 `#3a2a22 → #594638`；`clay.ts` 的 `grain()` 置空（V1.0 禁噪点，`elf.ts` / `outer.ts`
> 的调用一并移除）、`sunWash` 暖光与四周压暗减弱、slab/roof/road 白色微高光再柔化。
> 四座小岛（`isles.ts`）新增树/灌木/花丛装饰：识字小屋加拱门与「字」木牌、拼音岛加 á/ǎ 声调小牌、
> 英语岛 A/B/C 升级为木质牌面、贝壳湾海星移到沙滩避开船身。**几何布局、`world.ts` 坐标、`ISLES`、
> `HOTSPOTS`、角色组件全部未动**。Edge 无头截图核验主岛视口 + 四岛特写通过，22 文件 / 133 测试全绿，
> `sw.js` 升至 `v16`。视觉标准见 `docs/kids-learning-art-spec-v1.md`。
>
> **第 3 步已完成（2026-12-31）：地图材质与场景真正按 V1.0 重做**（第 2 步只换了色值，质感提升不够）。
> `clay.ts`：`ball()` 删掉两层白色椭圆「塑料珠」高光改宽柔径向渐变；`disc()` 去硬描边与白色高光弧；
> 新增 `softDisc()` 供大面积地面用；`slab()` 厚度边收浅并删掉白色斜光带；`roof()` 白弧 α 0.35→0.22；
> `clayRoad()` 边缘改 blur 软阴影、删白色高光线。`island.ts`：`meadow()` 删掉 90 颗 ball 撒点，
> 改 26 块 α 0.16 柔和明暗补丁。`isles.ts` 整文件重写：统一比例尺 `SCENE_R=128`（修掉识字岛房子顶出岛外）、
> `shoreOf()` 按沙椭圆真实边界求交算码头位（修掉码头飘海里/缩在沙滩中间）、四岛船尺寸统一，
> 并加广场小路、木牌、矮栅栏、花丛、遮阳伞、小沙堡等地标。**`world.ts`、`ISLES`、`HOTSPOTS`、
> `terrain.ts`、角色组件全部未动**，行走碰撞与热点坐标分毫未改。
> Edge 无头截图迭代 5 轮核验主岛视口 + 四岛特写 + 世界全景通过，23 文件 / 137 测试全绿，build 通过，
> `sw.js` 升至 `v17`。落地细则见 `docs/kids-learning-art-spec-v1.md` §1.1.1。

如果要把主岛 Canvas 2D 画布的质感也往新横幅靠（目前主岛是 `src/art/` 程序化绘制）：

1. `src/art/clay.ts`：
   - `ball()` 里的第二层硬白高光 `ctx.fillStyle = 'rgba(255,255,255,0.78)'` 太强，像塑料珠。建议先改成 `rgba(255,255,255,0.28)` 并略放大，第二层 `0.28` 改为 `0.12`；暗部色标 `shade(color, 0.3)` / `shade(color, 0.52)` 可先小步试 `shade(color, 0.22)` / `shade(color, 0.38)`。
   - `disc()` 的深色外圈描边和白色内圈弧线减弱对比。
2. `src/art/pigment.ts` 与 `island.ts` 草地/海水/木头颜色可参考第 2.1 节色板提亮。**不要一次性全岛重配色**：先改 `clay.ts` 高光参数，跑 `npm run dev` 截主岛图和修改前对比，确认草地、树、屋顶、蘑菇不糊成一团再微调色板。
3. 不要改 `world.ts` 的世界坐标、`ISLES` 小岛位置、`Scene.tsx` 的 `HOTSPOTS` 坐标或行走碰撞范围（`islands.test.ts` 与 `realm` 测试会校验相关逻辑）。
4. `PetHomeModal` 内层 `.pet-room` 用的是 `<ClayCanvas paint={paintPetRoom}>`（`src/art/room.ts`），上面叠着 `.pet-figure` 里的 `<Dog>`。如果改房间配色或换背景，保持团团站立区域（画面中央偏下）干净、 `.pet-figure` 的定位 CSS 不动。

---

## 4. 提交与推送规范（给其他 AI 的执行约定）

1. 提交前先 `git pull origin main`，避免覆盖别人刚推的资源。
2. **不要提交**以下本地/隐私/第三方目录文件（`.gitignore` 已忽略大部分）：
   - `node_modules/`、`dist/`（已在 `.gitignore`）
   - `certs/`（自签证书私钥）、`key/`、`key.zip`
   - `html/`（用户本地保存的 ChatGPT 网页，含第三方版权参考图，**不在 `.gitignore` 但请不要 `git add html`**；提交时显式 `git add src public docs design scripts package.json README.md` 等具体路径，不要无脑 `git add .`）
   - 临时脚本或调试截图（用完删掉；测试缓存放在 `node_modules/.cache/` 下）。
3. 建议拆小提交，方便出问题时回退：
   - `assets(food): 新增 N 张食物软黏土图标`（只放 `src/assets/food/*.webp`）
   - `assets(scene): 重绘厨房/菜园/客厅 3D 场景横幅`（替换 3 个 JPG）
   - `feat(nutrition): 食物库扩充至 48 种并补充离线语音`（改 `foods.ts`、测试断言、新 mp3 与 manifest、`sw.js` 版本 +1）
4. **本机代理排障**：本机 `.gitconfig` 配了全局代理 `http.proxy = http://127.0.0.1:7897`，当代理上游不稳定时 `git push` 会报 `schannel: failed to receive handshake, SSL/TLS connection failed`。已验证直连 GitHub 正常，遇到这种情况**只对当前命令绕开代理**推送（不要改用户的全局 git 配置）：
   ```bash
   git -c http.proxy= pull --rebase origin main
   git -c http.proxy= push origin main
   ```
   如果上面两条仍报 `Recv failure: Connection was reset`，说明代理不是来自 `.gitconfig`，而是来自**环境变量**（`echo $env:HTTPS_PROXY` 能看到 `http://127.0.0.1:...`）。`-c http.proxy=` 只覆盖 git 自身配置，压不住环境变量，需要在同一条命令里把环境变量也清空：
   ```bash
   HTTP_PROXY= HTTPS_PROXY= git -c http.proxy= push origin main
   ```
   （PowerShell 写法：`$env:HTTP_PROXY=''; $env:HTTPS_PROXY=''; git -c http.proxy= push origin main`）
5. 每次 push 前必须跑通：
   ```bash
   npm test
   npm run build
   ```
   如果改了可见页面、图标或语音文件，**同步把 `public/sw.js` 第 1 行 `CACHE = 'doudou-island-v17'` 的数字加 1**，再重新 `npm run build`。

---

## 5. 验收清单

### 自动化检查（必须通过）

- `npm test` 全绿（当前基线：22 个测试文件、133 个测试；新增测试用例后数量会增加）。特别注意：
  - `characters.test.ts` 通过（角色设计稿没被碰）；
  - `voice.test.ts` 通过（manifest 与实际 mp3 一一对应，文件名前后端规则一致）；
  - `nutrition.test.ts` 通过（营养引用、阈值等级、餐盘任务可达、出题无歧义）。
- `npm run build` 通过（含 `tsc --noEmit`）。
- 体积检查：`src/assets/food/*.webp` 单张 ≤35KB，横幅 JPG 单张 ≤180KB，不要把几 MB 一张的原图直接放进 `src/assets/`（原图若要留存备份，压缩后放 `design/` 或不要入库，避免包体膨胀）。

### 人工/浏览器截图检查点

1. **主岛**：看到「营养王国」招牌，位置不挡别的牌子；点进去打开 5 标签 Hub。
2. **图鉴**：新放的 30 张食物图标在 5 列网格里大小一致、风格一致、无白边方框；点进苹果/玉米/番茄详情，大图清晰、营养徽章正常、点营养徽章能跳到实验室、实验室点来源食物能跳回图鉴。
3. **厨房与菜园**：菜园里成熟的胡萝卜/番茄/白菜/玉米显示新图标；收获后「食材库」数量 +1；去厨房能开煮，做好的新狗饭碗图标出现在厨房和团团家美食篮。
4. **喂食**：在团团家点「喂这份」，团团吃对应那道菜、饱食数值增加正确（每种菜加的饱食度不同）。
5. **桌面 + 手机宽度（390px）**：检查三张场景横幅人物站在空地、没被标签盖住、右上角关闭按钮完整可见；弹窗内容不出现横向滚动条（`document.documentElement.scrollWidth` 不超过窗口宽度）。
6. **奖励上限**：健康餐厅或侦探连续刷 6~8 次，只有前 5 次给金币奖励；图鉴重复点同一食物不重复加金币。
