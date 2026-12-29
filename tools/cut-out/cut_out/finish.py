import cv2
import numpy as np
from PIL import Image

from .outline import Outline

SCALE = 3
FINE = 4
EDGE_INSIDE = 3
EDGE_SOFTNESS = 1.6
CORRECTION = 0.6
BGR_BRIGHTNESS = np.array([0.114, 0.587, 0.299], np.float32)


def upright(photo: np.ndarray, outline: Outline) -> tuple[np.ndarray, np.ndarray]:
    height, width = photo.shape[:2]
    turn = cv2.getRotationMatrix2D((width / 2, height / 2), -outline.lean, 1)
    turned = cv2.warpAffine(photo, turn, (width, height), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return turned, cv2.transform(outline.points[None], turn)[0]


def soft_mask(points: np.ndarray, shape: tuple[int, ...]) -> np.ndarray:
    mask = np.zeros(shape[:2], np.uint8)
    exact = np.round((points + 0.5) * SCALE * 2**FINE).astype(np.int32)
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
    gains = 1 + (white.mean() / white - 1) * CORRECTION
    return np.clip(photo.astype(np.float32) / 255 * gains, 0, 1.2)


def with_full_contrast(picture: np.ndarray, beer: np.ndarray) -> np.ndarray:
    brightness = picture[beer] @ BGR_BRIGHTNESS
    dark = np.minimum(np.percentile(picture[beer], 1.5, axis=0), 0.08)
    light = max(np.percentile(brightness, 98.5), 0.6)
    spread = np.clip((picture - dark) / (light - dark.mean()) * 0.96, 0, 1)
    middle = max(float(np.median(spread[beer] @ BGR_BRIGHTNESS)), 0.03)
    return spread ** np.clip(np.log(0.38) / np.log(middle), 0.86, 1.05)


def cut_out(photo: np.ndarray, outline: Outline) -> Image.Image:
    turned, points = upright(photo, outline)
    large = cv2.resize(turned, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_LANCZOS4)
    mask = soft_mask(points, large.shape)
    beer = mask > 220
    picture = with_full_contrast(in_white_light(large, beer), beer)
    rows, columns = np.where(mask > 20)
    colors = np.round(picture[..., ::-1] * 255).astype(np.uint8)
    whole = np.dstack([colors, mask])
    return Image.fromarray(whole[rows.min() : rows.max() + 1, columns.min() : columns.max() + 1])


def with_height(picture: Image.Image, height: int) -> Image.Image:
    return picture.resize((round(picture.width * height / picture.height), height), Image.Resampling.LANCZOS)
