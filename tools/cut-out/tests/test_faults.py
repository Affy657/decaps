import cv2
import numpy as np
import pytest

from cut_out.faults import Fault, faults_of
from cut_out.outline import outline_of

from . import shapes


def photo_of(mask, light=(1, 1, 1)):
    lines = np.indices(mask.shape).sum(axis=0) // 6 % 2 * 170 + 50
    background = np.where(np.indices(mask.shape)[1] // 40 % 2 == 0, 70, 90)
    gray = np.where(mask > 0, lines, background).astype(np.float32)
    return np.clip(gray[..., None] * np.array(light), 0, 255).astype(np.uint8)


def faults(mask, photo=None, closer=None):
    return faults_of(
        photo_of(mask) if photo is None else photo,
        outline_of(mask),
        mask if closer is None else closer,
    )


@pytest.mark.parametrize("mask", [shapes.can(), shapes.bottle()])
def test_accepts_a_good_photo(mask):
    assert faults(mask) == []


def test_refuses_a_photo_without_a_beer():
    assert faults(np.zeros((400, 400), np.uint8)) == [Fault.NO_BEER]


def test_refuses_a_blurred_photo():
    mask = shapes.can()

    assert faults(mask, cv2.GaussianBlur(photo_of(mask), (0, 0), 9)) == [Fault.BLURRED]


def test_refuses_a_dark_photo():
    mask = shapes.can()

    assert faults(mask, photo_of(mask) // 4) == [Fault.DARK]


@pytest.mark.parametrize("light", [(1, 0.5, 0.6), (0.3, 0.8, 1), (0.8, 0.4, 1)])
def test_refuses_a_colored_light(light):
    mask = shapes.can()

    assert faults(mask, photo_of(mask, light)) == [Fault.COLORED_LIGHT]


def test_accepts_the_warm_light_of_a_home():
    mask = shapes.can()

    assert faults(mask, photo_of(mask, (0.65, 0.85, 1))) == []


def test_refuses_a_beer_that_goes_out_of_the_photo():
    assert faults(np.roll(shapes.can(), -shapes.TOP, axis=0)) == [Fault.CUT]


def test_refuses_a_beer_seen_from_too_far():
    small = cv2.resize(shapes.can(), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_NEAREST)

    assert Fault.SMALL in faults(small)


def test_refuses_a_beer_that_leans_too_much():
    assert Fault.LEANING in faults(shapes.tilted(shapes.can(), 20))


def test_refuses_a_beer_with_a_hand_on_it():
    assert Fault.HAND in faults(shapes.with_finger(shapes.can(), height=200))


@pytest.mark.parametrize("last_row", [760, 940])
def test_refuses_a_beer_whose_foot_is_not_the_same_from_closer(last_row):
    closer = shapes.can()
    closer[850 if last_row > shapes.BOTTOM else last_row :, 300:500] = 255 if last_row > shapes.BOTTOM else 0
    closer[last_row:] = 0

    assert faults(shapes.can(), closer=closer) == [Fault.HAND]


def test_refuses_a_beer_that_loses_a_part_from_closer():
    closer = shapes.can()
    closer[300:420, 480:] = 0

    assert faults(shapes.can(), closer=closer) == [Fault.HAND]


@pytest.mark.parametrize(
    "shape",
    [
        [(400, 20), (426, 20), (426, 980), (400, 980)],
        [(20, 400), (780, 400), (780, 440), (20, 440)],
    ],
)
def test_finds_no_beer_in_a_shape_that_is_not_one(shape):
    assert faults(shapes.filled(shape)) == [Fault.NO_BEER]


@pytest.mark.parametrize("color", [(30, 20, 200), (15, 15, 15)])
def test_does_not_take_a_deep_color_for_the_dark(color):
    mask = shapes.can()
    photo = photo_of(mask)
    photo[mask > 0] = color
    photo[500:560][mask[500:560] > 0] = 200

    assert Fault.DARK not in faults(mask, photo)
