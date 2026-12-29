import argparse
import sys
from pathlib import Path

from .batch import PreparedBeer, SameName, prepare
from .reader import Reader

ROOT = Path(__file__).resolve().parents[3]
MODEL = ROOT / "data" / "modele" / "birefnet-lite.onnx"


def tell(beer: PreparedBeer) -> None:
    print(f"{beer.title}: {beer.kept.source if beer.kept else 'no photo good enough'}", flush=True)
    for photo in beer.refused:
        print(f"  {photo.source} refused: {', '.join(photo.faults)}", flush=True)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(prog="cut_out", description="Cut the beers out of the photos of a batch")
    parser.add_argument("batch", type=Path, help="the folder of the batch, with or without a queue.json")
    parser.add_argument("--model", type=Path, default=MODEL, help="the BiRefNet lite model, in ONNX")
    options = parser.parse_args()
    if not options.batch.is_dir():
        parser.error(f"no such folder: {options.batch}")
    if not options.model.is_file():
        parser.error(f"no cutout model at {options.model}")
    try:
        prepare(options.batch, Reader(options.model), tell)
    except SameName as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
