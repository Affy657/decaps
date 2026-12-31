import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

import pytest

from cut_out.batch import PreparedBeer, ReadPhoto
from cut_out.faults import Fault
from cut_out.link import ClosedLink, NotEmpty, receive, send_back


class Storage(BaseHTTPRequestHandler):
    def do_GET(self):
        content = self.server.files.get(self.path)
        self.send_response(200 if content else 404)
        self.end_headers()
        self.wfile.write(content or b"")

    def do_PUT(self):
        content = self.rfile.read(int(self.headers["Content-Length"]))
        self.server.files[self.path] = content
        self.server.headers[self.path] = dict(self.headers)
        self.send_response(200)
        self.end_headers()

    def log_message(self, *_):
        pass


@pytest.fixture
def storage():
    server = ThreadingHTTPServer(("localhost", 0), Storage)
    server.files, server.headers = {}, {}
    server.address = f"http://localhost:{server.server_port}"
    Thread(target=server.serve_forever, daemon=True).start()
    yield server
    server.shutdown()


@pytest.fixture
def link(storage):
    def linked(name):
        return {
            "id": name,
            "beer": "lune",
            "format": "can50",
            "photo": f"{name}.jpg",
            "address": f"{storage.address}/{name}",
            "small": f"{storage.address}/{name}-small",
            "large": f"{storage.address}/{name}-large",
        }

    beers = [{"id": "lune", "name": "Postiche Lune", "photographedFormats": []}]
    batch = {"additions": [linked("a"), linked("b")], "beers": beers}
    storage.files |= {"/batch": json.dumps(batch).encode(), "/a": b"photo a", "/b": b"photo b"}
    return f"{storage.address}/batch"


def test_downloads_the_photos_and_their_queue(tmp_path, link):
    folder = tmp_path / "lot"

    receive(link, folder)

    assert (folder / "a.jpg").read_bytes() == b"photo a"
    assert (folder / "b.jpg").read_bytes() == b"photo b"
    queue = json.loads((folder / "queue.json").read_text(encoding="utf-8"))
    assert queue["beers"][0]["name"] == "Postiche Lune"
    assert queue["additions"][0] == {"id": "a", "beer": "lune", "format": "can50", "photo": "a.jpg"}


def test_says_when_a_link_opens_nothing_any_more(tmp_path, storage):
    with pytest.raises(ClosedLink):
        receive(f"{storage.address}/old", tmp_path)


def test_leaves_the_photos_of_another_batch_alone(tmp_path, link):
    (tmp_path / "old.jpg").write_bytes(b"old")

    with pytest.raises(NotEmpty):
        receive(link, tmp_path)


def test_sends_back_the_good_photos_only(tmp_path, storage, link):
    links = receive(link, tmp_path)
    for size in (320, 960):
        (tmp_path / f"a-{size}.webp").write_bytes(f"cut {size}".encode())
    beer = PreparedBeer("lune", "Postiche Lune", ReadPhoto("a.jpg", []), refused=[ReadPhoto("b.jpg", [Fault.HAND])])

    sent = send_back(tmp_path, [beer], links)

    assert sent == ["a.jpg"]
    assert storage.files["/a-small"] == b"cut 320"
    assert storage.files["/a-large"] == b"cut 960"
    assert "/b-small" not in storage.files
    assert storage.headers["/a-large"]["Content-Type"] == "image/webp"
    assert storage.headers["/a-large"]["X-Goog-Content-Length-Range"] == "0,2097152"
