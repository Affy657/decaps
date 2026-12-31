import json
from collections import Counter
from dataclasses import dataclass, field
from itertools import groupby
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from .faults import Fault, faults_of, sharpness_of
from .finish import cut_out, with_height
from .outline import Outline, outline_of
from .sheet import sheet_of

HEIGHTS = SMALL, LARGE = 320, 960
PHOTO_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
QUALITY = 82
SHEET = "sheet.jpg"
SUMMARY = "photos.json"
PREVIEW = (560, 960)


class SameName(Exception):
    pass


def result_of(source: str, height: int) -> str:
    return f"{Path(source).stem}-{height}.webp"


@dataclass(frozen=True)
class BeerToPhotograph:
    id: str | None
    name: str
    photos: list[Path]
    format: str | None = None
    has_photo: bool = False


@dataclass(frozen=True)
class ReadPhoto:
    source: str
    faults: list[Fault]
    sharpness: float = 0
    preview: Image.Image | None = None

    def file_of(self, height: int) -> str:
        return result_of(self.source, height)


@dataclass(frozen=True)
class PreparedBeer:
    id: str | None
    name: str
    kept: ReadPhoto | None
    format: str | None = None
    has_photo: bool = False
    others: list[ReadPhoto] = field(default_factory=list)
    refused: list[ReadPhoto] = field(default_factory=list)

    @property
    def title(self) -> str:
        return f"{self.name}, {self.format}" if self.format else self.name


def is_a_source(file: Path) -> bool:
    is_a_result = file.name == SHEET or file.stem.endswith(tuple(f"-{height}" for height in HEIGHTS))
    return file.suffix.lower() in PHOTO_TYPES and not is_a_result


def beer_and_format_of(addition: dict) -> tuple[str, str]:
    return addition["beer"], addition["format"]


def read_queue(folder: Path) -> dict:
    queue = folder / "queue.json"
    return json.loads(queue.read_text(encoding="utf-8")) if queue.exists() else {"additions": [], "beers": []}


def beers_of(queue: dict, folder: Path) -> list[BeerToPhotograph]:
    known = {beer["id"]: beer for beer in queue["beers"]}
    sent = sorted((addition for addition in queue["additions"] if addition["photo"]), key=beer_and_format_of)
    return [
        BeerToPhotograph(
            beer,
            known[beer]["name"],
            [folder / addition["photo"] for addition in additions],
            beer_format,
            beer_format in known[beer]["photographedFormats"],
        )
        for (beer, beer_format), additions in groupby(sent, key=beer_and_format_of)
    ]


def read_beers(folder: Path) -> list[BeerToPhotograph]:
    queue = read_queue(folder)
    sent = beers_of(queue, folder)
    named = {addition.get(side) for addition in queue["additions"] for side in ("photo", "backPhoto")}
    alone = [file for file in sorted(folder.iterdir()) if is_a_source(file) and file.name not in named]
    return sent + [BeerToPhotograph(None, file.stem, [file]) for file in alone]


def refuse_the_same_name(beers: list[BeerToPhotograph]) -> None:
    names = Counter(photo.stem for beer in beers for photo in beer.photos)
    twice = [name for name, count in names.items() if count > 1]
    if twice:
        raise SameName(f"several photos have the same name: {', '.join(twice)}")


def remove_the_results(folder: Path, beers: list[BeerToPhotograph]) -> None:
    pictures = [result_of(photo.name, height) for beer in beers for photo in beer.photos for height in HEIGHTS]
    for result in [SHEET, SUMMARY, *pictures]:
        (folder / result).unlink(missing_ok=True)


def preview_of(picture: Image.Image) -> Image.Image:
    preview = picture.convert("RGBA")
    preview.thumbnail(PREVIEW, Image.Resampling.LANCZOS)
    return preview


def finish(file: Path, photo: np.ndarray, outline: Outline) -> ReadPhoto:
    picture = cut_out(photo, outline)
    for height in HEIGHTS:
        with_height(picture, height).save(file.with_name(result_of(file.name, height)), quality=QUALITY, method=6)
    return ReadPhoto(file.name, [], sharpness_of(photo, outline), preview_of(picture))


def read_photo(file: Path, reader) -> ReadPhoto:
    content = np.fromfile(file, np.uint8) if file.exists() else np.empty(0, np.uint8)
    photo = cv2.imdecode(content, cv2.IMREAD_COLOR) if content.size else None
    if photo is None:
        return ReadPhoto(file.name, [Fault.UNREADABLE])
    try:
        mask = reader.mask_of(photo)
        outline = outline_of(mask)
        faults = faults_of(photo, outline, reader.closer_mask_of(photo, mask))
        if not faults:
            return finish(file, photo, outline)
    except (cv2.error, IndexError, ValueError):
        faults = [Fault.FAILED]
    return ReadPhoto(file.name, faults, preview=preview_of(Image.fromarray(photo[..., ::-1])))


def prepare_beer(beer: BeerToPhotograph, reader) -> PreparedBeer:
    read = [read_photo(photo, reader) for photo in beer.photos]
    good = sorted((photo for photo in read if not photo.faults), key=lambda photo: -photo.sharpness)
    return PreparedBeer(
        beer.id,
        beer.name,
        kept=good[0] if good else None,
        format=beer.format,
        has_photo=beer.has_photo,
        others=good[1:],
        refused=[photo for photo in read if photo.faults],
    )


def line_of(beer: PreparedBeer, photo: ReadPhoto) -> dict:
    return {"beer": beer.id, "format": beer.format, "small": photo.file_of(SMALL), "large": photo.file_of(LARGE)}


def summary_of(beers: list[PreparedBeer]) -> dict:
    return {
        "photos": [line_of(beer, beer.kept) for beer in beers if beer.kept and not beer.has_photo],
        "replacements": [line_of(beer, beer.kept) for beer in beers if beer.kept and beer.has_photo],
        "others": [line_of(beer, photo) for beer in beers for photo in beer.others],
        "refused": [
            {"beer": beer.id, "format": beer.format, "name": beer.name, "photo": photo.source, "faults": photo.faults}
            for beer in beers
            for photo in beer.refused
        ],
    }


def prepare(folder: Path, reader, tell=lambda beer: None) -> list[PreparedBeer]:
    asked = read_beers(folder)
    refuse_the_same_name(asked)
    remove_the_results(folder, asked)
    beers = []
    for beer in asked:
        beers.append(prepare_beer(beer, reader))
        tell(beers[-1])
    summary = json.dumps(summary_of(beers), ensure_ascii=False, indent=2)
    (folder / SUMMARY).write_text(summary + "\n", encoding="utf-8")
    if beers:
        sheet_of(beers).save(folder / SHEET, quality=90)
    return beers
