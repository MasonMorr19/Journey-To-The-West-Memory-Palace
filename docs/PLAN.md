# 利瑪竇記憶宮殿 · The Matteo Ricci Memory Palace (plan)

Status: **approved 14 December 2026, traditional characters first.** The
palace layout in section 3 is replaced by the city-tier design in [LOCI.md](LOCI.md)
(10 major + 10 minor cities, 3 hooks each).
Nothing below is built yet. Uncertain claims are marked ⚠️.

## 1. The idea in one picture

In 1596, in the city of Nanchang, Matteo Ricci (利瑪竇) wrote a small book on
the art of memory in Chinese and gave it to the governor of Jiangxi, Lu Wangai,
for his three sons. In it he builds one room, a reception hall facing south.
You walk in the door, turn right, and meet four pictures in the four corners.
Each picture *is* a character, split into its parts:

| Corner | Character | Ricci's picture | Parts |
|---|---|---|---|
| South-east | 武 wǔ, war, martial | two warriors: one strikes with a spear, the other grips his wrist to stop the blow | 戈 spear + 止 stop |
| North-east | 要 yào, need, must | a woman from the west | 西 west + 女 woman |
| North-west | 利 lì, profit (and Ricci's own surname) | a farmer cutting grain with a knife | 禾 grain + 刀 knife |
| South-west | 好 hǎo, good | a servant girl holding a child | 女 woman + 子 child |

He also told his readers to place the character 十 (ten) at every tenth
place, so they always know where they are in the count.

Sources: Spence, *The Memory Palace of Matteo Ricci* (1984), ch. 1, notes 1, 7,
23-25, 74, citing Ricci's *Xiguo jifa* 西國記法 and his letter of 13 Oct 1596;
Shixiang Jin, "Western Art of Memory (Xiguo jifa, 1596)", Routledge 2022
(catalogue record, chapter not yet read ⚠️).

So the whole app is that reception hall, grown into a palace along the road
Ricci actually walked. Every method in it is one a learner could have used
long ago: **a place, a picture, a sound said aloud, and the hand writing it.**

## 2. "As if we learned it 2,000 years ago"

Plain truth first: Ricci lived 400 years ago, not 2,000. But his memory art
came from Roman books of about 2,000 years ago (*Ad Herennium*, Quintilian,
Cicero), and the Chinese side has its own 2,000-year-old tool: Xu Shen's
*Shuowen Jiezi* 說文解字 (about 100 CE), the first dictionary that explains
each character by its parts. So the app joins two traditions that are both
about two thousand years old, and Ricci is the person who joined them.

| Old method | Where it comes from | What it becomes in the app |
|---|---|---|
| Places in order, turn right at the door | Ricci 1596, from *Ad Herennium* | The palace walk |
| A vivid picture made of the parts | Ricci's four corner images | Each station's image |
| 十 at every tenth place | Ricci, from the Roman "golden hand" | Every 10th station is a 十 gate |
| Explain a character by its parts and its sound | Shuowen Jiezi, 六書 six kinds of characters | The Split room |
| Say it aloud, chant in rhythm | Old Chinese schools read texts aloud (誦) | Hear room and Chant |
| Trace over red characters on a grid | 描紅 red tracing, 米字格 grid ⚠️ (age of the grid not yet checked) | Trace room |
| Pair words and lines | 對對子 couplet practice ⚠️ (to verify) | Sentence room |
| A text where no character repeats | 千字文 Thousand Character Classic (6th c., public domain) | Chant spine for later halls |

No streaks, no red due-counts. Like Diwa, review grows 1, 2, 4, 8, 16 days and
progress shows as lanterns lit.

## 3. The palace: Ricci's road

**The Reception Hall 客堂** (Ricci's own room, as above) is the door.
We add one thing in the centre, marked as ours, not Ricci's: a hearth with
**和 peace** (禾 grain + 口 mouth: enough grain for every mouth ⚠️ this is a
memory picture, not the historical origin).

Then ten halls, one per city on his road, ten places each = **100 stations**.
Place 10 of every hall is a 十 gate.

| # | Hall | Years | Theme of its ten characters (draft) |
|---|---|---|---|
| 1 | Macerata 馬切拉塔 | born 1552 | home and family: 家 人 父 母 子 女 ... |
| 2 | Rome 羅馬 | 1571 | school and learning: 學 書 文 字 師 ... |
| 3 | Lisbon 里斯本 | sails 1578 | sea and travel: 水 海 船 風 ... |
| 4 | Goa 果阿 | 1578 | sun, heat, trade: 日 火 買 賣 ... |
| 5 | Macau 澳門 | 1582 | the gate, mouth and speech: 門 口 言 說 ... |
| 6 | Zhaoqing 肇慶 | 1583 | earth and the first world map: 地 圖 山 土 ... |
| 7 | Shaozhou 韶州 | 1589 | light and lanterns: 光 明 月 夜 ... |
| 8 | Nanchang 南昌 | 1595 | memory and the heart (the memory book): 心 記 想 忘 ... |
| 9 | Nanjing 南京 | 1595/1599 | city, roads and numbers: 京 道 一 二 三 ... |
| 10 | Beijing 北京 | 1601, died 1610 | friendship and peace: 友 朋 和 平 天 ... |

Dates checked in two sources (Spence; Wikipedia "Matteo Ricci"). Wikipedia
gives both 1588 and 1589 for leaving Zhaoqing ⚠️.

Every station holds: one character, its parts, Ricci-style picture, its sound
(with tone), one two-character word, one short sentence. Characters are picked
for everyday use (frequency check against HSK 1-2 lists) and so that their
parts are already met earlier in the walk where possible.

The last hall ends on **和平 hépíng, peace**, and on Ricci's book
**交友論 On Friendship** (written in Nanchang, end of 1595). War appears only
as 武, and only with its peace reading beside it (see section 6).

**Mirror wing (later):** the repo's name comes from *Journey to the West*.
Xuanzang went west to learn; Ricci came east to learn. The existing
`src/data/characters.json` (15 characters with Journey to the West pictures)
becomes a second, shorter walk in the opposite direction.

## 4. Rooms

1. **Walk 走** the palace: enter, turn right, station by station, auto-walk.
2. **Hear 聽** first: hear the sound, pick the character; tones drawn as a
   pitch line; sound families (青 清 晴 請 情 share the sound part 青) so you
   hear how characters are related. Chant mode reads a line in rhythm.
3. **Split 拆** (Shuowen room): each character's parts, its kind (picture,
   pointer, two meanings joined, or meaning + sound), and a map of every
   palace character that shares a part.
4. **Trace 描紅**: red character on a 米字格 grid; draw each stroke in order,
   hints after misses (like the Baybayin trace in Diwa), then write from memory.
5. **Words 詞**: two characters join into a word (火 + 山 = 火山 volcano).
6. **Sentences 句**: build sentences from tiles of learned characters, simple
   patterns first (是, 有, 在, 不, 嗎), then pair lines like couplets.
7. **Review 溫**: lanterns, 1-2-4-8-16 days. *(Built 26 December 2026.)*
8. **StoryMap 利瑪竇之路**: below.

## 5. StoryMap: "Our road to Beijing"

**Built (26 December 2026)** as the Story room inside the same page, not a separate one, so the sound, the lanterns
and the phone copy are shared. It has fifteen chapters (twelve on Ricci's road, three onward) to match the city design in LOCI.md.

A separate offline page, told in "we" as if we made the journey: ten
chapters, one per hall, each opening the hall's ten characters. Same recipe
as the Diwa StoryMaps: Leaflet bundled in the page, Natural Earth outlines,
no tile servers (works behind the VPN and in the artifact viewer). The road
line grows chapter by chapter. Closing chapter: Beijing, friendship, 和平.

## 6. Being honest about the pictures

- **武 is the counterexample.** The old reading 止戈為武 "stopping the spear is
  martial" is about 2,500 years old (*Zuozhuan*, King Zhuang of Chu) and Xu
  Shen repeats it. But oracle-bone writing suggests 止 there was a foot:
  marching with a spear. We show both: the peace reading as our chosen
  memory picture, the oracle-bone reading as history.
- Ricci's pictures are memory tools, not etymology. Each station says which
  it is: "historical origin" (from Shuowen or modern scholarship) or
  "memory picture".
- Ricci was a Jesuit missionary; his 十 also stood for the cross. The app
  tells that plainly in the StoryMap and does not preach. His four religious
  prints (in Cheng Dayue's *Ink Garden*, 1606) appear only as history.

## 7. Script

Ricci wrote traditional characters (simplified did not exist until the 1950s).
Proposal: **traditional first, simplified shown beside it** where different,
pinyin with tone marks, larger fonts throughout. (Your choice.)

## 8. Build: how and with what

- **One offline web app** (plain HTML and JavaScript, no install), same style
  as Diwa's phone app: opens from disk on the PC, works behind the VPN,
  publishes as a private phone artifact. Python scripts build the data; one
  fixed seed so builds repeat exactly.
- The existing React Native, Java and Python files are kept (moved to
  `legacy/` only if you say yes).
- Tests: `tools/check.py` (100/100 stations filled, every character has
  stroke data, every part link resolves, every sentence uses only learned
  characters, last station is 和平), a browser smoke test with screenshots,
  and a GitHub Actions check on every PR.

### Data and licences

| Data | Use | Licence |
|---|---|---|
| hanzi-writer 3.7.3 (code) | stroke drawing and tracing quiz | MIT |
| hanzi-writer-data / Make Me a Hanzi `graphics.txt` | stroke shapes (Kaiti brush style, from Arphic fonts) | Arphic Public License (copy shipped) |
| Make Me a Hanzi `dictionary.txt` | parts, kind, short origin hints | LGPL 3 (copy shipped) |
| CC-CEDICT (via npm `cedict-json`) | words, pinyin, English | CC BY-SA 4.0 ⚠️ confirm on download |
| Shuowen Jiezi, Thousand Character Classic | old glosses, chant lines | public domain |
| Sound | recorded on your PC with edge-tts Chinese voices (like Blessica for Tagalog), browser voice as fallback | Microsoft output, private use ⚠️ |
| Spence's book | our notes in our own words only | in copyright: no text copied |

Only the ~150 characters the palace uses are shipped, not all 9,000.

## 9. Size and order (estimate)

About 100 stations + 4 corner images + centre, ~150 characters with parts,
~1.5 MB of data, ~300 sound clips (two minutes to record on the PC).
Nine small PRs, each merged when green, README updated each time:

1. This plan.
2. Data pipeline, licences, `check.py`, CI.
3. Reception Hall + walk (first look on your screen).
4. Hear room + PC sound recorder.
5. Trace room.
6. Split room + connection map.
7. Words + sentences + chant.
8. StoryMap.
9. Private phone artifact.

## 10. Questions for you

1. Go ahead with this plan? Traditional first (recommended) or simplified first?
2. The public repo holds a copy of Spence's book (an in-copyright epub).
   May I remove it from the repo? (It stays in old commits unless you also
   want history cleaned.)
3. May I move the old React Native / Java / Python files into `legacy/`?
