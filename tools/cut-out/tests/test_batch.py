import json

import cv2
import numpy as np
import pytest
from PIL import Image

from cut_out.batch import SameName, prepare, read_beers
from cut_out.faults import Fault
from cut_out.sheet import DARK, GAP, HALF, LIGHT

from . import shapes
from .test_faults import photo_of


def a_beer(beer, name, photographed=()):
    return {"id": beer, "name": name, "photographedFormats": list(photographed)}


def sent(beer, photo, beer_format="can50"):
    return {"beer": beer, "format": beer_format, "photo": photo}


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
            sent("canular", "a.png"),
            sent("canular", "b.png"),
            sent("factice", None),
        ],
        [a_beer("canular", "Canular Cerise"), a_beer("factice", "Factice")],
    )

    [beer] = read_beers(folder)

    assert (beer.id, beer.name) == ("canular", "Canular Cerise")
    assert [photo.name for photo in beer.photos] == ["a.png", "b.png"]


def test_prepares_a_photo_for_each_format_of_a_beer(batch):
    folder, add, write_queue, reader = batch
    add("can.png", shapes.can())
    add("bottle.png", shapes.bottle())
    write_queue(
        [sent("canular", "can.png"), sent("canular", "bottle.png", "bottle33")],
        [a_beer("canular", "Canular Cerise", photographed=["can50"])],
    )

    bottle, can = prepare(folder, reader)

    assert (bottle.title, can.title) == ("Canular Cerise, bottle33", "Canular Cerise, can50")
    summary = json.loads((folder / "photos.json").read_text(encoding="utf-8"))
    assert [(line["format"], line["small"]) for line in summary["photos"]] == [("bottle33", "bottle-320.webp")]
    assert [(line["format"], line["small"]) for line in summary["replacements"]] == [("can50", "can-320.webp")]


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
        [sent("canular", f"{name}.png") for name in ("soft", "sharp", "held")],
        [a_beer("canular", "Canular Cerise")],
    )

    [prepared] = prepare(folder, reader)

    assert prepared.kept.source == "sharp.png"
    assert [other.source for other in prepared.others] == ["soft.png"]
    assert [(refused.source, refused.faults) for refused in prepared.refused] == [("held.png", [Fault.HAND])]


def test_writes_the_two_sizes_without_metadata(batch):
    folder, add, write_queue, reader = batch
    add("sharp.png", shapes.can())
    write_queue([sent("canular", "sharp.png")], [a_beer("canular", "Canular")])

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
            sent("canular", "sharp.png"),
            sent("factice", "held.png"),
        ],
        [a_beer("canular", "Canular Cerise"), a_beer("factice", "Brune à la Façade")],
    )

    prepare(folder, reader)

    assert json.loads((folder / "photos.json").read_text(encoding="utf-8")) == {
        "photos": [{"beer": "canular", "format": "can50", "small": "sharp-320.webp", "large": "sharp-960.webp"}],
        "others": [],
        "replacements": [],
        "refused": [
            {
                "beer": "factice",
                "format": "can50",
                "name": "Brune à la Façade",
                "photo": "held.png",
                "faults": ["a hand or the dark hides the edge"],
            }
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


def test_sets_apart_a_photo_that_would_replace_the_one_online(batch):
    folder, add, write_queue, reader = batch
    add("sharp.png", shapes.can())
    write_queue([sent("canular", "sharp.png")], [a_beer("canular", "Canular", photographed=["can50"])])

    prepare(folder, reader)

    summary = json.loads((folder / "photos.json").read_text(encoding="utf-8"))
    assert summary["photos"] == []
    assert summary["replacements"] == [{"beer": "canular", "format": "can50", "small": "sharp-320.webp", "large": "sharp-960.webp"}]


def test_reads_the_photos_that_adrien_adds_next_to_a_queue(batch):
    folder, add, write_queue, _ = batch
    add("sent.png", shapes.can())
    add("factice.png", shapes.can())
    write_queue([sent("canular", "sent.png")], [a_beer("canular", "Canular")])

    assert [(beer.id, beer.name) for beer in read_beers(folder)] == [("canular", "Canular"), (None, "factice")]


def test_leaves_the_back_of_a_beer_out(batch):
    folder, add, write_queue, _ = batch
    add("front.png", shapes.can())
    add("front-back.png", shapes.can())
    write_queue([{**sent("canular", "front.png"), "backPhoto": "front-back.png"}], [a_beer("canular", "Canular")])

    [beer] = read_beers(folder)

    assert [photo.name for photo in beer.photos] == ["front.png"]


def test_says_that_it_cannot_read_a_photo_of_an_iphone(batch):
    folder, _, _, reader = batch
    (folder / "canular.heic").write_bytes(b"heic")

    [beer] = prepare(folder, reader)

    assert beer.refused[0].faults == [Fault.UNREADABLE]


def test_refuses_two_photos_that_would_write_the_same_file(batch):
    folder, add, _, reader = batch
    add("canular.png", shapes.can())
    add("canular.jpg", shapes.can())

    with pytest.raises(SameName, match="canular"):
        prepare(folder, reader)


def test_goes_on_when_the_tool_fails_on_a_photo(batch):
    folder, add, _, reader = batch
    add("factice.png", shapes.can())
    add("good.png", shapes.can())
    reader.masks[10] = np.zeros((0, 0), np.uint8)

    failed, good = prepare(folder, reader)

    assert failed.refused[0].faults == [Fault.FAILED]
    assert good.kept is not None


def test_leaves_no_result_of_an_earlier_run_for_a_photo_now_refused(batch):
    folder, add, _, reader = batch
    add("canular.png", shapes.can())
    prepare(folder, reader)
    reader.masks[10] = shapes.with_finger(shapes.can(), height=200)
    (folder / "by-hand-960.webp").write_bytes(b"kept")

    prepare(folder, reader)

    assert not (folder / "canular-960.webp").exists()
    assert not (folder / "canular-320.webp").exists()
    assert (folder / "by-hand-960.webp").exists()


def test_tells_each_beer_as_soon_as_it_is_ready(batch):
    folder, add, _, reader = batch
    add("canular.png", shapes.can())
    add("factice.png", shapes.can())
    told = []

    prepare(folder, reader, tell=lambda beer: told.append((beer.name, (folder / "sheet.jpg").exists())))

    assert told == [("canular", False), ("factice", False)]


def test_shows_the_beer_on_light_and_on_dark(batch):
    folder, add, _, reader = batch
    add("canular.png", shapes.can())

    prepare(folder, reader)

    with Image.open(folder / "sheet.jpg") as sheet:
        for left, background in ((8, LIGHT), (8 + HALF + GAP, DARK)):
            assert sheet.getpixel((left + 5, 260)) == pytest.approx(background, abs=6)
            beer = np.asarray(sheet.crop((left + HALF // 2 - 20, 200, left + HALF // 2 + 20, 300)))
            assert beer.std() > 30
