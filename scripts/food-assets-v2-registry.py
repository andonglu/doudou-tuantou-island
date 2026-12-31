"""把 V2.0 食物图标的提示词与实测元数据回填到留档 JSON，并生成 docs/asset-registry.md。

数据源：
- design/food-v2/batch-descriptions.json  —— 每张图的 Subject 描述（Level 3 SHAPE/ACCURACY）
- design/food-v2/raw/*.png                 —— 原图（用脚本重算体积/占比，不依赖旧日志）
- C:/Users/lu/AppData/Local/Temp/{food,pet}_meta.json —— vite-node 从 foods.ts / petFood.ts 导出的权威 id/name

用法：python scripts/food-assets-v2-registry.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design" / "food-v2" / "raw"
OUT = ROOT / "src" / "assets" / "food"
DESC = ROOT / "design" / "food-v2" / "batch-descriptions.json"
PROMPTS_JSON = ROOT / "design" / "prompts" / "art-v2-rework-prompts.json"
REGISTRY_MD = ROOT / "docs" / "asset-registry.md"
META_DIR = Path("C:/Users/lu/AppData/Local/Temp")

# 与 art-v2-rework-prompts.json 中样张一致的用途文案
FOOD_PURPOSE = (
    'Nutrition encyclopedia icon for the food id "{id}" ({cn}); shown in the {cat} category list, '
    "the food detail dialog, pairing suggestions and the match-3 board."
)
DISH_PURPOSE = (
    'Pet dish icon for recipe id "{id}" ({cn}) in the pet-cooking kitchen; all six pet dishes share '
    "this exact same bowl so the child recognizes them as a set."
)
BOWL = (
    "A round shallow cream-white ceramic bowl with one thin mint-blue stripe around the outer wall, "
    "seen from a raised three-quarter angle so the rim is an ellipse and the inside is visible. "
)
CATEGORY_CN = {
    "fruit": "水果类", "vegetable": "蔬菜类", "grain": "谷物薯类", "protein": "肉蛋鱼类",
    "dairy": "奶制品", "legume": "豆类", "nuts": "坚果种子", "oil": "油脂类",
}


def head_of(category: str) -> str:
    return {
        "fruit": "a fruit icon", "vegetable": "a vegetable icon", "grain": "a grain or staple food icon",
        "protein": "a protein food icon", "dairy": "a dairy product icon", "legume": "a legume or soy product icon",
        "nuts": "a nuts and seeds icon", "oil": "an oil-rich food icon",
    }[category]


def build_prompts() -> dict:
    d = json.loads(DESC.read_text(encoding="utf-8"))
    foods = json.loads((META_DIR / "food_meta.json").read_text(encoding="utf-8"))
    pets = json.loads((META_DIR / "pet_meta.json").read_text(encoding="utf-8"))
    sample_ids = {"apple", "sesame"}  # 样张已人工定稿，保留 JSON 里原有文案
    # 苹果样张 v1 因缺这句被压成砖红/暗调；v2 实际生成时补上了，留档要与实际一致
    VIVID = "Use vivid, bright, cheerful colors; do not darken or brown the overall image. "

    out: dict[str, dict] = {}
    for f in foods:
        if f["id"] in sample_ids:
            continue
        subject = d["foods"][f["id"]]
        prompt = (
            f"Create a hand-painted 2D cartoon game icon of {head_of(f['category'])}. "
            f"{d['style']} Use vivid, bright, cheerful colors; do not darken or brown the overall image. "
            f"Subject: {subject} {d['common']}"
        )
        out[f["id"]] = {
            "level3_fields": {
                "NAME": f"{f['id']} ({f['name']})",
                "PURPOSE": FOOD_PURPOSE.format(id=f["id"], cn=f["name"], cat=CATEGORY_CN[f["category"]]),
                "SHAPE": subject,
                "REFERENCE": "Match the approved V2.0 hand-painted food set (apple, sesame): soft color blocks, "
                             "thin warm-brown contour blended into the paint, gentle upper-left light.",
                "ACCURACY": "Accurate real-world structure and colors for a 6-12 year old. No face, no eyes, "
                            "no mouth, no arms or legs (a fish may keep one small natural eye). "
                            "No text, no logo, no watermark.",
            },
            "full_prompt": prompt,
        }

    for p in pets:
        if p["id"] == "clam-corn-soup":
            continue  # 狗饭样张，保留 JSON 里原有文案
        rid = p["id"]
        subject = d["dishes"][rid]
        prompt = (
            "Create a hand-painted 2D cartoon game icon of a pet dish. "
            f"{d['style']} Use vivid, bright, cheerful colors; do not darken or brown the overall image. "
            "Image 1 is the reference for the bowl: keep exactly the same round shallow cream-white ceramic bowl "
            "with one thin mint-blue stripe around the outer wall, the same raised three-quarter angle, the same "
            "rim ellipse, the same size and position on the canvas. Only change what is inside the bowl. "
            f"Inside the bowl: {subject} Food is only inside the bowl, never spilling. "
            "The background around the bowl must be completely empty and transparent (alpha 0), nothing else on "
            "the canvas: no plate, no floor, no gradient wash, no vignette, no haze, no speckles, no noise, no "
            "dots, no cast shadow, no contact shadow, no drop shadow. No face, no eyes, no mouth, no arms or "
            "legs. No steam. No text, no logo, no watermark. Avoid 3D render appearance, pixel art, flat generic "
            "clipart, photorealism, neon colors, excessive gradients and texture noise. Suitable for a polished "
            "commercial children's game."
        )
        out[f"dish-{rid}"] = {
            "level3_fields": {
                "NAME": f"{rid} in a cream ceramic bowl ({p['name']})",
                "PURPOSE": DISH_PURPOSE.format(id=rid, cn=p["name"]),
                "SHAPE": BOWL + f"Inside: {subject} The bowl is the dominant shape; food is only inside the bowl.",
                "REFERENCE": "Reference image 1 = approved dish-clam-corn-soup bowl; bowl shape, stripe, angle and "
                             "canvas position must be identical across all pet dishes.",
                "ACCURACY": f"A real home-cooked {rid.replace('-', ' ')}. Cream ceramic bowl with one mint-blue outer "
                            "stripe. No steam, no face, no eyes, no mouth, no spoon. No text, no logo, no watermark.",
            },
            "full_prompt": prompt,
            "reference_image": "design/food-v2/raw/dish-clam-corn-soup.png",
        }
    return out


def measure(name: str, report: dict) -> dict:
    """体积与透明底占比现算；quality 读 run() 落盘的 process-report.json（PIL 不回读 q）。"""
    p = OUT / f"{name}.webp"
    im = Image.open(p).convert("RGBA")
    hist = im.getchannel("A").histogram()
    return {
        "q": report[name]["q"],
        "kb": round(p.stat().st_size / 1024, 1),
        "transparent_pct": round(100 - sum(hist[7:]) / float(im.width * im.height), 1),
    }


def main() -> int:
    prompts = build_prompts()
    print(f"built {len(prompts)} prompts (expect 51)")

    # 1) 回填留档 JSON
    doc = json.loads(PROMPTS_JSON.read_text(encoding="utf-8"))
    doc["assets"].update(prompts)
    doc["postprocess"] = {
        "script": "scripts/food-assets-v2.py",
        "alpha_clean": "alpha<=6 归零后线性重映射",
        "crop": "alpha>=128 实心区定位，外扩 4% + 4px",
        "fit": "实心区长边 = 画布 80%，实心区中心对齐画布中心",
        "encode": "LANCZOS 512x512 → WebP method=6，q 从 88 步进 -4 降到 40 直到食物<=30KB / 狗饭<=35KB",
    }
    doc["generation_notes"] = [
        "生图：ImageGen，background=transparent，1:1，输出 2048x2048 RGBA PNG。",
        "食物类为纯文生图；6 张狗饭为参考图编辑模式（参考图 = dish-clam-corn-soup 样张），保证碗型一致。",
        "提示词必须在画风段后加 'Use vivid, bright, cheerful colors; do not darken or brown the overall image'，"
        "否则模型会因暖棕描边指令把整体压成暗调（apple v1 教训）。",
        "偶发 fetch failed 不扣积分，原参数重试即可；偶发透明底损坏（背景出现大量 alpha 噪点），"
        "需在提示词里强化 'no speckles, no noise, no dots' 后重生成。",
    ]
    PROMPTS_JSON.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 2) 每张图落盘 .prompt.txt（3 张样张的文件由人工定稿维护，脚本不覆盖）
    for k, v in prompts.items():
        (RAW / f"{'food-' if not k.startswith('dish-') else ''}{k}.prompt.txt").write_text(
            v["full_prompt"], encoding="utf-8")

    # 3) 资产登记表
    foods = json.loads((META_DIR / "food_meta.json").read_text(encoding="utf-8"))
    pets = json.loads((META_DIR / "pet_meta.json").read_text(encoding="utf-8"))
    rows = []
    for f in foods:
        rows.append((f["id"], f["name"], CATEGORY_CN[f["category"]], f["category"], "food"))
    for p in pets:
        rows.append((f"dish-{p['id']}", p["name"], "狗饭（宠物菜谱）", "pet-dish", "dish"))

    lines = [
        "# 资产登记表（asset-registry）",
        "",
        "> 本表登记 `src/assets/` 下所有正式入库的位图资产，字段遵循《儿童英语浏览器 2D 探索游戏视觉与地图设计规范》V2.0 §15.3。",
        "> 状态纪律：未核验标 `review`；通过 §16 验收九项检查、`npm test` 与 `npm run build` 后才标 `approved`；"
        "正式地图只能引用 `approved` 资产。",
        "",
        "## 食物图标（`src/assets/food/`，54 张）",
        "",
        "- **基线**：V2.0「精致手绘卡通 2D」。替换的是 81b6328 / 998d1f5 等提交产出的旧「3D 软黏土渲染 / 软陶渐变矢量」风格。",
        "- **数量口径**：48 个食物 id 以 `src/game/nutrition/foods.ts` 的 `FOODS` 为准，6 个狗饭 `dish-{recipeId}` 以 `src/game/petFood.ts` 的 `PET_RECIPES` 为准；文件名数量不变，经 `imageRegistry` 自动替换，业务 tsx 零改动。",
        "- **提示词全文**：[`design/prompts/art-v2-rework-prompts.json`](../design/prompts/art-v2-rework-prompts.json)。",
        "- **生成方式**：ImageGen 文生图（食物）/ 参考图编辑（狗饭，参考图为 `dish-clam-corn-soup` 样张以保证碗型一致），输出 2048×2048 RGBA PNG。",
        "- **后处理**：[`scripts/food-assets-v2.py`](../scripts/food-assets-v2.py)（独立于 `iso-assets.py`，未改动后者）。",
        "- **公共字段**：`canvasSize` 512×512 ｜ `format` WebP（method=6）｜ `anchor` 画布中心 ｜ `projection` 无（UI 贴纸）｜ "
        "`lightDirection` 左上 ｜ `animation` 无 ｜ `collision` 无 ｜ `source` ImageGen + food-assets-v2.py ｜ `license` 项目自有 ｜ `version` v2.0 ｜ "
        "`prompt` 见留档 JSON 对应 `assets.<id>.full_prompt`。",
        "",
        "| assetId | name | category | file | KB | q | 透明底占比 | status | 备注 |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    qmap = json.loads((ROOT / "design" / "food-v2" / "process-report.json").read_text(encoding="utf-8"))
    for aid, name, cat_cn, _, kind in rows:
        m = measure(aid, qmap)
        note = ""
        if kind == "dish":
            note = "统一奶白陶瓷碗 + 薄荷蓝外条纹"
        lines.append(
            f"| `{aid}` | {name} | {cat_cn} | `src/assets/food/{aid}.webp` | {m['kb']} | {m['q']} | {m['transparent_pct']}% | review | {note} |"
        )
    lines += [
        "",
        "## 状态变更记录",
        "",
        "| 日期 | 范围 | 变更 |",
        "|---|---|---|",
        "| 2026-12-31 | 54 张食物/狗饭图标 | 由 V1 旧风格整批重做为 V2.0 手绘风，`review` → 待九项检查 + 测试构建通过后转 `approved` |",
        "",
    ]
    REGISTRY_MD.write_text("\n".join(lines), encoding="utf-8")
    print(f"registry rows: {len(rows)} (expect 54)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
