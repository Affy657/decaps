import json
from dataclasses import dataclass, field
from itertools import groupby
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from .faults import Fault, faults_of, sharpness_of
from .finish import cut_out, with_height
from .outline import outline_of
from .sheet import sheet_of

HEIGHTS = SMALL, LARGE = 320, 960
PHOTO_TYPES = {".jpg", ".jpeg", ".png", ".webp"}
QUALITY = 82
SHEET = "sheet.jpg"


@dataclass(frozen=True)
class BeerToPhotograph:
    id: str | None
    name: str
    photos: list[Path]


@dataclass(frozen=True)
class ReadPhoto:
    source: str
    faults: list[Fault]
    sharpness: float = 0
    picture: Image.Image | None = None

    def file_of(self, height: int) -> str:
        return f"{Path(self.source).stem}-{height}.webp"


@dataclass(frozen=True)
class PreparedBeer:
    id: str | None
    name: str
    kept: ReadPhoto | None
    others: list[ReadPhoto] = field(default_factory=list)
    refused: list[ReadPhoto] = field(default_factory=list)


def is_a_source(file: Path) -> bool:
    is_a_result = file.name == SHEET or file.stem.endswith(tuple(f"-{height}" for height in HEIGHTS))
    return file.suffix.lower() in PHOTO_TYPES and not is_a_result


def read_beers(folder: Path) -> list[BeerToPhotograph]:
    queue = folder / "queue.json"
    if not queue.exists():
        return [BeerToPhotograph(None, file.stem, [file]) for file in sorted(folder.iterdir()) if is_a_source(file)]
    content = json.loads(queue.read_text(encoding="utf-8"))
    names = {beer["id"]: beer["name"] for beer in content["beers"]}
    sent = sorted((addition for addition in content["additions"] if addition["photo"]), key=lambda one: one["beer"])
    return [
        BeerToPhotograph(beer, names[beer], [folder / addition["photo"] for addition in additions])
        for beer, additions in groupby(sent, key=lambda one: one["beer"])
    ]


def read_photo(file: Path, reader) -> ReadPhoto:
    content = np.fromfile(file, np.uint8) if file.exists() else np.empty(0, np.uint8)
    photo = cv2.imdecode(content, cv2.IMREAD_COLOR) if content.size else None
    if photo is None:
        return ReadPhoto(file.name, [Fault.UNREADABLE])
    mask = reader.mask_of(photo)
    outline = outline_of(mask)
    if outline is None:
        return ReadPhoto(file.name, [Fault.NO_BEER])
    faults = faults_of(photo, outline, reader.closer_mask_of(photo, mask))
    return ReadPhoto(file.name, faults, sharpness_of(photo, outline), cut_out(photo, outline))


def prepare_beer(beer: BeerToPhotograph, reader) -> PreparedBeer:
    read = [read_photo(photo, reader) for photo in beer.photos]
    good = sorted((photo for photo in read if not photo.faults), key=lambda photo: -photo.sharpness)
    return PreparedBeer(
        beer.id,
        beer.name,
        kept=good[0] if good else None,
        others=good[1:],
        refused=[photo for photo in read if photo.faults],
    )


def line_of(beer: PreparedBeer, photo: ReadPhoto) -> dict:
    return {"beer": beer.id, "small": photo.file_of(SMALL), "large": photo.file_of(LARGE)}


def summary_of(beers: list[PreparedBeer]) -> dict:
    return {
        "photos": [line_of(beer, beer.kept) for beer in beers if beer.kept],
        "others": [line_of(beer, photo) for beer in beers for photo in beer.others],
        "refused": [
            {"beer": beer.id, "name": beer.name, "photo": photo.source, "faults": photo.faults}
            for beer in beers
            for photo in beer.refused
        ],
    }


def prepare(folder: Path, reader) -> list[PreparedBeer]:
    beers = [prepare_beer(beer, reader) for beer in read_beers(folder)]
    for beer in beers:
        for photo in [beer.kept, *beer.others] if beer.kept else []:
            for height in HEIGHTS:
                with_height(photo.picture, height).save(folder / photo.file_of(height), quality=QUALITY, method=6)
    summary = json.dumps(summary_of(beers), ensure_ascii=False, indent=2)
    (folder / "photos.json").write_text(summary + "\n", encoding="utf-8")
    if beers:
        sheet_of(beers).save(folder / SHEET, quality=90)
    return beers
