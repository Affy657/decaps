import argparse
import sys
from pathlib import Path
from urllib.error import URLError

from .batch import SHEET, PreparedBeer, SameName, prepare
from .link import ClosedLink, NotEmpty, receive, send_back
from .model import OtherModel, download_unless_there
from .reader import Reader

ROOT = Path(__file__).resolve().parents[3]
MODEL = ROOT / "data" / "modele" / "birefnet-lite.onnx"


def tell(beer: PreparedBeer) -> None:
    print(f"{beer.title}: {beer.kept.source if beer.kept else 'no photo good enough'}", flush=True)
    for photo in beer.refused:
        print(f"  {photo.source} refused: {', '.join(photo.faults)}", flush=True)


def cut_out(folder: Path, link: str | None, model: Path | None) -> None:
    links = receive(link, folder) if link else {}
    if not model:
        download_unless_there(MODEL)
    beers = prepare(folder, Reader(model or MODEL), tell)
    if links:
        print(f"sent back: {len(send_back(folder, beers, links))} of {len(links)}, look at {folder / SHEET}")


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(prog="cut_out", description="Cut the beers out of the photos of a batch")
    parser.add_argument("batch", type=Path, help="the folder of the batch, with or without a queue.json")
    parser.add_argument("--link", help="the link of open_photos_to_cut_out, to download the photos and send them back")
    parser.add_argument("--model", type=Path, help="the BiRefNet lite model, in ONNX, downloaded when left out")
    options = parser.parse_args()
    if not options.link and not options.batch.is_dir():
        parser.error(f"no such folder: {options.batch}")
    if options.model and not options.model.is_file():
        parser.error(f"no cutout model at {options.model}")
    try:
        cut_out(options.batch, options.link, options.model)
    except (ClosedLink, NotEmpty, OtherModel, SameName, URLError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
