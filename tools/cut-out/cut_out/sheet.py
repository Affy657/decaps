from math import ceil
from typing import TYPE_CHECKING

from PIL import Image, ImageDraw, ImageFont

if TYPE_CHECKING:
    from .batch import PreparedBeer, ReadPhoto

LIGHT, DARK = (255, 247, 227), (46, 18, 7)
REFUSED = (190, 20, 20)
COLUMNS = 4
CELL = WIDTH, HEIGHT = 560, 640
HALF = 268
GAP = 4
PICTURE = 480


def shrunk(picture: Image.Image) -> Image.Image:
    small = picture.copy()
    small.thumbnail((HALF - 20, PICTURE), Image.Resampling.LANCZOS)
    return small


def cell_of(photo: "ReadPhoto", title: str, note: str) -> Image.Image:
    cell = Image.new("RGB", CELL, "white")
    draw = ImageDraw.Draw(cell)
    for place, color in enumerate((LIGHT, DARK)):
        left = 8 + place * (HALF + GAP)
        draw.rectangle((left, 8, left + HALF, 520), fill=color)
        if photo.preview:
            small = shrunk(photo.preview)
            cell.paste(small, (left + (HALF - small.width) // 2, 264 - small.height // 2), small)
    draw.text((12, 530), title, font=ImageFont.load_default(28), fill=DARK)
    draw.multiline_text((12, 570), note, font=ImageFont.load_default(20), fill=REFUSED if photo.faults else DARK)
    return cell


def cells_of(beer: "PreparedBeer") -> list[Image.Image]:
    note = "replaces the photo online\n" if beer.has_photo else ""
    kept = [cell_of(beer.kept, beer.title, note + beer.kept.source)] if beer.kept else []
    others = [cell_of(photo, beer.title, f"other choice\n{photo.source}") for photo in beer.others]
    return kept + others


def sheet_of(beers: "list[PreparedBeer]") -> Image.Image:
    good = [cell for beer in beers for cell in cells_of(beer)]
    out = [
        cell_of(photo, beer.title, "refused: " + "\n".join(photo.faults))
        for beer in beers
        for photo in beer.refused
    ]
    good_rows, refused_rows = (ceil(len(cells) / COLUMNS) for cells in (good, out))
    sheet = Image.new("RGB", (COLUMNS * WIDTH, (good_rows + refused_rows) * HEIGHT), "white")
    places = [*range(len(good)), *range(good_rows * COLUMNS, good_rows * COLUMNS + len(out))]
    for place, cell in zip(places, good + out, strict=True):
        sheet.paste(cell, (place % COLUMNS * WIDTH, place // COLUMNS * HEIGHT))
    return sheet
