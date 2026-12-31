# 资产登记表（asset-registry）

> 本表登记 `src/assets/` 下所有正式入库的位图资产，字段遵循《儿童英语浏览器 2D 探索游戏视觉与地图设计规范》V2.0 §15.3。
> 状态纪律：未核验标 `review`；通过 §16 验收九项检查、`npm test` 与 `npm run build` 后才标 `approved`；正式地图只能引用 `approved` 资产。

## 食物图标（`src/assets/food/`，54 张）

- **基线**：V2.0「精致手绘卡通 2D」。替换的是 81b6328 / 998d1f5 等提交产出的旧「3D 软黏土渲染 / 软陶渐变矢量」风格。
- **数量口径**：48 个食物 id 以 `src/game/nutrition/foods.ts` 的 `FOODS` 为准，6 个狗饭 `dish-{recipeId}` 以 `src/game/petFood.ts` 的 `PET_RECIPES` 为准；文件名数量不变，经 `imageRegistry` 自动替换，业务 tsx 零改动。
- **提示词全文**：[`design/prompts/art-v2-rework-prompts.json`](../design/prompts/art-v2-rework-prompts.json)。
- **生成方式**：ImageGen 文生图（食物）/ 参考图编辑（狗饭，参考图为 `dish-clam-corn-soup` 样张以保证碗型一致），输出 2048×2048 RGBA PNG。
- **后处理**：[`scripts/food-assets-v2.py`](../scripts/food-assets-v2.py)（独立于 `iso-assets.py`，未改动后者）。
- **公共字段**：`canvasSize` 512×512 ｜ `format` WebP（method=6）｜ `anchor` 画布中心 ｜ `projection` 无（UI 贴纸）｜ `lightDirection` 左上 ｜ `animation` 无 ｜ `collision` 无 ｜ `source` ImageGen + food-assets-v2.py ｜ `license` 项目自有 ｜ `version` v2.0 ｜ `prompt` 见留档 JSON 对应 `assets.<id>.full_prompt`。

| assetId | name | category | file | KB | q | 透明底占比 | status | 备注 |
|---|---|---|---|---|---|---|---|---|
| `apple` | 苹果 | 水果类 | `src/assets/food/apple.webp` | 22.3 | 88 | 99.5% | approved |  |
| `banana` | 香蕉 | 水果类 | `src/assets/food/banana.webp` | 22.7 | 88 | 99.7% | approved |  |
| `orange` | 橙子 | 水果类 | `src/assets/food/orange.webp` | 26.8 | 88 | 99.6% | approved |  |
| `strawberry` | 草莓 | 水果类 | `src/assets/food/strawberry.webp` | 22.8 | 88 | 99.6% | approved |  |
| `carrot` | 胡萝卜 | 蔬菜类 | `src/assets/food/carrot.webp` | 22.3 | 88 | 99.8% | approved |  |
| `tomato` | 番茄 | 蔬菜类 | `src/assets/food/tomato.webp` | 21.7 | 88 | 99.5% | approved |  |
| `broccoli` | 西兰花 | 蔬菜类 | `src/assets/food/broccoli.webp` | 29.0 | 80 | 99.7% | approved |  |
| `cabbage` | 白菜 | 蔬菜类 | `src/assets/food/cabbage.webp` | 28.7 | 84 | 99.7% | approved |  |
| `rice` | 米饭 | 谷物薯类 | `src/assets/food/rice.webp` | 26.1 | 88 | 99.8% | approved |  |
| `corn` | 玉米 | 谷物薯类 | `src/assets/food/corn.webp` | 29.6 | 84 | 99.7% | approved |  |
| `bread` | 面包 | 谷物薯类 | `src/assets/food/bread.webp` | 18.5 | 88 | 99.6% | approved |  |
| `sweet-potato` | 红薯 | 谷物薯类 | `src/assets/food/sweet-potato.webp` | 17.2 | 88 | 99.7% | approved |  |
| `egg` | 鸡蛋 | 肉蛋鱼类 | `src/assets/food/egg.webp` | 14.9 | 88 | 99.6% | approved |  |
| `fish` | 鱼肉 | 肉蛋鱼类 | `src/assets/food/fish.webp` | 28.0 | 88 | 99.7% | approved |  |
| `chicken` | 鸡肉 | 肉蛋鱼类 | `src/assets/food/chicken.webp` | 16.9 | 88 | 99.7% | approved |  |
| `beef` | 牛肉 | 肉蛋鱼类 | `src/assets/food/beef.webp` | 21.0 | 88 | 99.7% | approved |  |
| `milk` | 牛奶 | 奶制品 | `src/assets/food/milk.webp` | 19.1 | 88 | 99.6% | approved |  |
| `yogurt` | 酸奶 | 奶制品 | `src/assets/food/yogurt.webp` | 20.0 | 88 | 99.5% | approved |  |
| `cheese` | 奶酪 | 奶制品 | `src/assets/food/cheese.webp` | 22.6 | 88 | 99.6% | approved |  |
| `tofu` | 豆腐 | 豆类 | `src/assets/food/tofu.webp` | 27.0 | 88 | 99.5% | approved |  |
| `soybean` | 黄豆 | 豆类 | `src/assets/food/soybean.webp` | 29.3 | 88 | 99.8% | approved |  |
| `soy-milk` | 豆浆 | 豆类 | `src/assets/food/soy-milk.webp` | 19.0 | 88 | 99.6% | approved |  |
| `red-bean` | 红豆 | 豆类 | `src/assets/food/red-bean.webp` | 27.2 | 88 | 99.8% | approved |  |
| `walnut` | 核桃 | 坚果种子 | `src/assets/food/walnut.webp` | 24.9 | 88 | 99.7% | approved |  |
| `peanut` | 花生 | 坚果种子 | `src/assets/food/peanut.webp` | 26.0 | 88 | 99.7% | approved |  |
| `sesame` | 芝麻 | 坚果种子 | `src/assets/food/sesame.webp` | 28.7 | 88 | 99.8% | approved |  |
| `almond` | 杏仁 | 坚果种子 | `src/assets/food/almond.webp` | 19.1 | 88 | 99.7% | approved |  |
| `avocado` | 牛油果 | 油脂类 | `src/assets/food/avocado.webp` | 25.9 | 88 | 99.6% | approved |  |
| `olive-oil` | 橄榄油 | 油脂类 | `src/assets/food/olive-oil.webp` | 16.0 | 88 | 99.8% | approved |  |
| `butter` | 黄油 | 油脂类 | `src/assets/food/butter.webp` | 18.1 | 88 | 99.7% | approved |  |
| `kiwi` | 猕猴桃 | 水果类 | `src/assets/food/kiwi.webp` | 21.4 | 88 | 99.7% | approved |  |
| `pear` | 梨 | 水果类 | `src/assets/food/pear.webp` | 23.7 | 88 | 99.7% | approved |  |
| `watermelon` | 西瓜 | 水果类 | `src/assets/food/watermelon.webp` | 24.6 | 88 | 99.7% | approved |  |
| `blueberry` | 蓝莓 | 水果类 | `src/assets/food/blueberry.webp` | 26.5 | 88 | 99.6% | approved |  |
| `mango` | 芒果 | 水果类 | `src/assets/food/mango.webp` | 19.1 | 88 | 99.6% | approved |  |
| `spinach` | 菠菜 | 蔬菜类 | `src/assets/food/spinach.webp` | 28.7 | 76 | 99.7% | approved |  |
| `pumpkin` | 南瓜 | 蔬菜类 | `src/assets/food/pumpkin.webp` | 20.7 | 88 | 99.6% | approved |  |
| `bell-pepper` | 甜椒 | 蔬菜类 | `src/assets/food/bell-pepper.webp` | 22.2 | 88 | 99.5% | approved |  |
| `cucumber` | 黄瓜 | 蔬菜类 | `src/assets/food/cucumber.webp` | 19.5 | 88 | 99.8% | approved |  |
| `mushroom` | 香菇 | 蔬菜类 | `src/assets/food/mushroom.webp` | 19.3 | 88 | 99.6% | approved |  |
| `green-bean` | 四季豆 | 蔬菜类 | `src/assets/food/green-bean.webp` | 24.0 | 88 | 99.8% | approved |  |
| `noodles` | 面条 | 谷物薯类 | `src/assets/food/noodles.webp` | 27.1 | 80 | 99.7% | approved |  |
| `oats` | 燕麦片 | 谷物薯类 | `src/assets/food/oats.webp` | 28.7 | 84 | 99.8% | approved |  |
| `mantou` | 馒头 | 谷物薯类 | `src/assets/food/mantou.webp` | 20.0 | 88 | 99.7% | approved |  |
| `potato` | 土豆 | 谷物薯类 | `src/assets/food/potato.webp` | 16.7 | 88 | 99.6% | approved |  |
| `shrimp` | 虾 | 肉蛋鱼类 | `src/assets/food/shrimp.webp` | 20.8 | 88 | 99.9% | approved |  |
| `pork-lean` | 猪瘦肉 | 肉蛋鱼类 | `src/assets/food/pork-lean.webp` | 24.3 | 88 | 99.6% | approved |  |
| `mung-bean` | 绿豆 | 豆类 | `src/assets/food/mung-bean.webp` | 27.9 | 80 | 99.8% | approved |  |
| `dish-clam-corn-soup` | 蛤蜊玉米汤 | 狗饭（宠物菜谱） | `src/assets/food/dish-clam-corn-soup.webp` | 24.0 | 88 | 99.6% | approved | 统一奶白陶瓷碗 + 薄荷蓝外条纹 |
| `dish-chicken-carrot-porridge` | 鸡肉胡萝卜粥 | 狗饭（宠物菜谱） | `src/assets/food/dish-chicken-carrot-porridge.webp` | 23.7 | 88 | 99.6% | approved | 统一奶白陶瓷碗 + 薄荷蓝外条纹 |
| `dish-beef-sweetpotato-bowl` | 牛肉红薯拌饭 | 狗饭（宠物菜谱） | `src/assets/food/dish-beef-sweetpotato-bowl.webp` | 27.1 | 88 | 99.6% | approved | 统一奶白陶瓷碗 + 薄荷蓝外条纹 |
| `dish-fish-egg-custard` | 鱼肉蒸蛋羹 | 狗饭（宠物菜谱） | `src/assets/food/dish-fish-egg-custard.webp` | 22.5 | 88 | 99.6% | approved | 统一奶白陶瓷碗 + 薄荷蓝外条纹 |
| `dish-beef-cabbage-balls` | 牛肉白菜小丸子 | 狗饭（宠物菜谱） | `src/assets/food/dish-beef-cabbage-balls.webp` | 26.8 | 88 | 99.6% | approved | 统一奶白陶瓷碗 + 薄荷蓝外条纹 |
| `dish-egg-tofu-custard` | 鸡蛋豆腐羹 | 狗饭（宠物菜谱） | `src/assets/food/dish-egg-tofu-custard.webp` | 22.6 | 88 | 99.6% | approved | 统一奶白陶瓷碗 + 薄荷蓝外条纹 |

## 状态变更记录

| 日期 | 范围 | 变更 |
|---|---|---|
| 2026-12-31 | 54 张食物/狗饭图标 | 由 V1 旧风格整批重做为 V2.0 手绘风，`review` → 待九项检查 + 测试构建通过后转 `approved` |
