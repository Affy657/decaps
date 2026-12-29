import json

import cv2
import numpy as np
import pytest
from PIL import Image

from cut_out.batch import prepare, read_beers
from cut_out.faults import Fault

from . import shapes
from .test_faults import photo_of


class ReaderOf:
    def __init__(self, masks):
        self.masks = masks

    def mask_of(self, photo):
        return self.masks[int(photo[0, 0, 0])]

    def closer_mask_of(self, photo, mask):
        return mask


@pytest.fixture
def batch(tmp_path):
    masks = {}

    def add(name, mask, blur=0):
        photo = photo_of(mask)
        if blur:
            photo = cv2.GaussianBlur(photo, (0, 0), blur)
        photo[:20, :20] = 10 * (len(masks) + 1)
        masks[10 * (len(masks) + 1)] = mask
        cv2.imwrite(str(tmp_path / name), photo)

    def write_queue(additions, beers):
        (tmp_path / "queue.json").write_text(
            json.dumps({"additions": additions, "breweries": [], "beers": beers}), encoding="utf-8"
        )

    return tmp_path, add, write_queue, ReaderOf(masks)


def test_reads_the_photos_of_each_beer_from_the_queue(batch):
    folder, add, write_queue, _ = batch
    add("a.png", shapes.can())
    write_queue(
        [
            {"id": "1", "beer": "canular", "photo": "a.png"},
            {"id": "2", "beer": "canular", "photo": "b.png"},
            {"id": "3", "beer": "factice", "photo": None},
        ],
        [{"id": "canular", "name": "Canular Cerise"}, {"id": "factice", "name": "Factice"}],
    )

    [beer] = read_beers(folder)

    assert (beer.id, beer.name) == ("canular", "Canular Cerise")
    assert [photo.name for photo in beer.photos] == ["a.png", "b.png"]


def test_takes_each_photo_for_a_beer_without_a_queue(batch):
    folder, add, _, _ = batch
    add("canular-cerise.png", shapes.can())
    add("factice.png", shapes.bottle())

    assert [(beer.id, beer.name) for beer in read_beers(folder)] == [
        (None, "canular-cerise"),
        (None, "factice"),
    ]


def test_keeps_the_sharpest_good_photo_and_says_why_the_others_are_out(batch):
    folder, add, write_queue, reader = batch
    add("soft.png", shapes.can(), blur=1.2)
    add("sharp.png", shapes.can())
    add("held.png", shapes.with_finger(shapes.can(), height=200))
    write_queue(
        [{"id": name, "beer": "canular", "photo": f"{name}.png"} for name in ("soft", "sharp", "held")],
        [{"id": "canular", "name": "Canular Cerise"}],
    )

    [prepared] = prepare(folder, reader)

    assert prepared.kept.source == "sharp.png"
    assert [other.source for other in prepared.others] == ["soft.png"]
    assert [(refused.source, refused.faults) for refused in prepared.refused] == [("held.png", [Fault.HAND])]


def test_writes_the_two_sizes_without_metadata(batch):
    folder, add, write_queue, reader = batch
    add("sharp.png", shapes.can())
    write_queue([{"id": "1", "beer": "canular", "photo": "sharp.png"}], [{"id": "canular", "name": "Canular"}])

    prepare(folder, reader)

    for height in (320, 960):
        with Image.open(folder / f"sharp-{height}.webp") as picture:
            assert (picture.height, picture.mode) == (height, "RGBA")
            assert not {"exif", "xmp", "icc_profile"} & set(picture.info)
            assert picture.getpixel((0, 0))[3] == 0


def test_writes_the_lines_to_publish_and_a_sheet(batch):
    folder, add, write_queue, reader = batch
    add("sharp.png", shapes.can())
    add("held.png", shapes.with_finger(shapes.can(), height=200))
    write_queue(
        [
            {"id": "1", "beer": "canular", "photo": "sharp.png"},
            {"id": "2", "beer": "factice", "photo": "held.png"},
        ],
        [{"id": "canular", "name": "Canular Cerise"}, {"id": "factice", "name": "Brune à la Façade"}],
    )

    prepare(folder, reader)

    assert json.loads((folder / "photos.json").read_text(encoding="utf-8")) == {
        "photos": [{"beer": "canular", "small": "sharp-320.webp", "large": "sharp-960.webp"}],
        "others": [],
        "refused": [
            {"beer": "factice", "name": "Brune à la Façade", "photo": "held.png", "faults": ["a hand or the dark hides the edge"]}
        ],
    }
    with Image.open(folder / "sheet.jpg") as sheet:
        assert sheet.width > 0


def test_does_not_take_its_own_results_for_photos(batch):
    folder, add, _, reader = batch
    add("canular.png", shapes.can())

    prepare(folder, reader)

    assert [beer.name for beer in read_beers(folder)] == ["canular"]


def test_goes_on_when_a_photo_cannot_be_read(batch):
    folder, add, _, reader = batch
    add("good.png", shapes.can())
    (folder / "broken.jpg").write_bytes(b"not a photo")

    broken, good = prepare(folder, reader)

    assert broken.refused[0].faults == [Fault.UNREADABLE]
    assert good.kept is not None
