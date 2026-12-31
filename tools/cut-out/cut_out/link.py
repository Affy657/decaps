import json
import urllib.request
from pathlib import Path
from urllib.error import HTTPError

from .batch import LARGE, SMALL, PreparedBeer

LINKS = "address", "small", "large"
SIGNED_HEADERS = {"Content-Type": "image/webp", "x-goog-content-length-range": "0,2097152"}
LONGEST_WAIT = 60


class NotEmpty(Exception):
    pass


class ClosedLink(Exception):
    pass


def ask(request: urllib.request.Request) -> bytes:
    try:
        with urllib.request.urlopen(request, timeout=LONGEST_WAIT) as answer:
            return answer.read()
    except HTTPError as error:
        raise ClosedLink(f"a link lasts an hour, open the photos again: {error}") from error


def download(address: str) -> bytes:
    return ask(urllib.request.Request(address))


def send(file: Path, address: str) -> None:
    ask(urllib.request.Request(address, file.read_bytes(), SIGNED_HEADERS, method="PUT"))


def receive(link: str, folder: Path) -> dict[str, dict]:
    folder.mkdir(parents=True, exist_ok=True)
    if any(folder.iterdir()):
        raise NotEmpty(f"give an empty folder: {folder}")
    batch = json.loads(download(link))
    links = {}
    for addition in batch["additions"]:
        links[addition["photo"]] = {name: addition.pop(name) for name in LINKS}
        (folder / addition["photo"]).write_bytes(download(links[addition["photo"]]["address"]))
    (folder / "queue.json").write_text(json.dumps(batch, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return links


def send_back(folder: Path, beers: list[PreparedBeer], links: dict[str, dict]) -> list[str]:
    good = [photo for beer in beers for photo in ([beer.kept] if beer.kept else []) + beer.others]
    for photo in good:
        send(folder / photo.file_of(SMALL), links[photo.source]["small"])
        send(folder / photo.file_of(LARGE), links[photo.source]["large"])
    return [photo.source for photo in good]
