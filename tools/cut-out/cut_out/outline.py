from dataclasses import dataclass

import cv2
import numpy as np

SPECK = 9
SMALLEST_SHARE = 0.02
BODY = (0.22, 0.88)
STRAIGHT_SIDE = 0.8
ON_THE_LINE = 3
UNEVEN_ROW = 0.04
MOST_UNEVEN_ROWS = 0.05
LARGEST_USUAL_GAP = 0.03
LARGEST_DIP = 0.06
TRIES = 300


@dataclass(frozen=True)
class Outline:
    points: np.ndarray
    lean: float
    is_even: bool
    touches_the_edge: bool

    @property
    def height(self) -> float:
        return float(np.ptp(self.points[:, 1]))


@dataclass(frozen=True)
class Sides:
    rows: np.ndarray
    left: np.ndarray
    right: np.ndarray


def largest_part(mask: np.ndarray) -> np.ndarray | None:
    opened = cv2.morphologyEx((mask > 127).astype(np.uint8), cv2.MORPH_OPEN, np.ones((SPECK, SPECK)))
    count, labels, sizes, _ = cv2.connectedComponentsWithStats(opened)
    if count < 2:
        return None
    label = 1 + int(np.argmax(sizes[1:, cv2.CC_STAT_AREA]))
    return labels == label if sizes[label, cv2.CC_STAT_AREA] >= SMALLEST_SHARE * mask.size else None


def sides_of(part: np.ndarray) -> Sides:
    rows = np.nonzero(part.any(axis=1))[0]
    left = part.argmax(axis=1)[rows]
    right = part.shape[1] - 1 - part[:, ::-1].argmax(axis=1)[rows]
    return Sides(rows.astype(float), left.astype(float), right.astype(float))


def main_line(rows: np.ndarray, places: np.ndarray) -> tuple[np.ndarray, float]:
    draw = np.random.default_rng(0)
    best = np.zeros(len(rows), bool)
    for _ in range(TRIES):
        first, second = draw.choice(len(rows), 2, replace=False)
        if abs(rows[first] - rows[second]) < len(rows) / 5:
            continue
        slope = (places[first] - places[second]) / (rows[first] - rows[second])
        near = np.abs(places - places[first] - slope * (rows - rows[first])) < ON_THE_LINE
        best = near if near.sum() > best.sum() else best
    return np.polyfit(rows[best], places[best], 1), float(best.mean())


def smoothed(values: np.ndarray, spread: float) -> np.ndarray:
    reach = int(spread * 3)
    weights = np.exp(-(np.arange(-reach, reach + 1) ** 2) / (2 * spread**2))
    return np.convolve(np.pad(values, reach, mode="edge"), weights / weights.sum(), "valid")


def without_bumps(values: np.ndarray) -> np.ndarray:
    size = max(3, len(values) // 60 | 1)
    padded = np.pad(values, size // 2, mode="edge")
    return np.median(np.lib.stride_tricks.sliding_window_view(padded, size), axis=1)


def half_widths(sides: Sides, axis: np.ndarray) -> np.ndarray:
    middle = np.polyval(axis, sides.rows)
    half = np.minimum(middle - sides.left, sides.right - middle)
    from_top = (sides.rows - sides.rows[0]) / np.ptp(sides.rows)
    body = (from_top > BODY[0]) & (from_top < BODY[1])
    left, left_share = main_line(sides.rows[body], sides.left[body])
    right, right_share = main_line(sides.rows[body], sides.right[body])
    if min(left_share, right_share) >= STRAIGHT_SIDE:
        half[body] = (np.polyval(right, sides.rows) - np.polyval(left, sides.rows))[body] / 2
    return smoothed(without_bumps(np.maximum(half, 0)), 2)


def is_even(sides: Sides, axis: np.ndarray) -> bool:
    middle = np.polyval(axis, sides.rows)
    gaps = np.abs((middle - sides.left) - (sides.right - middle)) / np.percentile(sides.right - sides.left, 90)
    return bool(np.percentile(gaps, 90) <= LARGEST_USUAL_GAP and np.mean(gaps > UNEVEN_ROW) <= MOST_UNEVEN_ROWS)


def narrows_then_widens(half: np.ndarray) -> bool:
    widest_above = np.maximum.accumulate(half)
    widest_below = np.maximum.accumulate(half[::-1])[::-1]
    dips = np.minimum(widest_above, widest_below) - half
    return bool(dips.max() > LARGEST_DIP * half.max())


def outline_of(mask: np.ndarray) -> Outline | None:
    part = largest_part(mask)
    if part is None:
        return None
    sides = sides_of(part)
    axis, _ = main_line(sides.rows, (sides.left + sides.right) / 2)
    middle, half = np.polyval(axis, sides.rows), half_widths(sides, axis)
    return Outline(
        points=np.concatenate(
            [np.c_[middle - half, sides.rows], np.c_[middle + half, sides.rows][::-1]]
        ).astype(np.float32),
        lean=float(np.degrees(np.arctan(axis[0]))),
        is_even=is_even(sides, axis) and not narrows_then_widens(half),
        touches_the_edge=bool(part[[0, -1]].any() or part[:, [0, -1]].any()),
    )
