import subprocess
import sys
from pathlib import Path

TOOL = Path(__file__).resolve().parents[1]


def played(*arguments):
    return subprocess.run(
        [sys.executable, "-m", "cut_out", *arguments], cwd=TOOL, capture_output=True, text=True, check=False
    )


def test_starts_from_the_folder_of_the_tool():
    assert played("--help").returncode == 0


def test_says_which_folder_is_missing():
    answer = played("../../data/nowhere")

    assert answer.returncode == 2
    assert "no such folder" in answer.stderr


def test_says_where_the_model_must_be(tmp_path):
    assert "no cutout model at" in played(str(tmp_path), "--model", "nowhere.onnx").stderr
