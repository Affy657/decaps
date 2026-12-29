import cv2
import numpy as np
import pytest

from cut_out.finish import FINISHED_HEIGHT, cut_out
from cut_out.outline import outline_of

from . import shapes

WHITE = (230, 230, 230)
WARM_WHITE = (150, 195, 230)
GOLD = (85, 175, 212)
YELLOW = (0, 210, 235)
RED = (30, 20, 200)


def painted(mask, color, band=None):
    photo = np.full((*mask.shape, 3), 80, np.uint8)
    photo[mask > 0] = color
    if band:
        photo[500:600][mask[500:600] > 0] = band
    return photo


def finished(mask, photo):
    return cut_out(photo, outline_of(mask))


def color_at(picture, height):
    red, green, blue, _ = picture.getpixel((picture.width // 2, round(picture.height * height)))
    return red, green, blue


def hue_of(red, green, blue):
    return cv2.cvtColor(np.uint8([[[blue, green, red]]]), cv2.COLOR_BGR2HSV)[0, 0, 0].item() * 2


@pytest.mark.parametrize("color", [GOLD, YELLOW, RED])
def test_keeps_the_color_of_a_label_without_white(color):
    red, green, blue = color_at(finished(shapes.can(), painted(shapes.can(), color)), 0.5)

    assert hue_of(red, green, blue) == pytest.approx(hue_of(*color[::-1]), abs=4)
    assert max(red, green, blue) > 150
    assert (max(red, green, blue) - min(red, green, blue)) >= 0.9 * (max(color) - min(color))


def test_brings_a_warm_white_closer_to_white():
    photo = painted(shapes.can(), RED, band=WARM_WHITE)

    red, _, blue = color_at(finished(shapes.can(), photo), 0.55)

    assert 0 <= red - blue < 0.6 * (WARM_WHITE[2] - WARM_WHITE[0])


@pytest.mark.parametrize("degrees", [-8, 8])
def test_puts_a_leaning_beer_upright(degrees):
    mask = shapes.tilted(shapes.can(), degrees)

    picture = finished(mask, painted(mask, WHITE))

    assert picture.width / picture.height == pytest.approx(240 / 800, abs=0.01)


def test_keeps_the_whole_top_of_a_leaning_beer_close_to_the_frame():
    mask = shapes.tilted(shapes.bottle(), 8)
    rows = np.where(mask.any(axis=1))[0]
    close = mask[rows[0] - 2 : rows[-1] + 3]

    picture = finished(close, painted(close, WHITE))

    assert picture.width / picture.height == pytest.approx(220 / 800, abs=0.01)
    assert color_at(picture, 0.02) == pytest.approx(color_at(picture, 0.5), abs=6)


def test_leaves_the_background_out():
    picture = finished(shapes.can(), painted(shapes.can(), WHITE))

    assert picture.getpixel((0, 0))[3] == 0
    assert picture.getpixel((picture.width // 2, picture.height // 2))[3] == 255


@pytest.mark.parametrize("scale", [1, 4])
def test_gives_the_same_height_whatever_the_size_of_the_photo(scale):
    mask = cv2.resize(shapes.can(), None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)

    assert finished(mask, painted(mask, WHITE)).height == pytest.approx(FINISHED_HEIGHT, rel=0.01)
