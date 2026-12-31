import hashlib
import shutil
import urllib.request
from pathlib import Path

ADDRESS = (
    "https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx"
)
FINGERPRINT = "5600024376f572a557870a5eb0afb1e5961636bef4e1e22132025467d0f03333"


class OtherModel(Exception):
    pass


def download_unless_there(place: Path) -> None:
    if place.is_file():
        return
    place.parent.mkdir(parents=True, exist_ok=True)
    received = place.with_suffix(".part")
    with urllib.request.urlopen(ADDRESS) as answer, received.open("wb") as file:
        shutil.copyfileobj(answer, file)
    with received.open("rb") as file:
        fingerprint = hashlib.file_digest(file, "sha256").hexdigest()
    if fingerprint != FINGERPRINT:
        received.unlink()
        raise OtherModel(f"not the model that we tried: {ADDRESS}")
    received.replace(place)
