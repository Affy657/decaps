from enum import StrEnum

import cv2
import numpy as np

from .outline import Outline

LEAST_HEIGHT = 480
READING_HEIGHT = 960
LEAST_CONTRAST = 60
LEAST_SHARPNESS = 0.062
LEAST_BRIGHTNESS = 100
USUAL_BLUE_TO_RED = (0.5, 1.2)
USUAL_GREEN_TO_RED = 0.7
LEAN_LIMIT = 15
MOST_LOST = 0.012
LARGEST_FOOT_GAP = 0.01
BEER_SHAPE = (0.15, 0.9)


class Fault(StrEnum):
    UNREADABLE = "the file cannot be read"
    FAILED = "the tool failed on it"
    NO_BEER = "no beer found"
    CUT = "the beer goes out of the photo"
    SMALL = "the beer is too small"
    LEANING = "the beer leans too much"
    HAND = "a hand or the dark hides the edge"
    BLURRED = "blurred"
    DARK = "too dark"
    COLORED_LIGHT = "colored light"


def drawn(outline: Outline, shape: tuple[int, ...]) -> np.ndarray:
    mask = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(mask, [np.round(outline.points).astype(np.int32)], 255)
    return mask


def sharpness_of(photo: np.ndarray, outline: Outline) -> float:
    scale = READING_HEIGHT / outline.height
    gray = cv2.resize(cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY), None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    mask = cv2.resize(drawn(outline, photo.shape), gray.shape[::-1], interpolation=cv2.INTER_NEAREST)
    inside = cv2.erode(mask, np.ones((25, 25), np.uint8)) > 0
    details = np.abs(cv2.Laplacian(cv2.GaussianBlur(gray, (0, 0), 1.2), cv2.CV_32F))[inside]
    contrast = np.percentile(gray[inside], 98) - np.percentile(gray[inside], 5)
    return float(np.percentile(details, 98) / max(contrast, LEAST_CONTRAST))


def has_the_shape_of_a_beer(outline: Outline) -> bool:
    slimmest, widest = BEER_SHAPE
    return bool(slimmest <= np.ptp(outline.points[:, 0]) / outline.height <= widest)


def has_colored_light(photo: np.ndarray) -> bool:
    colors = photo.reshape(-1, 3).astype(np.float32)
    brightness = colors.mean(axis=1)
    blue, green, red = colors[brightness >= np.percentile(brightness, 97)].mean(axis=0) + 1
    low, high = USUAL_BLUE_TO_RED
    return not (low <= blue / red <= high and green / red >= USUAL_GREEN_TO_RED)


def lowest_row(mask: np.ndarray, columns: slice) -> int:
    rows = np.nonzero((mask[:, columns] > 127).any(axis=1))[0]
    return int(rows[-1]) if len(rows) else 0


def is_confirmed(outline: Outline, closer_mask: np.ndarray) -> bool:
    beer = drawn(outline, closer_mask.shape)
    lost = np.logical_and(beer > 0, closer_mask <= 127).sum() / (beer > 0).sum()
    foot = outline.points[outline.points[:, 1] == outline.points[:, 1].max(), 0].mean()
    reach = np.ptp(outline.points[:, 0]) * 0.3
    columns = slice(max(0, int(foot - reach)), int(foot + reach))
    gap = abs(lowest_row(beer, columns) - lowest_row(closer_mask, columns)) / outline.height
    return bool(lost <= MOST_LOST and gap <= LARGEST_FOOT_GAP)


def faults_of(photo: np.ndarray, outline: Outline | None, closer_mask: np.ndarray) -> list[Fault]:
    if outline is None or not has_the_shape_of_a_beer(outline):
        return [Fault.NO_BEER]
    beer = photo[drawn(outline, photo.shape) > 0]
    found = {
        Fault.CUT: outline.touches_the_edge,
        Fault.SMALL: outline.height < LEAST_HEIGHT,
        Fault.LEANING: abs(outline.lean) > LEAN_LIMIT,
        Fault.HAND: not (outline.is_even and is_confirmed(outline, closer_mask)),
        Fault.BLURRED: sharpness_of(photo, outline) < LEAST_SHARPNESS,
        Fault.DARK: np.percentile(beer.max(axis=1), 98) < LEAST_BRIGHTNESS,
        Fault.COLORED_LIGHT: has_colored_light(photo),
    }
    return [fault for fault, is_there in found.items() if is_there]
