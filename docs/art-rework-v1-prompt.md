# 美术资源 V1.0 规范化重做 · 执行提示词（交给另一台设备的 AI）

> 使用方法：在另一台设备上 clone/拉取仓库后，把下面分隔线内的全部内容作为提示词发给该设备的 AI 编程助手。
> 注意：另一台设备需具备 AI 生图能力（如 ImageGen，能把 reference image 传进去）。仓库内 Python PIL / numpy 与 ffmpeg 可用于后处理。

---

你接手「豆豆与团团岛」仓库（`https://github.com/andonglu/doudou-tuantou-island.git`），任务是把本机此前后续提交里产出的、**仍是旧「哑光软黏土 / 软陶渐变」风格的美术资源**，按仓库现行规范重做为 **V1.0「轻拟物 3D 卡通（premium stylized 3D cartoon）」** 风格，并保证零功能回归、零版权与科普红线违规。

## 一、开工前必读与基线对齐

1. 先执行 `git pull origin main`，确认 HEAD 包含合并提交 `d3716a5`（其中包含 `81b6328` 剧情营养小课堂/消消乐动效与 `998d1f5` 主岛静态背景，以及远程 `939cee8`~`bcf913f` 等距小镇 `TownScene`）。
2. 完整阅读以下文件后再动手：
   - `docs/kids-learning-art-spec-v1.md`（**本次视觉主标准**：§0 禁改清单、§1 定位、§2 色板、§4.3 三态程序实现、§5 物品图标规范、§6 知识插画规范、§8 AI 生成提示词体系、§9 验收标准、§10 实施计划）
   - `docs/food-nutrition-and-art-handoff.md`（**工程约束与红线**：命名、体积、alpha 后处理管线、任务 B/C/D、§4 提交推送规范。注意：该文档 §2 写的「明亮软黏土 3D」是旧风格，**视觉风格以 `kids-learning-art-spec-v1.md` 的 V1.0 轻拟物 3D 卡通为准**，工程约束仍以交接文档为准）
   - `docs/art-reference/README.md` 及图片资产：`docs/art-reference/style-board.jpg`（全局视觉基准板，所有生图必带作 reference）、`docs/art-reference/samples/apple.webp`、`milk.webp`、`bread.webp`（已审核为 A 级的 V1.0 食物图标样张，整批重做的材质/光影/构图锚点）
   - `docs/lively-lesson-design-spec.md`（剧情小课堂的设计与交互约束）
3. **两套规范不要混**：
   - 仓库代码里 `src/art/iso/*` 与 `TownScene` 引用的是另一份「V2.0 等距手绘规范」（2:1 投影、暖棕手绘描边），其 `.md` 文档**目前不在仓库中**，且主岛地图已切换为等距 `TownScene`（见 `src/App.tsx`）。**本次任务不要去改 `src/assets/iso/`、`src/art/iso/`、`src/game/maps/`、`TownScene.tsx` 的任何文件。**
   - 同理，`src/assets/island-world.webp`、`src/components/Scene.tsx`、`src/components/SceneArt.tsx` 是旧主岛 Canvas 的静态预渲染，合并后主岛已不再挂载 `Scene`。**不要浪费精力重做或删除它们**（如确认是死代码，只在最终汇报里说明，留给负责人决定）。

## 二、硬性红线（违反任何一条即返工）

1. **角色与地图逻辑不动**：不改 `src/components/Girl.tsx`、`src/components/Dog.tsx`、`src/components/characters.test.ts`、`src/assets/actions/`、`src/assets/doudou.png`、`src/assets/tuantuan.png`、`src/game/world.ts` 坐标 / `ISLES` / `HOTSPOTS` / 碰撞范围。运行时角色仍是豆豆女孩 + 团团狗；规范 §3 的 Leo/Mia 仅作参考基准，不进运行时。
2. **版权红线**：`html/` 目录绝不读取搬运进游戏、绝不 `git add html`（也不提交未跟踪的 `sunlogin_service_backup.reg`、`key/`、`certs/` 等）。**禁止无脑 `git add .`**，每次显式 `git add` 具体文件路径。
3. **背景图不画人物/动物**：场景横幅底图里一律不画豆豆、团团或任何人物立绘（前端用 DOM 叠 `<Girl>`/`<Dog>`）。人物避让区与左下标签区保持干净空地。
4. **食物 vs 精灵五官规则**：食物单品与狗饭图标**不画五官、不画手脚、不画卡通笑脸**（鱼只可有自然小鱼眼）；只有营养小精灵画五官，且必须整组统一。
5. **营养科普红线**：不修改数据与文案中的科普表述（缺乏统一「长期摄入不足 / 可能」，UI 只显示「含量丰富 / 含有 / 少量」三档 `levelLabel`）；不改 `foods.ts` 的营养数值、`levelForAmount` 逻辑和任何离线语音文件（mp3 与 `voiceTexts.ts` 不动，保证 `voice.test.ts` 通过）。
6. **文字与标签程序绘制**：AI 只生成主体插画/图标，所有文字、汉字、字母（除特别允许的程序补字外）、数字、标签、连接线、按钮一律由代码/CSS 绘制，素材内禁止文字、logo、水印、品牌字标。
7. **禁止混风格、禁止半新半旧**：同一类别要么整组替换到位，要么该组不动；不要留下 30 张新 3D + 18 张旧黏土这种混杂状态。

## 三、具体任务清单（按优先级执行）

### 任务 1（P0，核心交付）：48 张食物 + 6 张狗饭 WebP 图标整批按 V1.0 重做

- 目标文件：覆盖 `src/assets/food/` 下现有 **54 个同名 `.webp` 文件**（48 食物 id 见 `src/game/nutrition/foods.ts` 的 `FOODS` 数组；6 狗饭 `dish-{recipeId}` 见 `src/game/petFood.ts` 的 `PET_RECIPES`）。**文件名一个都不能改、不能多不能少**（放同名文件后 `src/components/food/imageRegistry.ts` 会自动替换，业务 tsx 零改动）。
- 先核对 `src/assets/food/` 当前文件列表与 `FOODS`/`PET_RECIPES` 一一对应，再整批重做。
- 视觉要求（V1.0 替代旧哑光软陶）：
  - 轻拟物 3D 卡通、柔和微高光（左上大面积低对比柔光，**允许**细腻柔光，**禁止**小圆点塑料珠高光、噪点颗粒、粗黑描边、塑料感）。
  - 真实结构细节优先，不玩具化失真。易错项逐张核对：苹果高圆果身+斜果柄+绿叶（区别于番茄略扁圆+五角星萼片）、`sesame` 芝麻=木勺/浅碟盛白色小颗粒（**不是蘑菇**）、`mushroom` 褐色伞盖香菇、`potato` 土黄≠`sweet-potato` 橙红、`pork-lean` 猪瘦肉明显浅于 `beef` 牛肉、牛奶盒蓝白波浪纹无文字、橄榄油空白标签无字。
  - 6 张狗饭 `dish-*` 必须统一**同一种奶白陶瓷圆碗 + 外壁薄荷蓝条纹**，只换碗里内容物（对照交接文档任务 C 表），3/4 俯视看清内容物。
- 规格与后处理管线（必须严格执行，防止 WebP 体积膨胀）：
  1. 生图：每张带 `docs/art-reference/style-board.jpg` 作 reference，并参考 `samples/` 三张样张的质感。提示词 = 规范 §8.2 全局风格提示词 + 食物结构描述 + 分类附加（`background: transparent`, `floating with nothing beneath`, 3/4 view, `1:1`，阴影交给后处理）+ 负面约束（no face, no eyes, no mouth, no arms, no legs, no text, no letters, no logos, no watermarks, no neon, no noise/speckles, no tiny specular dots, no thick black outlines）。
  2. 后处理（Python PIL/numpy 或 sharp 写脚本批处理，脚本用完清理或放 `scripts/` 明确命名）：
     - alpha 规整：`alpha <= 6 → 0`，`alpha >= 248 → 255`（消除全画布 alpha 1~10 的「雾」与 251 不实心），仅保留真实抗锯齿过渡边；清掉白边/白晕。
     - alpha bbox 紧裁切 → 主体居中、占画布宽 **78%~84%**（fill 比例对齐 `samples/` 三张样张）→ LANCZOS 缩放到 **512×512** 透明底。
     - 接触阴影：沿轮廓底部生成暖棕色带状阴影 + 高斯模糊，**模糊后做阈值归零**避免半透明方框；物体本身 floating 生成，阴影只由后处理加。
     - 导出 WebP `method=6`，从 `q=85` 起步逐级降 q（最低不低于 q=60 画质底线），确保**食物单张 ≤ 30KB、狗饭单张 ≤ 35KB**。
  3. 自检对照：把 54 张拼成 6×9 总览图（放 `design/` 下临时检查，检查完删除或不入库），肉眼核对同风格/同光向/同大小，并缩到 64px 检查一眼可区分、苹果 vs 番茄不混。

### 任务 2（P1，代码内 SVG 插画）：营养与身体知识配图去「软陶渐变」、对齐 V1.0 色板与规范 §6

以下组件是本地 `81b6328` 提交新增的代码内 SVG 插画，目前注释和渐变仍是「软陶风」（大量 `#BCEAF4`/`#FAD3B6` 旧色与 radialGradient 球体感、圆润素体堆叠），请在**不改组件 props、交互回调、DOM 结构层级与布局尺寸 viewBox、不破坏现有 class 名与测试选择器**的前提下更新视觉：

- `src/components/food/BodyModel.tsx` 与 `src/components/food/BodyPartIcon.tsx`（7 个部位：teeth/muscle/gut/eye/blood/bone/skin）
  - 按规范 §6「知识插画规范」：解剖位置准确、引线短直且不交叉、标签胶囊不遮挡五官、不为可爱牺牲准确性（也不画写实吓人解剖）。保留现有 `CALLOUTS` 引线避让逻辑与点击交互，必要时微调坐标使引线更清晰。
  - 色板改用规范 §2：Primary Blue `#63B9E8`、Action Orange `#FFAA55`（强调 ≤10%）、Warm Cream `#FFF5DF`、Nature Green `#77C99A`、柔粉 `#F49AA5`、柔紫 `#A99AE8`、天空蓝 `#A8DDF3`、柔黄 `#FFD76B`、深棕 `#594638`（文字/轮廓，不用纯黑）、浅灰蓝 `#E9F2F5`。
  - 材质改为 V1.0 轻拟物：保留柔和大面积微高光，去掉厚重油腻的软陶径向渐变堆叠与脏暗部；圆角与卡片风格对齐规范 §7。
- `src/components/food/NutrientCompareArt.tsx` 与 `src/components/food/NutrientFlowDiagram.tsx`
  - 统一向 §2 色板靠拢（替换旧的 `#F25555` 等刺眼高饱和色为规范柔和色）；保留「食物 → 营养精灵 → 身体部位」流向动画与点击跳转回调，确保新换的 `FoodIcon`（任务 1 后的 `<img>`）和 `NutrientSprite` 尺寸对齐不溢出。
  - 文字/标签/连接线继续由 SVG/DOM 程序绘制，符合 §6 分工铁律。

### 任务 3（P1，剧情课堂与消消乐舞台视觉对齐）

- `src/components/nutrition/lesson/LessonStage.tsx`（以及必要的 `LessonMap.tsx` / `LessonPlayer.tsx` 内联 SVG 与 `src/styles.css` 中 `lp-*` 段）：
  - 课堂里内嵌的 SVG 小场景（小火车、火苗实验、砖块塔、血管管道与红细胞/氧气泡、泡泡雨、彩虹餐盘、授勋奖章等）目前偏扁平矢量或旧暖橙配色。请在**不改玩法逻辑、step 状态机、`lessonSim` 相关行为、按钮 class 和 data 属性**的前提下，把内嵌 SVG 的色值与质感统一对齐 V1.0 §2 色板和 §7 UI 圆角/阴影规范；火焰、泡泡、彩虹等图形结构保持知识含义准确（例如 `C` 组阳光/氧气标识不能被误改含义）。
  - 注意 `LessonStage.tsx` 通过 `<FoodIcon>` 引用食物，任务 1 完成后会自动变为新 3D 图标；检查各托盘/收集槽/泡泡内图标在桌面 1280px 和手机 390px 下不重叠、不撑破按钮。
- `src/components/MatchModal.tsx` 与 `src/styles.css` 中 `.match-*` 段（本次本地新增的消消乐样式）：
  - 保留所有交换/消除/下落/爆点/星星飞散动画与 `matchView.ts` 逻辑不动；仅把卡片底色、边框、HUD 胶囊的高饱和旧色（如纯黄 `#ffd24d`、深橙 `#f0851a` 大面积铺色）收敛到 V1.0 色板比例（暖奶油 `#FFF5DF` 背景为主、Primary Blue `#63B9E8` 互动、Action Orange `#FFAA55` 只做强调 ≤10%）。
  - 顶部横幅 `src/assets/match/doudou-tuantuan-match-scene.jpg` 若仍为旧软黏土风格且与生图规格冲突，可先记录到汇报中；若要重绘，需按规范 §4.2 横幅规格（1400×365 JPG ≤180KB，无人物）另行处理，不要直接拉伸其他比例图片。

### 任务 4（P2，可选，需整组决策）：9 个营养小精灵 `NutrientSprite`

- 现状：`src/assets/nutrients/` 目录不存在，运行全部走 `src/components/food/NutrientSprite.tsx` 内置 SVG 兜底（家族感已统一）。
- 只有在你确认能 9 个一次性整组做到同一五官/光影/材质基准时才做，否则**保持现有 SVG 不动**（规范允许功能/状态图标用简洁矢量）。
- 若做：生成无文字徽章的 3D 素体+统一可爱五官（或生成素体后由程序叠徽章字母/图形，避免 AI 把 `Fe`、`C` 写歪），512×512 透明 WebP ≤35KB，命名 `src/assets/nutrients/{nutrientId}.webp`（9 个 id：carbs, protein, fat, vitaminC, vitaminA, calcium, iron, vitaminD, fiber）。放入后 `NutrientSprite` 自动加载，需同步检查各引用处布局无溢出。

## 四、登记、缓存与验收流程（每一步都要做）

1. **资产登记**：在 `docs/art-reference/README.md` 表格中补充/更新本批重做记录（资源 ID 范围、用途、生成提示词摘要、审核等级自评 A/B/C；若自评 B/C 必须说明原因并修改到达标）。若产出了新的可复用样张，可在 `docs/art-reference/samples/` 补充 1~2 张（非必须，别覆盖现有 3 张基准样张除非明显更优）。
2. **PWA 缓存版本 +1**：修改 `public/sw.js` 第 1 行 `const CACHE = 'doudou-island-v20'` 为 `'doudou-island-v21'`（若拉代码后发现已被别人改得更高，则在最新数字上 +1）。注意 `public/sw.js` 只需改这一行。
3. **本地检查与构建（必须全绿）**：
   - 在仓库根目录运行 `npm test`（当前基线 36 个测试文件 / 246 个测试全过；不得通过删测试、放宽断言来凑绿，尤其是 `characters.test.ts`、`voice.test.ts`、`foodIcons.test.ts`、营养与课堂模拟测试）。
   - 运行 `npm run build`（含 `tsc --noEmit`），必须通过。
   - 检查 `src/assets/food/*.webp` 单张体积（食物 ≤30KB、狗饭 ≤35KB）与尺寸（512×512 带 alpha）。
4. **浏览器截图实测（强烈建议用无头 Edge/Chrome 或 Playwright，若环境支持）**：
   - 桌面 1280px 与手机 390px 两种宽度检查：图鉴 5 列（手机自适应列数）图标大小一致无白边方框；苹果/番茄/芝麻/土豆点开大图结构正确；身体剧场引线不交叉不挡脸；剧情课堂至少走通一节课前几步（收集/投喂/火苗舞台不报错）；消消乐能正常交换消除；页面 `document.documentElement.scrollWidth` 不超过窗口宽度。临时截图与调试脚本用完删掉，不要提交进仓库。
5. **提交与推送**：
   - 提交前先 `git pull --no-rebase origin main`，有冲突妥善解决（不要回退别人的等距地图或本地小课堂功能）。
   - 拆小提交并显式 `git add` 具体路径，例如：
     1) `assets(food): 48 食物 + 6 狗饭图标整批重做为 V1.0 轻拟物 3D 风格`（只加 `src/assets/food/*.webp` 与 `docs/art-reference/README.md`）
     2) `art(nutrition): 身体/营养关系与剧情课堂 SVG 插画对齐 V1.0 色板与材质规范`（加具体 tsx 与 `src/styles.css`、`public/sw.js`）
   - 推送 `git push origin main`。若遇代理 TLS/handshake 错误，不要改全局 git 配置，只对当前命令绕开代理与环境变量：
     `HTTP_PROXY= HTTPS_PROXY= http_proxy= https_proxy= git -c http.proxy= push origin main`
6. **完成后输出汇报**：列出重做了多少张图标、修改了哪些组件文件、`sw.js` 版本号、测试/构建结果、体积最大/最小的几张图标、自评审核等级，以及遗留问题（例如未入库的 V2.0 等距规范文档、不再挂载的旧 `Scene`/`island-world.webp` 死代码、未重绘的各玩法顶部 JPG 横幅清单）。
