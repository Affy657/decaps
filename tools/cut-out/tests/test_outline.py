import cv2
import numpy as np
import pytest

from cut_out.outline import outline_of

from . import shapes


def drawn(outline):
    mask = np.zeros((shapes.HEIGHT, shapes.WIDTH), np.uint8)
    cv2.fillPoly(mask, [np.round(outline.points).astype(np.int32)], 255)
    return mask


def overlap(first, second):
    return np.logical_and(first, second).sum() / np.logical_or(first, second).sum()


@pytest.mark.parametrize("shape", [shapes.can, shapes.bottle])
def test_keeps_the_shape_of_a_clean_beer(shape):
    outline = outline_of(shape())

    assert outline.is_even
    assert overlap(drawn(outline), shape() > 0) > 0.97


def test_leaves_a_small_finger_out_of_a_can():
    outline = outline_of(shapes.with_finger(shapes.can(), height=30))

    assert outline.is_even
    assert overlap(drawn(outline), shapes.can() > 0) > 0.97


@pytest.mark.parametrize(
    "mask",
    [
        shapes.with_finger(shapes.can(), height=200),
        shapes.with_finger(shapes.bottle(), height=200),
        shapes.with_ragged_bottom(shapes.bottle()),
        shapes.with_a_step_at_the_label(shapes.bottle()),
    ],
)
def test_is_uneven_when_a_hand_or_the_dark_damages_the_beer(mask):
    assert not outline_of(mask).is_even


def test_ignores_what_does_not_touch_the_beer():
    mask = shapes.can()
    mask[50:80, 20:60] = 255

    assert overlap(drawn(outline_of(mask)), shapes.can() > 0) > 0.97


@pytest.mark.parametrize("degrees", [-6, 0, 4])
def test_measures_how_much_the_beer_leans(degrees):
    assert outline_of(shapes.tilted(shapes.can(), degrees)).lean == pytest.approx(degrees, abs=0.3)


def test_finds_no_outline_without_a_beer():
    assert outline_of(np.zeros((100, 100), np.uint8)) is None


def test_knows_a_beer_cut_by_the_edge_of_the_photo():
    mask = np.roll(shapes.can(), -shapes.TOP, axis=0)

    assert outline_of(mask).touches_the_edge
    assert not outline_of(shapes.can()).touches_the_edge
