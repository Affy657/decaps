from pathlib import Path

import cv2
import numpy as np
import onnxruntime

from .outline import largest_part

SIDE = 1024
MARGIN = 0.07
AVERAGE = np.array([0.485, 0.456, 0.406], np.float32)
SPREAD = np.array([0.229, 0.224, 0.225], np.float32)


def thrifty() -> onnxruntime.SessionOptions:
    options = onnxruntime.SessionOptions()
    options.enable_cpu_mem_arena = False
    options.enable_mem_pattern = False
    return options


class Reader:
    def __init__(self, model: Path):
        self.session = onnxruntime.InferenceSession(str(model), thrifty(), providers=["CPUExecutionProvider"])
        self.entry = self.session.get_inputs()[0].name

    def mask_of(self, photo: np.ndarray) -> np.ndarray:
        square = cv2.resize(photo, (SIDE, SIDE), interpolation=cv2.INTER_AREA)
        colors = (square[..., ::-1].astype(np.float32) / 255 - AVERAGE) / SPREAD
        answer = self.session.run(None, {self.entry: colors.transpose(2, 0, 1)[None]})[-1].squeeze()
        sure = answer if 0 <= answer.min() and answer.max() <= 1 else 1 / (1 + np.exp(-answer))
        return cv2.resize((sure * 255).astype(np.uint8), photo.shape[1::-1], interpolation=cv2.INTER_LINEAR)

    def closer_mask_of(self, photo: np.ndarray, mask: np.ndarray) -> np.ndarray:
        part = largest_part(mask)
        closer = np.zeros_like(mask)
        if part is None:
            return closer
        around = around_the_beer(part)
        closer[around] = self.mask_of(photo[around])
        return closer


def around_the_beer(part: np.ndarray) -> tuple[slice, slice]:
    rows, columns = np.nonzero(part)
    margin = int(np.ptp(rows) * MARGIN)
    return (
        slice(max(0, rows.min() - margin), rows.max() + margin + 1),
        slice(max(0, columns.min() - margin), columns.max() + margin + 1),
    )
