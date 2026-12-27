
#!/usr/bin/env python3

"""Generate DayFlow app icons in PNG and ICO formats."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build"

SIZE = 1024
SS = 3
S = SIZE * SS

# Palette
BG = "#D9EEF2"
PAPER = "#FAF8F4"
INK = "#2A2A2A"
PINK = "#E8A0B5"
TEAL = "#3AA8B5"
TEAL_SOFT = "#6BB8C8"
GREEN = "#7BC45A"
YELLOW = "#F6E27A"
DAY_PINK = "#D68CA8"
DAY_GRAY = "#5A5A5A"
RED = "#C94A4A"
FUR = "#F6C078"
EAR = "#D68E60"
EAR_INNER = "#C77E54"
MUZZLE = "#F3D7BC"
TONGUE = "#E8707A"
GRID = "#B0BEC4"
SHADOW = "#A8DDE2"
WHITE = "#FFFFFF"


def p(v):
    return int(round(v * SS))


def box(coords):
    return tuple(p(v) for v in coords)


def rounded(draw, coords, radius, fill, outline=None, width=0):
    draw.rounded_rectangle(
        box(coords),
        radius=p(radius),
        fill=fill,
        outline=outline,
        width=p(width) if width else 0,
    )


def ellipse(draw, coords, fill, outline=None, width=0):
    draw.ellipse(
        box(coords),
        fill=fill,
        outline=outline,
        width=p(width) if width else 0,
    )


def draw_puppy(img):
    """Draw a friendly floppy-eared puppy peeking over the board."""

    dog = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(dog)

    # Floppy ears attached to the crown and hanging beside the cheeks
    ellipse(d, (500, 525, 716, 852), EAR, INK, 14)
    ellipse(d, (758, 525, 966, 852), EAR, INK, 14)

    # Inner ear shading
    ellipse(d, (536, 570, 680, 804), EAR_INNER)
    ellipse(d, (792, 570, 930, 804), EAR_INNER)

    # Rounded puppy head
    rounded(d, (594, 500, 884, 820), 100, FUR, INK, 14)

    # Eyes
    ellipse(d, (638, 626, 696, 688), INK)
    ellipse(d, (784, 640, 842, 702), INK)

    # Eye highlights
    ellipse(d, (650, 636, 668, 654), WHITE)
    ellipse(d, (796, 650, 814, 668), WHITE)

    # Cream muzzle
    ellipse(d, (678, 690, 816, 798), MUZZLE)

    # Nose
    ellipse(d, (728, 706, 786, 750), INK)

    # Smile
    d.arc(
        box((696, 727, 816, 798)),
        start=5,
        end=175,
        fill=INK,
        width=p(10),
    )

    # Tongue
    rounded(d, (740, 758, 782, 814), 18, TONGUE)
    d.line(
        box((761, 770, 761, 798)),
        fill="#C44E5D",
        width=p(4),
    )

    # Paws resting on the planner
    ellipse(d, (550, 800, 696, 898), FUR, INK, 14)
    ellipse(d, (806, 804, 950, 900), FUR, INK, 14)

    # Paw details
    d.arc(
        box((580, 828, 666, 878)),
        start=260,
        end=80,
        fill=INK,
        width=p(6),
    )
    d.arc(
        box((836, 830, 922, 880)),
        start=260,
        end=80,
        fill=INK,
        width=p(6),
    )

    img.alpha_composite(dog)


def draw_icon():
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Rounded pastel background
    rounded(d, (32, 32, 992, 992), 205, BG)

    # Soft shadow behind the planner
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)

    rounded(sd, (132, 162, 890, 900), 68, SHADOW)
    shadow = shadow.filter(ImageFilter.GaussianBlur(p(8)))
    img.alpha_composite(shadow)

    # Planner board
    board = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    bd = ImageDraw.Draw(board)

    board_box = (116, 132, 888, 884)

    # Dark outline
    rounded(bd, board_box, 64, INK)

    # Pink header
    rounded(bd, (134, 150, 870, 866), 52, PINK)

    # Cream paper body
    bd.rectangle(box((134, 270, 870, 866)), fill=PAPER)

    # Seven day markers
    colors = [
        TEAL,
        GREEN,
        YELLOW,
        TEAL_SOFT,
        DAY_PINK,
        DAY_GRAY,
        RED,
    ]

    pill_w = 84
    pill_h = 54
    gap = 13
    start_x = 164
    y = 218

    for i, color in enumerate(colors):
        x = start_x + i * (pill_w + gap)

        rounded(
            bd,
            (x, y, x + pill_w, y + pill_h),
            25,
            color,
        )

    # Weekly grid
    for i in range(1, 7):
        x = 164 + i * 100

        bd.line(
            box((x, 344, x, 808)),
            fill=GRID,
            width=p(7),
        )

    for y in (438, 548, 658, 768):
        bd.line(
            box((164, y, 840, y)),
            fill=GRID,
            width=p(7),
        )

    # Red marker checkmark
    bd.line(
        [
            box((214, 760)),
            box((264, 812)),
            box((364, 696)),
        ],
        fill=RED,
        width=p(22),
        joint="curve",
    )

    # Clip board to its rounded shape
    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)

    rounded(md, board_box, 64, 255)

    img.paste(board, (0, 0), mask)

    # Puppy overlaps the lower-right corner
    draw_puppy(img)

    # Supersampling for clean edges
    return img.resize(
        (SIZE, SIZE),
        Image.Resampling.LANCZOS,
    )


def save_png(path, image):
    path.parent.mkdir(parents=True, exist_ok=True)

    image.save(
        path,
        format="PNG",
        optimize=True,
    )


def main():
    master = draw_icon()

    # Main application icon
    save_png(
        OUT / "appicon.png",
        master,
    )

    # Tray icons
    tray = master.resize(
        (64, 64),
        Image.Resampling.LANCZOS,
    )

    save_png(
        ROOT / "internal" / "trayicon" / "trayicon.png",
        tray,
    )

    save_png(
        ROOT / "assets" / "trayicon.png",
        tray,
    )

    # Windows multi-resolution icon
    ico_sizes = (256, 128, 64, 48, 32, 24, 16)

    ico_path = OUT / "windows" / "icon.ico"
    ico_path.parent.mkdir(parents=True, exist_ok=True)

    master.save(
        ico_path,
        format="ICO",
        sizes=[(n, n) for n in ico_sizes],
    )

    print("DayFlow icons generated successfully.")
    print(f"Main icon: {OUT / 'appicon.png'}")
    print(f"Windows icon: {ico_path}")


if __name__ == "__main__":
    main()
