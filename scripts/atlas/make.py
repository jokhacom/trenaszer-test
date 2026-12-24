"""Draws the bright atlas of the design: the cloth on the loom and the two ribbons.

Colours are taken from the family's mockups. Run: python3 scripts/atlas/make.py
"""
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "public" / "atlas"
CREAM = "#fdf1dc"


def ikat(cx, cy, a, b, step, rough, rnd):
    """A diamond whose edge is torn into threads, as in ikat."""
    n = int(2 * a / step)
    top, low = [], []
    for i in range(n + 1):
        x = -a + i * step
        h = b * max(0.0, 1 - abs(x) / a)
        k = rough * rnd.uniform(0.5, 1) * (1 if i % 2 else -0.45)
        top.append((cx + x, cy - max(0, h + k)))
        low.append((cx + x, cy + max(0, h + rough * rnd.uniform(0.5, 1) * (-0.45 if i % 2 else 1))))
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in top + low[::-1]) + "z"


def motif(x, y, a, b, colour, rnd):
    return (
        f'<path d="{ikat(x, y, a, b, a / 9, b * .13, rnd)}" fill="{colour}"/>'
        f'<path d="{ikat(x, y, a * .4, b * .32, a / 14, b * .09, rnd)}" fill="{CREAM}"/>'
        f'<path d="{ikat(x, y, a * .14, b * .11, a / 20, b * .03, rnd)}" fill="{colour}"/>'
    )


def cloth():
    colours = ["#289638", "#e52a36", "#3066dc", "#fca506"]
    w, h = 60, 72
    body = "".join(motif(30 + i * w + d, 36, 27, 62, c, random.Random(i)) for d in (0, 240, -240) for i, c in enumerate(colours))
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 {h}" width="240" height="{h}">'
        f'<path d="M0 0h240v{h}H0z" fill="{CREAM}"/>'
        f'<g transform="translate(26 0) skewX(-36)">{body}</g></svg>\n'
    )


def ribbon(name, w, h, bands):
    """`bands`: outline of a band, its colours, start, step and turn of the diamonds, edge line."""
    defs, body = "", ""
    for n, (outline, colours, (x, y), (dx, dy), turn, edge, trim) in enumerate(bands):
        defs += f'<clipPath id="{name}{n}"><path d="{outline}"/></clipPath>'
        marks = "".join(
            f'<g transform="translate({x + i * dx} {y + i * dy}) rotate({turn})">{motif(0, 0, 27, 62, c, random.Random(i + n * 9))}</g>'
            for i, c in enumerate(colours)
        )
        body += (
            f'<g clip-path="url(#{name}{n})"><path d="M0 0h{w}v{h}H0z" fill="#fdf0dc"/>{marks}'
            f'<path d="{edge}" fill="none" stroke="{trim}" stroke-width="11"/></g>'
        )
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>\n'


def post():
    """The left post of the loom with the ends of both beams; mirrored it is the right one."""
    beam = "".join(
        f'<rect x="1.500" y="{y}" width="40" height="13" rx="6" fill="url(#b)" stroke="#843507" stroke-width="1.600"/>'
        f'<path d="M6 {y + 3.6}h5M31 {y + 3.6}h5" stroke="#ffd9a3" stroke-width="1.800" stroke-linecap="round"/>'
        for y in (10.5, 80.5)
    )
    ties = "".join(
        f'<path d="M9.500 {y + 1}l17 11M26.500 {y + 1}l-17 11" stroke="#f7d9a0" stroke-width="3" stroke-linecap="round"/>'
        f'<path d="M9.500 {y + 1}l17 11M26.500 {y + 1}l-17 11" stroke="#b5611f" stroke-width=".7" stroke-linecap="round" stroke-dasharray="1.500 1.500"/>'
        for y in (10.5, 80.5)
    )
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 104"><defs>'
        '<linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3b26a"/><stop offset=".5" stop-color="#dd8b3c"/><stop offset="1" stop-color="#b5611f"/></linearGradient>'
        '<linearGradient id="p"><stop offset="0" stop-color="#c36b28"/><stop offset=".4" stop-color="#efa455"/><stop offset="1" stop-color="#a9551a"/></linearGradient></defs>'
        f'{beam}<path d="M11 6q0-5 7-5t7 5l1 46-1 46q0 5-7 5t-7-5l-1-46z" fill="url(#p)" stroke="#843507" stroke-width="1.600"/>'
        '<path d="M15 32q2 10 0 20M20.500 48q-2 12 0 24" fill="none" stroke="#95470c" stroke-width="1" stroke-linecap="round" opacity=".7"/>'
        f'{ties}</svg>\n'
    )


top = ribbon(
    "t", 360, 120,
    [
        ("M150 0H360Q300 46 205 56Q150 60 110 50z", ["#e8503f", "#f2683a", "#5b6fd6", "#7a4fc9"], (150, 28), (55, -4), 52,
         "M360 0Q300 46 205 56Q150 60 110 50", "#6a5fd0"),
        ("M0 0H250Q190 30 150 62Q90 108 0 118z", ["#7a4fc9", "#d92f63", "#28a699", "#fbb914", "#ef5b3c"], (0, 20), (50, 4), 40,
         "M250 0Q190 30 150 62Q90 108 0 118", "#fcc21a"),
    ],
)
bottom = ribbon(
    "b", 460, 84,
    [
        ("M0 84Q60 34 130 40T250 84z", ["#fcbb07", "#ef4f4f", "#7a4fc9", "#fcbb07"], (40, 70), (58, 0), 48,
         "M0 84Q60 34 130 40T250 84", "#fcbb07"),
        ("M120 84Q200 14 300 22Q380 34 460 0V84z", ["#f0544a", "#fcbb07", "#7a4fc9", "#4f74d2", "#3f6fd8", "#d9489a"], (160, 66), (60, -4), 48,
         "M120 84Q200 14 300 22Q380 34 460 0", "#fcc21a"),
    ],
)
OUT.joinpath("loom-cloth.svg").write_text(cloth())
OUT.joinpath("loom-post.svg").write_text(post())
OUT.joinpath("ribbon-top.svg").write_text(top)
OUT.joinpath("ribbon-bottom.svg").write_text(bottom)
