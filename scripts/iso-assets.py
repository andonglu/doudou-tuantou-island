"""等距手绘资产后处理（规范 §12.5）。

只做像素级清理与规格化，不做任何创作：
  1. 透明背景与 Alpha 检查、残留底色清理（AI 常留 alpha=3~10 的雾状残底）；
  2. 边缘清理与紧包围盒裁切（去掉无意义大面积透明留白，§14.3）；
  3. 地面纹理降对比 + 无缝化（§5.3 边界连续、§5.4 细节不抢眼）；
  4. 统一输出尺寸与 WebP 压缩（§14.2）。

用法：python scripts/iso-assets.py [ground|prop|all]
输入：design/iso/raw/*.png（AI 原图，不入库）
输出：src/assets/iso/*.webp（正式资产）
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design" / "iso" / "raw"
OUT = ROOT / "src" / "assets" / "iso"
OUT.mkdir(parents=True, exist_ok=True)


def clean_alpha(a: np.ndarray, cut: int = 26) -> int:
    """清理 AI 残留的半透明底色。

    AI 输出常在「本该全透明」的区域留 alpha 3~10 的一层雾，叠到地图上会形成
    一块淡淡的方形鬼影。低于阈值的 alpha 归零，阈值以上线性重映射保持边缘柔和。
    """
    removed = int(((a > 0) & (a <= cut)).sum())
    a[a <= cut] = 0
    mask = a > cut
    a[mask] = np.round((a[mask].astype(np.float32) - cut) / (255 - cut) * 255).astype(np.uint8)
    return removed


def tight_box(a: np.ndarray, pad: int = 2):
    """紧包围盒（alpha > 0），四周留 pad 像素避免缩放切边。"""
    ys, xs = np.where(a > 0)
    if len(xs) == 0:
        return None
    h, w = a.shape
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(w, int(xs.max()) + pad + 1)
    y1 = min(h, int(ys.max()) + pad + 1)
    return (x0, y0, x1, y1)


def flatten(rgb: np.ndarray, keep: float) -> np.ndarray:
    """降对比：把像素向全图均值收缩，只保留 keep 比例的起伏（§5.4）。"""
    f = rgb.astype(np.float32)
    mean = f.reshape(-1, 3).mean(axis=0)
    return np.clip(mean + (f - mean) * keep, 0, 255)


def seamless(rgb: np.ndarray) -> np.ndarray:
    """无缝化：减去二维线性斜面，使对边均值严格相等（§5.3）。

    AI 纹理即使写了 seamless 也常有轻微亮度漂移，平铺后出现规律亮带。
    补偿量在整幅上最多几个色阶，不破坏内部笔触。
    """
    f = rgb.astype(np.float32)
    h, w, _ = f.shape
    top, bot = f[0].mean(axis=0), f[-1].mean(axis=0)
    lef, rig = f[:, 0].mean(axis=0), f[:, -1].mean(axis=0)
    ty = (np.arange(h, dtype=np.float32) / (h - 1) - 0.5)[:, None, None]
    tx = (np.arange(w, dtype=np.float32) / (w - 1) - 0.5)[None, :, None]
    f = f - (bot - top) * ty - (rig - lef) * tx
    return np.clip(np.round(f), 0, 255).astype(np.uint8)


def edge_diff(rgb: np.ndarray) -> tuple[float, float]:
    """对边平均色差，越接近 0 越无缝。"""
    f = rgb.astype(np.float32)
    lr = float(np.abs(f[:, 0] - f[:, -1]).mean())
    tb = float(np.abs(f[0] - f[-1]).mean())
    return lr, tb


def foot_anchor(a: np.ndarray) -> tuple[float, float]:
    """物件脚底锚点：最底实心行里最长连续段的中心（§8.4 碰撞以脚底为基准）。

    不能用包围盒中线：面包、杯子把手、斜躺的铅笔都是偏心的，
    用中线会让物件「歪着站在格子里」。
    """
    solid = a > 140
    ys, _ = np.where(solid)
    if len(ys) == 0:
        return 0.5, 1.0
    h, w = solid.shape
    bot = int(ys.max())
    row = solid[bot]
    xs = np.where(row)[0]
    runs: list[list[int]] = []
    for x in xs:
        if runs and x == runs[-1][-1] + 1:
            runs[-1].append(int(x))
        else:
            runs.append([int(x)])
    longest = max(runs, key=len)
    cx = (longest[0] + longest[-1] + 1) / 2
    return round(cx / w, 3), round((bot + 1) / h, 3)


def prop(src: str, dst: str, target_h: int, quality: int = 92) -> dict:
    """透明物件：清 alpha → 紧裁切 → 等比缩到目标高 → WebP。"""
    im = Image.open(RAW / src).convert("RGBA")
    arr = np.array(im)
    removed = clean_alpha(arr[:, :, 3])
    box = tight_box(arr[:, :, 3])
    if box is None:
        raise SystemExit(f"{src}: 全透明，生成失败")
    im = Image.fromarray(arr).crop(box)
    scale = target_h / im.height
    im = im.resize((max(1, round(im.width * scale)), target_h), Image.LANCZOS)
    ax, ay = foot_anchor(np.array(im)[:, :, 3])
    path = OUT / dst
    im.save(path, "WEBP", quality=quality, alpha_quality=100, method=6)
    kb = path.stat().st_size / 1024
    print(f"  {dst:<26} {im.width:>4}x{im.height:<4} {kb:>6.1f}KB  ax={ax:.3f} ay={ay:.3f}  清残底{removed}px")
    return {"file": dst, "w": im.width, "h": im.height, "kb": round(kb, 1), "ax": ax, "ay": ay}


def building(src: str, dst: str, footprint_w: int, footprint_h: int, base: tuple[float, float, float], quality: int = 92) -> dict:
    """建筑：按 footprint 反算目标尺寸，使贴图底座与碰撞框严格重合（§6.3 / §9.3）。

    base = (底座宽度占贴图宽度的比例, 南角x比例, 南角y比例)，为**人工目检实测常量**。
    不用算法自动测：建筑轮廓上屋檐、雨棚、门前台阶、花箱都会比底座更宽或更低，
    自动测宽/测底一律被这些附属物污染（试过最宽行、轮廓斜率转折、2:1 模板匹配三种，
    在原图分辨率下均不稳定）。实测方式是把 2:1 参照菱形叠在放大图上逐栋核对墙脚。

    footprint 的世界宽度 = (w+h)*HALF_W，故贴图宽度 = 世界宽度 / 底座宽度比例。
    """
    im = Image.open(RAW / src).convert("RGBA")
    arr = np.array(im)
    removed = clean_alpha(arr[:, :, 3])
    box = tight_box(arr[:, :, 3])
    if box is None:
        raise SystemExit(f"{src}: 全透明，生成失败")
    im = Image.fromarray(arr).crop(box)
    base_ratio, ax, ay = base
    world_w = (footprint_w + footprint_h) * 32
    tw = max(1, round(world_w / base_ratio))
    th = max(1, round(im.height * tw / im.width))
    im = im.resize((tw, th), Image.LANCZOS)
    path = OUT / dst
    im.save(path, "WEBP", quality=quality, alpha_quality=100, method=6)
    kb = path.stat().st_size / 1024
    print(
        f"  {dst:<26} {tw:>4}x{th:<4} {kb:>6.1f}KB  底座{base_ratio*tw:.0f}px→{world_w}px "
        f"ax={ax:.3f} ay={ay:.3f}  清残底{removed}px"
    )
    return {"file": dst, "w": tw, "h": th, "kb": round(kb, 1), "ax": ax, "ay": ay}


def ground(src: str, dst: str, size: int, keep: float, quality: int = 88) -> dict:
    """地面纹理：降对比 → 无缝化 → 缩放 → WebP（不透明）。"""
    rgb = np.array(Image.open(RAW / src).convert("RGB"))
    before = edge_diff(rgb)
    rgb = flatten(rgb, keep)
    rgb = seamless(rgb)
    after = edge_diff(rgb)
    im = Image.fromarray(rgb).resize((size, size), Image.LANCZOS)
    path = OUT / dst
    im.save(path, "WEBP", quality=quality, method=6)
    kb = path.stat().st_size / 1024
    print(
        f"  {dst:<26} {size}x{size} {kb:>6.1f}KB  "
        f"边缘差 {before[0]:.1f}/{before[1]:.1f} → {after[0]:.1f}/{after[1]:.1f}"
    )
    return {"file": dst, "w": size, "h": size, "kb": round(kb, 1)}


def split_components(a: np.ndarray, min_area: int = 400, gap: int = 6) -> list[tuple]:
    """把一张图集按「空白间隔」切成若干独立物件的包围盒。

    不用连通域标记：AI 画的物件常带很淡的接触阴影，会把相邻物件连成一片。
    这里改用投影切分——先按行/列的实心像素密度找出空白带，再在格子内取紧包围盒。
    gap 为判定「空白」的连续行/列数阈值。
    """
    solid = a > 26
    h, w = solid.shape

    def bands(profile: np.ndarray) -> list[tuple[int, int]]:
        """把一维密度曲线切成若干非空段（允许段内出现窄于 gap 的空隙）。"""
        on = profile > 0
        out: list[tuple[int, int]] = []
        start = None
        blank = 0
        for i, v in enumerate(on):
            if v:
                if start is None:
                    start = i
                blank = 0
            elif start is not None:
                blank += 1
                if blank >= gap:
                    out.append((start, i - blank + 1))
                    start = None
        if start is not None:
            out.append((start, len(on)))
        return out

    rows = bands(solid.sum(axis=1))
    boxes: list[tuple] = []
    for y0, y1 in rows:
        cols = bands(solid[y0:y1].sum(axis=0))
        for x0, x1 in cols:
            sub = solid[y0:y1, x0:x1]
            if int(sub.sum()) < min_area:
                continue
            ys, xs = np.where(sub)
            boxes.append((x0 + int(xs.min()), y0 + int(ys.min()), x0 + int(xs.max()) + 1, y0 + int(ys.max()) + 1))
    return boxes


def sheet(src: str, jobs: list[tuple[str, int]], quality: int = 92, order: list[int] | None = None) -> None:
    """图集切分：把每个物件规格化成独立 WebP。

    jobs 为 [(输出文件名, 目标高度px), ...]。
    order 显式指定「第 i 个 job 取第 order[i] 个包围盒」，包围盒按 y 再 x 排序编号。
    AI 图集的实际排布并不总是规整的行列（物件高度差会让分行判断失效），
    所以多物件图集一律显式写 order，不依赖自动阅读顺序推断。
    """
    im = Image.open(RAW / src).convert("RGBA")
    arr = np.array(im)
    clean_alpha(arr[:, :, 3])
    boxes = split_components(arr[:, :, 3])
    ordered = sorted(boxes, key=lambda b: (b[1], b[0]))

    if len(ordered) != len(jobs):
        print(f"  ! {src}: 切出 {len(ordered)} 块，期望 {len(jobs)} 块 -> {ordered}")
        raise SystemExit(1)
    if order is not None:
        if sorted(order) != list(range(len(jobs))):
            raise SystemExit(f"{src}: order 必须是 0..{len(jobs)-1} 的排列，收到 {order}")
        ordered = [ordered[i] for i in order]
    print(f"    源块(y,x): {[(b[1], b[0]) for b in ordered]}")

    for (dst, target_h), box in zip(jobs, ordered):
        crop = Image.fromarray(arr).crop(box)
        scale = target_h / crop.height
        crop = crop.resize((max(1, round(crop.width * scale)), target_h), Image.LANCZOS)
        ax, ay = foot_anchor(np.array(crop)[:, :, 3])
        path = OUT / dst
        crop.save(path, "WEBP", quality=quality, alpha_quality=100, method=6)
        kb = path.stat().st_size / 1024
        print(f"  {dst:<26} {crop.width:>4}x{crop.height:<4} {kb:>6.1f}KB  ax={ax:.3f} ay={ay:.3f}")


# 逻辑瓦片 64x32，纹理按 4 倍密度出 256，供程序菱形裁切与整数倍缩放（§3.4）
# keep = 保留的对比比例（§5.4 地面细节不得比学习物品抢眼）
GROUND_JOBS = [
    ("草地纹理.png", "ground-grass.webp", 256, 0.50),
    ("沙滩纹理.png", "ground-sand.webp", 256, 0.38),
    ("水面纹理.png", "ground-water.webp", 256, 0.42),
    ("泥土路纹理.png", "ground-dirt.webp", 256, 0.55),
    ("石板路纹理.png", "ground-road.webp", 256, 0.40),
    ("灰石坪纹理.png", "ground-stone.webp", 256, 0.45),
]

# 建筑按 footprint 反算尺寸，保证贴图底座与碰撞框严格重合（§6.3 / §9.3）
# (原图, 输出名, footprint宽, footprint高, (底座宽占比, 南角x占比, 南角y占比))
#
# base 三元组是**人工目检实测常量**，测法：把 2:1 参照菱形叠在 3~5 倍放大图上，
# 逐栋核对墙脚交点。实测原始像素（在 200/236/200/206 高度的贴图上）：
#   b-home   177x200  W( 16,157) S( 85,192) E(164,152)  底座 148x75  ratio 1.97
#   b-school 221x236  W( 20,177) S(108,223) E(206,175)  底座 186x94  ratio 1.98
#   b-bakery 172x200  W( 16,150) S( 80,183) E(150,148)  底座 134x68  ratio 1.97
#   b-market 189x206  W(  4,162) S( 79,198) E(175,155)  底座 171x86  ratio 1.97
# 不用算法自动测：屋檐、雨棚、门前台阶、花箱都比底座更宽或更低，
# 「最宽行」「轮廓斜率转折」「2:1 模板匹配」三种自动法在原图分辨率下均被污染。
# ---- V2.1 主岛 + 四座小岛地标（概念图 → 逐个独立资产） ----
# base 三元组同样是目检实测：把 10% 网格叠在放大图上读墙脚 / 地基交点。
# 复合地标（帐篷+篝火）按**主体结构的落地菱形**量，附属篝火由独立贴图接管。
#   b-shop      西(0.04,0.80) 南(0.47,0.93) 东(0.90,0.80)
#   b-fountain  圆形池壁，椭圆落地，底 0.97
#   b-treehouse 树根+草地椭圆，底 0.90，宽 0.73
#   b-classroom 石板地基标准菱形，四角清晰
#   b-sandcastle-big 沙地基菱形
#   b-tent      仅帐篷主体（右侧篝火不算）
BUILDING_JOBS = [
    ("小屋v2.png", "b-home.webp", 4, 4, (0.836, 0.480, 0.960)),
    ("学校v2.png", "b-school.webp", 5, 4, (0.842, 0.489, 0.945)),
    ("面包店修正.png", "b-bakery.webp", 4, 3, (0.779, 0.465, 0.915)),
    ("超市v2.png", "b-market.webp", 4, 4, (0.905, 0.418, 0.961)),
    ("商店.png", "b-shop.webp", 4, 4, (0.86, 0.47, 0.93)),
    ("喷泉.png", "b-fountain.webp", 4, 4, (0.98, 0.5, 0.97)),
    ("树屋.png", "b-treehouse.webp", 4, 4, (0.73, 0.48, 0.9)),
    ("教室棚.png", "b-classroom.webp", 5, 4, (0.92, 0.5, 0.96)),
    ("沙滩城堡.png", "b-sandcastle-big.webp", 4, 4, (0.93, 0.5, 0.97)),
    ("帐篷篝火.png", "b-tent.webp", 4, 4, (0.62, 0.38, 0.93)),
]

PROP_JOBS = [
    ("果树.png", "p-appletree.webp", 132),
    ("豆豆等距.png", "c-doudou.webp", 96),
    ("团团等距.png", "c-tuantuan.webp", 62),
    # ---- V2.1 主岛地标 ----
    ("宝箱.png", "p-chest.webp", 72),
    ("蘑菇.png", "p-mushroom.webp", 88),
    ("小猫.png", "p-cat.webp", 64),
    ("木桥v2.png", "p-bridge.webp", 150),
    ("钓鱼台v2.png", "p-fishing.webp", 130),
    ("野餐飞盘.png", "p-frisbee.webp", 140),
    ("码头小船.png", "p-boat-dock.webp", 120),
    ("海底入口.png", "p-undersea.webp", 110),
    ("菜园.png", "p-garden.webp", 150),
    ("营养王国入口.png", "p-nutrition.webp", 130),
    ("果园.png", "p-orchard.webp", 150),
    ("飞行棋盘.png", "p-flightchess.webp", 150),
    ("消消乐棋盘.png", "p-match3.webp", 150),
    ("翻牌配对桌.png", "p-flipmatch.webp", 150),
    ("独立篝火.png", "p-campfire.webp", 60),
    # ---- V2.1 小岛地标 ----
    ("声调转盘.png", "p-tonewheel.webp", 110),
    ("声调圆牌.png", "p-toneplate.webp", 100),
    ("字母积木.png", "p-letterblocks.webp", 90),
    ("大扇贝.png", "p-clam-open.webp", 120),
    ("闭合扇贝.png", "p-clam-closed.webp", 120),
]

# 图集切分：(原图, [(输出名, 目标高), ...], order)
# order 的下标是「按 (y, x) 排序后的包围盒序号」，全部显式写明，
# 已用各物件长宽比与源块长宽比逐一核对过，避免张冠李戴。
SHEET_JOBS = [
    ("道具组A.png", [
        ("p-tree.webp", 128),
        ("p-bush.webp", 56),
        ("p-fence.webp", 52),
        ("p-bench.webp", 48),
    ], [0, 1, 3, 2]),
    ("道具组B.png", [
        ("p-parasol.webp", 96),
        ("p-palm.webp", 118),
        ("p-pier.webp", 46),
        ("p-pebble.webp", 30),
    ], [0, 1, 2, 3]),
    ("学习物品A.png", [
        ("i-apple.webp", 44),
        ("i-milk.webp", 52),
        ("i-bread.webp", 38),
        ("i-book.webp", 46),
    ], [1, 0, 3, 2]),
    ("学习物品B.png", [
        ("i-chair.webp", 60),
        ("i-cup.webp", 40),
        ("i-pencil.webp", 30),
    ], [0, 1, 2]),
    ("道具组C.png", [
        ("p-lamp.webp", 92),
        ("p-mailbox.webp", 62),
        ("p-crate.webp", 44),
        ("p-sign.webp", 60),
        ("p-starfish.webp", 26),
        ("p-shell.webp", 28),
    ], [0, 1, 2, 3, 4, 5]),
    ("植物组D.png", [
        ("p-flowers.webp", 40),
        ("p-grass.webp", 30),
        ("p-rock.webp", 34),
        ("p-sandcastle.webp", 46),
    ], [1, 3, 2, 0]),
]


def main() -> None:
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    print("等距资产后处理（§12.5）")
    if which in ("all", "ground"):
        print("\n[地面纹理] 降对比 + 无缝化")
        for src, dst, size, keep in GROUND_JOBS:
            if (RAW / src).exists():
                ground(src, dst, size, keep)
            else:
                print(f"  跳过 {src}（尚未生成）")
    if which in ("all", "building"):
        print("\n[建筑] 按 footprint 反算尺寸 + 底座锚点")
        for src, dst, fw, fh, base in BUILDING_JOBS:
            if (RAW / src).exists():
                building(src, dst, fw, fh, base)
            else:
                print(f"  跳过 {src}（尚未生成）")
    if which in ("all", "prop"):
        print("\n[透明物件] 清残底 + 紧裁切")
        for src, dst, h in PROP_JOBS:
            if (RAW / src).exists():
                prop(src, dst, h)
            else:
                print(f"  跳过 {src}（尚未生成）")
    if which in ("all", "sheet"):
        print("\n[图集切分] 按阅读顺序拆成独立物件")
        for src, jobs, order in SHEET_JOBS:
            if (RAW / src).exists():
                print(f"  {src}")
                sheet(src, jobs, order=order)
            else:
                print(f"  跳过 {src}（尚未生成）")
    print("\n完成")


if __name__ == "__main__":
    main()