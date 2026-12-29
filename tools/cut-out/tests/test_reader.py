import numpy as np
import pytest

from cut_out import reader
from cut_out.reader import Reader

from . import shapes


class BrightnessModel:
    def __init__(self, *_, **__):
        self.sizes = []

    def get_inputs(self):
        return [type("Entry", (), {"name": "photo"})]

    def run(self, _, entry):
        [photo] = entry["photo"]
        self.sizes.append(photo.shape)
        return [None, photo.mean(axis=0)[None, None] * 10]


@pytest.fixture
def beer_reader(monkeypatch):
    monkeypatch.setattr(reader.onnxruntime, "InferenceSession", BrightnessModel)
    return Reader("model")


def photo_of_a_can():
    return np.where(shapes.can()[..., None] > 0, 250, 5).repeat(3, 2).astype(np.uint8)


def test_gives_the_mask_at_the_size_of_the_photo(beer_reader):
    mask = beer_reader.mask_of(photo_of_a_can())

    assert mask.shape == shapes.can().shape
    assert np.mean((mask > 127) == (shapes.can() > 127)) > 0.99
    assert beer_reader.session.sizes == [(3, 1024, 1024)]


def test_reads_again_from_closer_and_puts_the_answer_back_in_place(beer_reader):
    closer = beer_reader.closer_mask_of(photo_of_a_can(), shapes.can())

    assert np.mean((closer > 127) == (shapes.can() > 127)) > 0.99
    assert not closer[: shapes.TOP - 60].any()


def test_reads_nothing_from_closer_without_a_beer(beer_reader):
    assert not beer_reader.closer_mask_of(photo_of_a_can(), np.zeros_like(shapes.can())).any()
