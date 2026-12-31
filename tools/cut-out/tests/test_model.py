import hashlib

import pytest

from cut_out import model


@pytest.fixture
def published(tmp_path, monkeypatch):
    source = tmp_path / "published.onnx"
    source.write_bytes(b"model")
    monkeypatch.setattr(model, "ADDRESS", source.as_uri())
    monkeypatch.setattr(model, "FINGERPRINT", hashlib.sha256(b"model").hexdigest())
    return source


def test_downloads_the_model_once(tmp_path, published):
    place = tmp_path / "new" / "model.onnx"

    model.download_unless_there(place)
    published.unlink()
    model.download_unless_there(place)

    assert place.read_bytes() == b"model"


def test_keeps_nothing_of_another_model(tmp_path, published):
    published.write_bytes(b"other")
    place = tmp_path / "model.onnx"

    with pytest.raises(model.OtherModel):
        model.download_unless_there(place)

    assert list(tmp_path.iterdir()) == [published]
