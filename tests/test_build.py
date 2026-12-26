import json
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build_data  # noqa: E402
import build_map  # noqa: E402
import make_audio  # noqa: E402


class Pinyin(unittest.TestCase):
    def test_marks(self):
        cases = {"zhong1": "zhōng", "hao3": "hǎo", "lu:4": "lǜ", "gou3": "gǒu",
                 "xiu1": "xiū", "gui4": "guì", "ma5": "ma", "Bai2": "Bái", "er2": "ér"}
        for raw, want in cases.items():
            self.assertEqual(build_data.syllable_marks(raw), want, raw)

    def test_phrase(self):
        self.assertEqual(build_data.pinyin_marks("he2 ping2"), "hé píng")


class Readings(unittest.TestCase):
    ced = {"和": [{"pinyin": "He2", "english": ["surname He"], "traditional": "和"},
                  {"pinyin": "he2", "english": ["and"], "traditional": "和"},
                  {"pinyin": "huo4", "english": ["to mix"], "traditional": "和"}],
           "羅馬": [{"pinyin": "Luo2 ma3", "english": ["Rome"], "traditional": "羅馬"}]}

    def test_two_readings_must_choose(self):
        with self.assertRaises(SystemExit):
            build_data.resolve("和", self.ced)
        self.assertEqual(build_data.resolve("和|he2", self.ced)["py"], "hé")

    def test_missing_word_fails_unless_glossed(self):
        with self.assertRaises(SystemExit):
            build_data.resolve("果阿", self.ced)
        self.assertEqual(build_data.resolve("果阿|Guo3a1|Goa", self.ced)["py"], "Guǒ ā")

    def test_proper_noun_and_punctuation(self):
        self.assertEqual(build_data.resolve("羅馬", self.ced)["py"], "Luó mǎ")
        self.assertTrue(build_data.resolve("，", self.ced)["punct"])


class Clips(unittest.TestCase):
    def test_names_are_short_and_unique(self):
        names = [make_audio.clip_name(t[0]) for t in make_audio.items()]
        self.assertEqual(len(names), len(set(names)))
        self.assertLess(max(map(len, names)), 145)

    def test_every_maxim_has_a_clip(self):
        index = (ROOT / "web" / "data" / "audio-index.js").read_text(encoding="utf-8")
        for r in json.loads((ROOT / "data" / "friendship.json").read_text(encoding="utf-8"))["maxims"]:
            self.assertIn(json.dumps("".join(t.split("|")[0] for t in r["zh"].split()), ensure_ascii=False), index)


class Map(unittest.TestCase):
    def test_clip_cuts_to_the_box(self):
        got = build_map.clip([[-5, -5], [5, -5], [5, 5], [-5, 5]], (0, 0, 10, 10))
        self.assertEqual(build_map.area(got), 25)
        self.assertEqual(build_map.clip([[20, 20], [21, 20], [21, 21]], (0, 0, 10, 10)), [])

    def test_coast_across_180_degrees_is_continuous(self):
        got = build_map.unwrap([[179, 60], [-179, 61], [-178, 62], [179, 63]])
        self.assertEqual([x for x, _ in got], [179, 181, 182, 179])

    def test_simplify_keeps_corners(self):
        self.assertEqual(build_map.simplify([[0, 0], [1, 0.001], [2, 0], [2, 5]]), [[0, 0], [2, 0], [2, 5]])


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
