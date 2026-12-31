"""食物 / 狗饭图标后处理（V2.0 §12.5）——独立于 scripts/iso-assets.py。

只做像素级清理与规格化，不做创作：
  1. 清 alpha 残底雾（AI 常留 alpha 1~6 的一层雾）；
  2. 紧裁切到主体包围盒；
  3. 等比缩放到主体长边占画布 80%（76%~84% 区间中值），居中放入 512×512 透明画布；
  4. WebP method=6，从 q=88 逐级降 q，直到体积达标（食物 ≤30KB，狗饭 ≤35KB）。

用法：python scripts/food-assets-v2.py            # 处理 design/food-v2/raw/*.png
      python scripts/food-assets-v2.py --check    # 只校验 src/assets/food/*.webp
"""
from __future__ import annotations

import sys
import json
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design" / "food-v2" / "raw"
OUT = ROOT / "src" / "assets" / "food"
CANVAS = 512
FILL = 0.80  # 主体长边 / 画布 = 80%，落在 76%~84% 区间内
LIMIT_FOOD_KB, LIMIT_DISH_KB = 30, 35


def out_name(raw_stem: str) -> str:
    """raw 文件名 → 入库文件名。

    raw 目录里生图统一带 ``food-`` / ``dish-`` 前缀便于区分来源，入库文件名必须与
    src/game/nutrition/foods.ts 的 id 及 imageRegistry 完全一致（apple.webp、
    dish-clam-corn-soup.webp），所以 ``food-`` 前缀要剥掉、``dish-`` 前缀要保留。
    """
    if raw_stem.startswith("food-"):
        return raw_stem[len("food-"):]
    return raw_stem


def clean_alpha(a: np.ndarray, cut: int = 6) -> int:
    """清掉 alpha<=cut 的雾，阈值以上线性重映射保持边缘柔和。

    cut 取 6（远低于 iso-assets.py 的 26）：芝麻、豆腐、蛋白这类浅色主体的
    抗锯齿边缘 alpha 很低，阈值太高会啃掉边缘。实测模型残底雾 alpha<=6。
    """
    removed = int(((a > 0) & (a <= cut)).sum())
    a[a <= cut] = 0
    mask = a > cut
    a[mask] = np.round((a[mask].astype(np.float32) - cut) / (255 - cut) * 255).astype(np.uint8)
    return removed


def tight_box(a: np.ndarray, solid_thr: int = 128, grow: float = 0.04):
    """主体包围盒：以实心区（alpha>=solid_thr）定位，向外扩 grow 比例的安全边距。

    不能用 alpha>0 定位：模型会在画布角落留零星 alpha 7~64 的噪点，把包围盒撑满
    整张图，主体就会被缩成一小团。用实心区定位，再外扩一点边距，抗锯齿边缘
    （alpha 7~127）照样保留在框内。
    """
    ys, xs = np.where(a >= solid_thr)
    if len(xs) == 0:
        return None
    h, w = a.shape
    gx = int(round((xs.max() - xs.min()) * grow)) + 4
    gy = int(round((ys.max() - ys.min()) * grow)) + 4
    x0 = max(0, int(xs.min()) - gx)
    y0 = max(0, int(ys.min()) - gy)
    x1 = min(w, int(xs.max()) + gx + 1)
    y1 = min(h, int(ys.max()) + gy + 1)
    return x0, y0, x1, y1


def fit(im: Image.Image) -> Image.Image:
    """等比缩放并居中放入 512 画布，主体实心区长边占 FILL（80%）。

    缩放依据是实心区（alpha>=128）的长边，不是裁切框——裁切框带了安全边距，
    用它会使得主体偏小。
    """
    a = np.array(im)[:, :, 3]
    ys, xs = np.where(a >= 128)
    solid_w, solid_h = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
    scale = CANVAS * FILL / max(solid_w, solid_h)
    w, h = im.size
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    im = im.resize((nw, nh), Image.LANCZOS)
    # 缩放后实心区中心要对齐画布中心
    a2 = np.array(im)[:, :, 3]
    ys2, xs2 = np.where(a2 >= 128)
    scx, scy = (xs2.min() + xs2.max()) / 2, (ys2.min() + ys2.max()) / 2
    ox = int(round(CANVAS / 2 - scx))
    oy = int(round(CANVAS / 2 - scy))
    canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.alpha_composite(im, (ox, oy))
    return canvas


def encode(canvas: Image.Image, limit_kb: int) -> tuple[bytes, int]:
    """method=6，从 q=88 逐级降到体积达标。"""
    data, q = b"", 40
    for q in range(88, 39, -4):
        buf = BytesIO()
        canvas.save(buf, "WEBP", quality=q, alpha_quality=100, method=6)
        data = buf.getvalue()
        if len(data) <= limit_kb * 1024:
            break
    return data, q


def ratio(canvas: Image.Image, solid_thr: int = 128) -> dict:
    """主体实心区（alpha>=solid_thr，与 fit() 同一把尺）相对画布的占比与居中偏差。

    注意必须与 fit() 的阈值一致：浅色主体（米饭、虾、豆腐、牛奶）的抗锯齿边缘和
    柔化描边 alpha 落在 128~200 之间，若复量时用 200 会把主体量小一截，
    造成「fit 时 80%、check 时 55%」的假报警。
    """
    a = np.array(canvas)[:, :, 3]
    ys, xs = np.where(a >= solid_thr)
    if len(xs) == 0:
        return {"w%": 0, "h%": 0, "cx%": 0, "cy%": 0}
    w = (xs.max() - xs.min() + 1) / CANVAS * 100
    h = (ys.max() - ys.min() + 1) / CANVAS * 100
    cx = ((xs.min() + xs.max()) / 2 - CANVAS / 2) / CANVAS * 100
    cy = ((ys.min() + ys.max()) / 2 - CANVAS / 2) / CANVAS * 100
    return {"w%": round(w, 1), "h%": round(h, 1), "cx%": round(cx, 1), "cy%": round(cy, 1)}


def process_one(src: Path, dst: Path) -> dict:
    im = Image.open(src).convert("RGBA")
    arr = np.array(im)
    cleaned = clean_alpha(arr[:, :, 3])
    box = tight_box(arr[:, :, 3])
    if box is None:
        raise SystemExit(f"{src.name}: 全透明，生成失败")
    canvas = fit(Image.fromarray(arr).crop(box))
    limit = LIMIT_DISH_KB if dst.name.startswith("dish-") else LIMIT_FOOD_KB
    data, q = encode(canvas, limit)
    dst.write_bytes(data)
    r = ratio(canvas)
    return {"file": dst.name, "kb": round(len(data) / 1024, 1), "q": q, "cleaned_px": cleaned, **r}


def run() -> None:
    files = sorted(RAW.glob("*.png"))
    if not files:
        raise SystemExit("design/food-v2/raw/ 下没有 png")
    OUT.mkdir(parents=True, exist_ok=True)
    report: dict[str, dict] = {}
    print(f"{'file':<28}{'KB':>6}{'q':>4}{'w%':>7}{'h%':>7}{'cx%':>7}{'cy%':>7}  cleaned")
    for src in files:
        name = out_name(src.stem)
        dst = OUT / f"{name}.webp"
        r = process_one(src, dst)
        report[name] = {k: r[k] for k in ("kb", "q", "w%", "h%", "cx%", "cy%", "cleaned_px")}
        print(f"{r['file']:<28}{r['kb']:>6.1f}{r['q']:>4}{r['w%']:>7}{r['h%']:>7}{r['cx%']:>7}{r['cy%']:>7}  {r['cleaned_px']}")
    # 后处理实测值落盘，供 asset-registry 与留档 JSON 读取（PIL 不回读 WebP quality）
    rp = ROOT / "design" / "food-v2" / "process-report.json"
    rp.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"report → {rp.relative_to(ROOT)}  ({len(report)} entries)")


def check() -> int:
    """校验已入库的 webp：数量、尺寸、透明、体积、主体占比。"""
    bad: list[str] = []
    files = sorted(OUT.glob("*.webp"))
    print(f"{'file':<28}{'KB':>6}{'w%':>7}{'h%':>7}{'cx%':>7}{'cy%':>7}")
    for p in files:
        im = Image.open(p).convert("RGBA")
        a = np.array(im)[:, :, 3]
        kb = p.stat().st_size / 1024
        r = ratio(im)
        print(f"{p.name:<28}{kb:>6.1f}{r['w%']:>7}{r['h%']:>7}{r['cx%']:>7}{r['cy%']:>7}")
        if im.size != (CANVAS, CANVAS):
            bad.append(f"{p.name}: 尺寸 {im.size}")
        if not (a == 0).any():
            bad.append(f"{p.name}: 不透明（没有 alpha=0 像素）")
        limit = LIMIT_DISH_KB if p.name.startswith("dish-") else LIMIT_FOOD_KB
        if kb > limit:
            bad.append(f"{p.name}: {kb:.1f}KB 超过 {limit}KB")
        if not (76 <= max(r["w%"], r["h%"]) <= 84):
            bad.append(f"{p.name}: 主体长边 {max(r['w%'], r['h%']):.1f}% 不在 76~84%")
        if abs(r["cx%"]) > 3 or abs(r["cy%"]) > 3:
            bad.append(f"{p.name}: 偏心 cx={r['cx%']}% cy={r['cy%']}%")
    print(f"\n共 {len(files)} 张，问题 {len(bad)} 项")
    for b in bad:
        print("  -", b)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(check() if "--check" in sys.argv else (run() or 0))
