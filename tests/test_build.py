import json
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build_data  # noqa: E402


class Pinyin(unittest.TestCase):
    def test_marks(self):
        cases = {"zhong1": "zhōng", "hao3": "hǎo", "lu:4": "lǜ", "gou3": "gǒu",
                 "xiu1": "xiū", "gui4": "guì", "ma5": "ma", "Bai2": "Bái", "er2": "ér"}
        for raw, want in cases.items():
            self.assertEqual(build_data.syllable_marks(raw), want, raw)

    def test_phrase(self):
        self.assertEqual(build_data.pinyin_marks("he2 ping2"), "hé píng")


class Palace(unittest.TestCase):
    def setUp(self):
        self.p = json.loads((ROOT / "data" / "palace.json").read_text(encoding="utf-8"))

    def test_parts(self):
        self.assertEqual(build_data.parts("⿰禾口"), ["禾", "口"])
        self.assertEqual(build_data.parts("⿰？？"), [])

    def test_hall_corners(self):
        hall = [s for s in self.p["stations"] if s["place"] == "hall"]
        self.assertEqual([s["hook"].split()[-1] for s in hall[:4]], ["SE", "NE", "NW", "SW"])

    def test_traditional(self):
        # a few characters that differ from simplified must stay traditional
        heads = {s["char"] for s in self.p["stations"]}
        for t in "學門時樂記雲鐘馬麵電書":
            self.assertIn(t, heads)


if __name__ == "__main__":
    unittest.main()
