# 美术参考资产登记（art-reference）

本目录是**参考资产**，不进运行时、不被 `src/` 引用。视觉标准见 `../kids-learning-art-spec-v1.md`。

| 资源 ID | 文件 | 用途 | 生成方式 | 审核 |
|---|---|---|---|---|
| style-board | `style-board.jpg`（2688×1536） | 全局视觉基准板：人物+场景+食物图标+UI 卡片+色板，所有后续生成的统一视觉锚点 | ImageGen 文生图 16:9，提示词=规范 §8.2 全局风格 + 五区构图 | A |
| character-boy | `character-boy-turnaround.jpg`（2688×1536） | 男孩 Leo 三视图（正/侧/背），角色身份唯一基准 | ImageGen 以 style-board 为 reference 编辑生成 | A |
| character-girl | `character-girl-turnaround.jpg`（2688×1536） | 女孩 Mia 三视图（正/侧/背），角色身份唯一基准 | 同上 | A |
| sample-apple | `samples/apple.webp`（512×512，11.1KB q85） | 新风格食物图标样张，待确认后整批重做的基准 | ImageGen 透明底 1:1 + 后处理管线（alpha 规整/裁切/接触阴影） | A |
| sample-milk | `samples/milk.webp`（512×512，11.0KB q85） | 同上（玻璃瓶+蓝纸盖，fill 0.88） | 同上 | A |
| sample-bread | `samples/bread.webp`（512×512，21.9KB q85） | 同上（吐司 loaf 带切面） | 同上 | A |

## 使用规则

1. 生成任何新素材时，把 `style-board.jpg` 作为 reference image 传入，保持同族风格。
2. 生成 Leo/Mia 相关素材时，必须带对应三视图作 reference，身份（五官/服装/比例）不可变。
3. 食物图标整批重做以 `samples/` 三张为材质与光影基准；**整组替换，禁止半新半旧**。
4. 运行时角色（豆豆/团团）组件不动；Leo/Mia 仅作为未来 3D 化/英语玩法的角色基准。

## 已知差异记录

- 基准板自带英文标题文字（"VISUAL STYLE BOARD" 等）：作为参考图可接受，正式素材一律禁止文字（文字由程序绘制）。
- 三视图与基准板人物细节存在轻微差异（发色深浅/刘海形状），以**三视图**为准。