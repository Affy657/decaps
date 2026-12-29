import cv2
import numpy as np

HEIGHT, WIDTH = 1000, 800
TOP, BOTTOM = 100, 900
MIDDLE = 400


def filled(outline):
    mask = np.zeros((HEIGHT, WIDTH), np.uint8)
    cv2.fillPoly(mask, [np.array(outline, np.int32)], 255)
    return mask


def can():
    return filled(
        [(320, TOP), (480, TOP), (520, 160), (520, 860), (490, BOTTOM), (310, BOTTOM), (280, 860), (280, 160)]
    )


def bottle():
    return filled(
        [(365, TOP), (435, TOP), (440, 350), (510, 480), (510, 880), (495, BOTTOM), (305, BOTTOM), (290, 880), (290, 480), (360, 350)]
    )


def with_finger(mask, height=90, length=110):
    held = mask.copy()
    cv2.rectangle(held, (500, 500), (500 + length, 500 + height), 255, -1)
    return held


def with_ragged_bottom(mask):
    ragged = mask.copy()
    ragged[700:, 400:] = 0
    return ragged


def tilted(mask, degrees):
    turn = cv2.getRotationMatrix2D((MIDDLE, HEIGHT / 2), degrees, 1)
    return cv2.warpAffine(mask, turn, (WIDTH, HEIGHT))


def with_a_step_at_the_label(mask):
    stepped = mask.copy()
    stepped[560:660, :305] = 0
    stepped[560:660, 495:] = 0
    return stepped
