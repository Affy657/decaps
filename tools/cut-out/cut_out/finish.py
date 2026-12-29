import cv2
import numpy as np
from PIL import Image

from .outline import Outline

FINISHED_HEIGHT = 2880
BORDER = 12
FINE = 4
EDGE_INSIDE = 3
EDGE_SOFTNESS = 1.6
CORRECTION = 0.6
CLOSE_TO_WHITE = 0.65
BGR_BRIGHTNESS = np.array([0.114, 0.587, 0.299], np.float32)


def without_extra_size(photo: np.ndarray, points: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    scale = FINISHED_HEIGHT / np.ptp(points[:, 1])
    if scale >= 1:
        return photo, points
    return cv2.resize(photo, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA), points * scale


def upright(photo: np.ndarray, outline: Outline) -> tuple[np.ndarray, np.ndarray]:
    source, points = without_extra_size(photo, outline.points)
    turn = cv2.getRotationMatrix2D((0, 0), -outline.lean, 1)
    turn *= FINISHED_HEIGHT / np.ptp(cv2.transform(points[None], turn)[0][:, 1])
    turned = cv2.transform(points[None], turn)[0]
    turn[:, 2] = BORDER - turned.min(axis=0)
    size = np.ceil(np.ptp(turned, axis=0)).astype(int) + 2 * BORDER
    picture = cv2.warpAffine(
        source, turn, size.tolist(), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE
    )
    return picture, cv2.transform(points[None], turn)[0]


def soft_mask(points: np.ndarray, shape: tuple[int, ...]) -> np.ndarray:
    mask = np.zeros(shape[:2], np.uint8)
    exact = np.round(points * 2**FINE).astype(np.int32)
    cv2.fillPoly(mask, [exact], 255, cv2.LINE_AA, FINE)
    size = 2 * EDGE_INSIDE + 1
    inside = cv2.erode(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size)))
    return cv2.GaussianBlur(inside, (0, 0), EDGE_SOFTNESS)


def in_white_light(photo: np.ndarray, beer: np.ndarray) -> np.ndarray:
    colors = photo[beer].astype(np.float32)
    brightness = colors @ BGR_BRIGHTNESS
    bright = colors[brightness >= np.percentile(brightness, 90)]
    spread = np.ptp(bright, axis=1)
    white = np.median(bright[spread <= np.percentile(spread, 40)], axis=0)
    is_white = white.min() >= CLOSE_TO_WHITE * white.max() > 0
    gains = 1 + (white.mean() / white - 1) * CORRECTION if is_white else np.ones(3, np.float32)
    return np.clip(photo.astype(np.float32) / 255 * gains, 0, 1.2)


def with_full_contrast(picture: np.ndarray, beer: np.ndarray) -> np.ndarray:
    dark = np.minimum(np.percentile(picture[beer], 1.5, axis=0), 0.08)
    light = max(np.percentile(picture[beer].max(axis=1), 98.5), 0.6)
    spread = np.clip((picture - dark) / (light - dark.mean()) * 0.96, 0, 1)
    middle = max(float(np.median(spread[beer] @ BGR_BRIGHTNESS)), 0.03)
    return spread ** np.clip(np.log(0.38) / np.log(middle), 0.86, 1.05)


def cut_out(photo: np.ndarray, outline: Outline) -> Image.Image:
    turned, points = upright(photo, outline)
    mask = soft_mask(points, turned.shape)
    beer = mask > 220
    picture = with_full_contrast(in_white_light(turned, beer), beer)
    rows, columns = np.nonzero(mask > 20)
    colors = np.round(picture[..., ::-1] * 255).astype(np.uint8)
    whole = np.dstack([colors, mask])
    return Image.fromarray(whole[rows.min() : rows.max() + 1, columns.min() : columns.max() + 1])


def with_height(picture: Image.Image, height: int) -> Image.Image:
    return picture.resize((round(picture.width * height / picture.height), height), Image.Resampling.LANCZOS)
