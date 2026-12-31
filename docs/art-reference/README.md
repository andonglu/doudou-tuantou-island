# 美术参考资产登记（art-reference）

> **⚠️ 已弃用（deprecated，2026-12-31）**：本目录下的 `style-board.jpg`、Leo/Mia 三视图与 `samples/` 样张
> 均属 **V1.0「3D 软黏土渲染」** 画风，**不再是项目现行视觉基线**，不得作为新素材的 reference image。
> 现行基线为 **V2.0「精致手绘卡通 2D」**，见 `../art-rework-v2-prompt.md`；V2.0 参考资产登记见下表「V2.0 参考」区。

本目录是**参考资产**，不进运行时、不被 `src/` 引用。视觉标准见 `../art-rework-v2-prompt.md`（V2.0）；
V1.0 规范 `../kids-learning-art-spec-v1.md` 已归档，仅作历史追溯。

## V1.0 遗留参考（deprecated）

| 资源 ID | 文件 | 用途 | 生成方式 | 审核 |
|---|---|---|---|---|
| style-board | `style-board.jpg`（2688×1536） | ~~全局视觉基准板~~ **已弃用**，仅存档 | ImageGen 文生图 16:9，提示词=规范 §8.2 全局风格 + 五区构图 | A |
| character-boy | `character-boy-turnaround.jpg`（2688×1536） | 男孩 Leo 三视图（正/侧/背），角色身份基准（画风待按 V2.0 重绘） | ImageGen 以 style-board 为 reference 编辑生成 | A |
| character-girl | `character-girl-turnaround.jpg`（2688×1536） | 女孩 Mia 三视图（正/侧/背），角色身份基准（画风待按 V2.0 重绘） | 同上 | A |
| sample-apple | `samples/apple.webp`（512×512） | ~~新风格食物图标样张~~ **已被任务 1 整批重做取代** | ImageGen 透明底 1:1 + 后处理管线 | A |
| sample-milk | `samples/milk.webp`（512×512） | 同上（已被取代） | 同上 | A |
| sample-bread | `samples/bread.webp`（512×512） | 同上（已被取代） | 同上 | A |

## V2.0 参考（现行）

| 资源 ID | 文件 | 用途 | 状态 |
|---|---|---|---|
| v2-spec | `../art-rework-v2-prompt.md` | V2.0 画风规范（色板 §2.1、光照、描边、禁用项） | 现行 |
| v2-food-icons | `../../src/assets/food/*.webp`（54 张） | 任务 1 整批重做的食物图标，V2.0 食物图标基准 | 已上线（imageRegistry 自动替换） |
| v2-food-prompts | `../../design/prompts/art-v2-rework-prompts.json` | 食物图标 V2.0 提示词留档 | 现行 |
| v2-nutrition-ui | `../../src/components/food/paintV2.ts` | 营养 UI 组件共享描边/色板常量（`INK_W`/`INK_60`/`V2`/`inkStroke`） | 现行 |

## 使用规则

1. 生成任何新素材时，**以 V2.0 规范 + 已上线的 V2.0 食物图标为基准**，不得再传 `style-board.jpg` 作 reference。
2. 生成 Leo/Mia 相关素材时，三视图仅作**身份**（五官/比例）参考，画风一律按 V2.0 重绘。
3. 食物图标整组替换已完成（54 张），后续新增食物按 V2.0 提示词模板生成，**禁止混入 V1.0 画风**。
4. V1.0 三视图与基准板保留存档，不删除。

## 已知差异记录

- 基准板自带英文标题文字（"VISUAL STYLE BOARD" 等）：作为参考图可接受，正式素材一律禁止文字（文字由程序绘制）。
- 三视图与基准板人物细节存在轻微差异（发色深浅/刘海形状），以**三视图**为准。
