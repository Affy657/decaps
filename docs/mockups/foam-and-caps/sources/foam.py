import math

FOAM = "var(--foam)"
SHADE = "var(--foam-shade)"
LINE = "var(--foam-line)"
MIDDLE = f"color-mix(in srgb,{FOAM} 52%,{SHADE})"
LINE_OPACITY = ' opacity=".28"'
SCREEN_WIDTH = 390
SCREEN_BOTTOM = 900
PANEL_TOP = 44
COLLAR_RADII = [9, 13, 18, 24, 31, 37]
PANEL_RADII = [13, 17, 21, 26, 31]


def number(value):
    rounded = math.floor(abs(value) * 10 + 0.5) / 10
    return f"{math.copysign(rounded, value) if rounded else 0:g}"


def seeded_random(seed):
    state = seed

    def draw():
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        mixed = ((state ^ (state >> 15)) * (state | 1)) & 0xFFFFFFFF
        mixed ^= (mixed + ((mixed ^ (mixed >> 7)) * (mixed | 61))) & 0xFFFFFFFF
        return ((mixed ^ (mixed >> 14)) & 0xFFFFFFFF) / 4294967296

    return draw


def smooth_path(points):
    path = f"M{number(points[0][0])} {number(points[0][1])}"
    for i in range(len(points) - 1):
        before, start = points[max(i - 1, 0)], points[i]
        end, after = points[i + 1], points[min(i + 2, len(points) - 1)]
        first = [start[axis] + (end[axis] - before[axis]) / 6 for axis in (0, 1)]
        second = [end[axis] - (after[axis] - start[axis]) / 6 for axis in (0, 1)]
        path += "C" + " ".join(number(value) for value in [*first, *second, *end])
    return path


def wave(y, width, seed, height, scale=1):
    draw = seeded_random(seed)
    points = []
    x, side = -30 * scale, 1
    while x < width + 80 * scale:
        points.append((x, y + side * (0.35 + 0.65 * draw()) * height))
        side = -side
        x += (38 + 36 * draw()) * scale
    return points


def bumps(outline, seed, radii, spacing=1.18, width=SCREEN_WIDTH, jitter=4, start=-16, sink=0.55):
    draw = seeded_random(seed)
    placed = []
    x, previous = start, None
    while x < width + 20:
        choices = [radius for radius in radii if radius != previous]
        radius = previous = choices[int(draw() * len(choices))]
        center = x + radius * 0.8
        placed.append((center, outline(center) + radius * sink + (draw() * 2 - 1) * jitter, radius))
        slope = (outline(center + 4) - outline(center - 4)) / 8
        x += radius * spacing / math.hypot(1, slope)
    return placed


def circles(placed, dy=0):
    return "".join(
        f'<circle cx="{number(x)}" cy="{number(y + dy)}" r="{number(radius)}"></circle>'
        for x, y, radius in placed
    )


def mass(placed, bottom, fill, width=SCREEN_WIDTH, dy=0, opacity=""):
    first, last = min(placed), max(placed)
    right = last[0] + 20 if width >= SCREEN_WIDTH or last[0] > width else last[0]
    top = "".join(f"L{number(x)} {number(y + dy)}" for x, y, _ in placed)
    path = f"M-20 {number(bottom)}V{number(first[1] + dy)}{top}H{number(right)}V{number(bottom)}Z"
    return f'<g fill="{fill}"{opacity}>{circles(placed, dy)}<path d="{path}"></path></g>'


def row(content):
    return f'<g class="foam-row">{content}</g>'


def enlarged(radii):
    return [radius * 1.12 for radius in radii]


def three_rows(back, middle, front, bottom, line_offset=-7):
    line = mass(back, bottom, LINE, dy=line_offset, opacity=LINE_OPACITY)
    return (
        row(line + mass(back, bottom, SHADE))
        + row(mass(middle, bottom, MIDDLE))
        + row(mass(front, bottom, FOAM))
    )


def band(height, width=SCREEN_WIDTH, seed=3, top=-10):
    y = height + 5

    def edge(offset, wave_seed, wave_height):
        start = top + (9 if offset else 0)
        return f"{smooth_path(wave(y + offset, width, wave_seed, wave_height))}V{number(start)}H-30Z"

    return (
        f'<path d="{edge(10, seed + 9, 2.6)}" fill="{LINE}"{LINE_OPACITY}></path>'
        f'<path d="{edge(5, seed + 4, 3)}" fill="{SHADE}"></path>'
        f'<path d="{edge(0, seed, 3.2)}" fill="{FOAM}"></path>'
    )


def panel(height, width=SCREEN_WIDTH, seed=5):
    front = bumps(lambda _: 45, seed, PANEL_RADII, spacing=1.27, jitter=5, width=width, sink=0)
    back = bumps(lambda _: 40, seed + 11, [14, 18, 22, 26], spacing=1.3, width=width, sink=0)

    def body(offset):
        return (
            f'<rect x="-10" y="{PANEL_TOP + offset}" '
            f'width="{number(width + 20)}" height="{number(height)}"></rect>'
        )

    return (
        f'<g fill="{LINE}"{LINE_OPACITY}>{body(-6)}{circles(back, -6)}{circles(front, -6)}</g>'
        f'<g fill="{SHADE}">{body(-2)}{circles(back)}</g>'
        f'<g fill="{FOAM}">{body(0)}{circles(front)}</g>'
    )


def collar(peak, edge, bottom, seed=4, center=195, spread=135, tilt=-26, offsets=(26, 96), radii=COLLAR_RADII):
    def outline(share, offset=0, lean=1):
        return lambda x: (
            edge
            + offset
            + tilt * lean * (x - center) / SCREEN_WIDTH
            + (peak - edge) * share * math.exp(-(abs((x - center) / spread) ** 2.4))
        )

    back = bumps(outline(1), seed, radii, spacing=1.16)
    middle = bumps(outline(0.92, offsets[0]), seed + 5, radii)
    front = bumps(outline(0.55, offsets[1], -0.6), seed + 9, enlarged(radii), spacing=1.2)
    return three_rows(back, middle, front, bottom) + row(band(bottom - 5, seed=seed, top=bottom - 24))


def bank(y, seed=6, bottom=SCREEN_BOTTOM, offsets=(0, 26, 56), swell=7):
    def outline(offset, phase):
        return lambda x: y + offset + math.sin(x / 58 + phase) * swell

    back = bumps(outline(offsets[0], 0), seed, COLLAR_RADII, spacing=1.16)
    middle = bumps(outline(offsets[1], 2), seed + 5, COLLAR_RADII)
    front = bumps(outline(offsets[2], 4), seed + 9, enlarged(COLLAR_RADII), spacing=1.2)
    return three_rows(back, middle, front, bottom)


def spill(outline, bottom, seed=4, right=230):
    radii = [9, 13, 17, 22, 27]

    def at(offset, seed_offset, spacing):
        return bumps(lambda x: outline(x) + offset, seed + seed_offset, radii, spacing=spacing, width=right)

    return three_rows(at(0, 0, 1.16), at(20, 5, 1.18), at(56, 9, 1.2), bottom, -6)


def filling(y, width, seed=2, scale=1):
    def scaled(radii):
        return [radius * scale for radius in radii]

    back = bumps(
        lambda _: y - 14 * scale, seed, scaled([5, 7, 9, 11]), spacing=1.2, width=width, jitter=1.5, start=-6
    )
    front = bumps(
        lambda _: y - 7 * scale, seed + 5, scaled([5, 7, 9]), spacing=1.2, width=width, jitter=1, start=-9
    )
    under = f"{smooth_path(wave(y + 9 * scale, width, seed + 3, 1.5 * scale, 0.45))}V{number(y - 2)}H-30Z"
    return (
        mass(back, y + 4, SHADE, width=width)
        + mass(front, y + 6, FOAM, width=width)
        + f'<path d="{under}" fill="{FOAM}"></path>'
    )
