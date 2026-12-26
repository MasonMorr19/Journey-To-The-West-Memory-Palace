# 西遊記記憶宮殿 | Journey to the West Memory Palace
## Xī Yóu Jì Jì Yì Gōng Diàn | /ɕi joʊ tɕi tɕi ji kʊŋ tjen/

> *"For in truth this Memory Place System seems as if it had been invented for Chinese letters, for which it has particular effectiveness and use, in that each letter is a figure that means a thing."*
> — Matteo Ricci (利瑪竇 Lì Mǎdòu), 1595

---

## 🧭 New direction (December 2026): the Matteo Ricci Memory Palace

The app is being rebuilt around Matteo Ricci's own memory palace (Nanchang, 1596):
a reception hall with four character pictures (武 要 利 好), then ten halls along
his road from Macerata to Beijing, ending on 和平 (peace). Learn each character by
hearing it, splitting it into parts, tracing it, and building words and sentences.
Offline web app plus a StoryMap of the journey. **Plan (approved 14 Dec 2026, traditional characters first): [docs/PLAN.md](docs/PLAN.md).**
**Loci draft (20 cities, 3 hooks each, 60 loci): [docs/LOCI.md](docs/LOCI.md).**
The earlier React Native / Java / Python prototype now lives in [`legacy/`](legacy/);
the sections below describe that prototype.

---

## 🏛 Open the palace (offline)

Double-click **`run_palace.bat`** (or right-click **`run_palace.ps1`** → Run with PowerShell). Both open the same
[`web/index.html`](web/index.html) that the phone copy is built from. No install,
no internet: strokes, parts and words are all in `web/data/ricci-data.js`.

- **Left:** the road. The Reception Hall is drawn as Ricci's room (door in the south wall,
  turn right: 武 south-east, 要 north-east, 利 north-west, 好 south-west, our 和 in the middle),
  then each city with its three hooks (看 sight, 聽 sound, 手 hand). A red 十 marks every tenth place.
- **Right:** the station. Click the character (or press Space) to watch its strokes on a
  米字格 grid; 🔊 plays the recorded Google voice (or the browser's own Chinese voice where no clip exists);
  parts show what each piece means and which other palace characters share it; the word shows
  how the character joins another.
- ◀ ▶ keys walk the palace; **Walk on** walks by itself. Each station you visit lights a 🏮 lantern
  (saved in this browser only).
- **👂 Hear room** (button at the top): *Which character?* plays a sound and offers four
  characters (the wrong ones share its tone or first sound, so you must really listen);
  *Which tone?* shows the four tone shapes. 🐢 plays it slowly. Every answer leads back to its station.
- **✍ Write room** (button at the top, or *Write it* on any card): the stroke order as a strip of
  numbered pictures (newest stroke in red), then four ways to practise by hand, as pupils did with brush
  and red-printed sheets: **描紅** trace over the model, **臨帖** copy with the model beside you,
  **默寫** write from memory, and **自由** a free brush with no checking (like Diwa's Baybayin trace).
  The first three check every stroke and its order; after a slip or two the next stroke flashes as a hint.
  You can also practise each part on its own (the buttons beside the character). Written characters
  count as 🖌 beside the lanterns.
- **🗣 Speak room** (跟讀 *gēndú*, "read after the teacher"): for the current station, the character,
  its word and its place's reading sit side by side. 🔊 listen (🐢 slower), 🎙 say it (the browser
  records you), then 🔁 *Both* plays the model and then your voice. You judge: **像** close or **再** again.
  No machine scoring; close ones count as 🗣 beside the lanterns. The microphone works when the page is
  opened from disk in Chrome or Edge (`run_palace.bat`); some embedded viewers block it.
- **📖 Read room** (朗讀 *lǎngdú*, read aloud): one short reading for every place on the road, told as our
  own journey, from 我們走進客堂，向右轉。 to 朋友們一起走向和平。 Read it by yourself first, then check:
  *+ Pinyin*, *+ Meaning*, tap a word to hear it alone, tap a gold character to visit its station.
  *🏮 Ready only* shows the readings whose station characters you have all lit. Each card has the
  same recorder. The sentences are our own (data/readings.json) and are marked ⚠️ until a native
  speaker has read them; history notes cite Spence (1984).
- **🤝 交友論 On Friendship** (a shelf in the Read room): forty-two of the hundred maxims Ricci wrote in
  Chinese at Nanchang in 1595, in his own classical Chinese, with our own plain English, pinyin, a recorder and
  tap-to-hear. They run in six threads, our grouping and not his order: **一心** one heart, **信** trust and plain
  words, **助** helping hands, **寶** a treasure, **久** old friends, and last **和** harmony and peace, which closes on
  maxim 99, turning an enemy into a friend through kindness.
  **🧵 Threaded through the palace:** 19 stations (和, 友, 樂, 學, 星, 家, 門 ...) show Ricci's own line with their
  character in red; click it to open that maxim in the Read room. The Chinese (1595) is free to use; it was typed from
  page images of a modern edition and checked against Wikisource (38 of 42 exact; the four variants are noted)
  ([`data/friendship.json`](data/friendship.json)). No modern translation is copied.
- **🧱 Build room** (造句 *zàojù*, make a sentence): rebuild each reading from its words. **排 Arrange**:
  the word tiles come shuffled; listen (🔊, 🐢) or follow the meaning and tap them into order; a slip marks
  the first wrong tile and you try again. **填 Fill the gap**: one palace word is missing; choose it from four
  (a wrong pick says what that word means). The finished line shows with pinyin, plays, and counts as 🧱
  beside the lanterns. It checks against the palace's own line, so another good word order may be refused.
- **🍵 Review room** (溫習 *wēnxí*, "warm up what you learned"): every character you have lit comes back after
  1, 2, 4, 8, then every 16 days. First you see it, next time you hear it, then you must find it by its place.
  *🏛 Walk there* gives the memory picture as a hint; **Show me**, then judge yourself: **記得** remembered or **再** again
  (again brings it back at the end of the round, then tomorrow). A round is ten at most, in road order. There are no
  streaks and no counts of what is waiting, only a small gold light on the button when something is ready. Five
  shelves of lanterns show how far each character has come. Keys: Space shows, 1 again, 2 remembered.
- **🗺 Story room** (利瑪竇之路, our road to Beijing): the StoryMap. Fifteen short chapters told in "we", from Macerata
  to Beijing (1552-1610), then our own road onward to the bridge and 和平. **Travel on ▶** draws the next stretch of road
  with a small traveller in front (⛵ sea, 🛶 river, 🚶 land); each place shows its reading (🔊) and its station
  characters, and tapping one opens its station. *🗺 On the map* on any station card goes the other way. The gold dots fill as
  you light a place's lanterns. The coast and rivers are today's, from Natural Earth, with no borders drawn; the road is our
  sketch. The text and road live in [`data/story.json`](data/story.json), with a source for every chapter.
- **Layout (December 2026 redesign):** a slim top bar (seal 硯, title, a lantern progress bar, and ⚙ for the
  walk filter and voice). On the left, the rooms are grouped the way study goes: **學 Learn** (Station, Write),
  **練 Practise** (Hear, Speak, Build, Review), **用 Use** (Read, Story). The road is drawn as a journey line: each city
  is a stop whose lantern fills as you light its stations, and the red ring marks where you are. Each station
  card opens with a five-step guide (**看 See · 聽 Hear · 寫 Write · 說 Say · 讀 Read**) that ticks off what you
  have done and highlights the next step. On a phone the rooms become a bottom tab bar and the road folds
  behind a 📍 button.
- **Look:** dark lacquer-and-ink background with rice-paper writing squares; Georgia for all
  Latin text (Chinese falls back to the system's Chinese serif).
- **Phone and desktop are the same page.** `python tools/build_single.py` folds `web/` into one file,
  [`dist/ricci-palace.html`](dist/ricci-palace.html) (scripts, data and any recorded clips inlined), for the
  phone or a shared link. CI fails if that copy is out of date, so the two can't drift. The layout adapts to
  phone screens (one column, writing square sized to the screen, touch drawing).
- **Screen use:** on a desktop (1100 px and wider) the station card and the Write room spread into three
  equal columns side by side, so there is little scrolling; on a phone they fold into one column.
- **Text size:** body text 22.7 px (two points larger than before), Georgia throughout.
- **Recorded voices:** on the PC run `make_audio.bat` or `make_audio.ps1` (needs internet once; installs gTTS and edge-tts).
  The default voice is **Google's** Chinese voice (`--voice google`, Taiwan Mandarin; `google-cn` for mainland),
  which is reliable for pronunciation; Microsoft voices are optional extras.
  It records all 79 characters, 79 words the 26 readings and the 42 On Friendship maxims into `web/audio/` and lists them in
  `web/data/audio-index.js`; choose the voice in the box at the top
  (`--voice yunxi` male, `--voice hsiaochen` Taiwan, `--voice all`). After recording, run
  `python tools/build_single.py` so the phone copy carries the clips too. Characters with two readings
  are spoken through a same-sound character (樂 as 岳 yuè) so the voice says the palace reading.
  Until then the app uses the browser's own Chinese voice; if the browser has none (Brave, some Windows
  setups), a red note at the bottom says so instead of staying silent.
- Browser check: `node tests/smoke.js` (Playwright) walks all 79 stations, hears, writes a stroke, records with a fake microphone in Speak, opens all 26 readings, travels the 15 story chapters, reviews two rounds, builds a line in Build (wrong order, then right) and fills a gap, and saves
  screenshots; `node tests/smoke.js OUT dist/ricci-palace.html` tests the phone copy and
  `node tests/smoke.js OUT web/index.html phone` tests at iPhone size with touch.

---

## 🧱 How the data is built (Ricci palace)

Readings live in [`data/readings.json`](data/readings.json): words split by spaces; `word|pinyin`
picks one reading of a word with two (`和|he2`), `word|pinyin|English` adds a word CC-CEDICT lacks
(`果阿|Guo3a1|Goa`). The build stops on any word it cannot place, so a typo can't slip through.

One source of truth: [`data/palace.json`](data/palace.json) holds the 79 stations
(Reception Hall, road from Italy, 20 cities x 3 hooks, closing bridge): character,
reading, word, memory picture, source, and a ⚠️ flag for facts still to verify.
Corrections to the open data live in [`data/overrides.json`](data/overrides.json).

```bash
python tools/fetch_sources.py    # pinned downloads, sha256 checked, into .cache/
python tools/build_data.py       # writes web/data/ricci-data.js (strokes, parts, words)
python tools/build_map.py        # writes web/data/map-data.js (coast, rivers, story)
python tools/check.py            # invariants: 10+10 cities, 60 loci, strokes, readings, ends on 和平
python -m unittest discover -s tests
```

Standard library Python only. The build gives the same bytes every time, and
GitHub Actions (`health`) runs all these steps on every PR.
Data licences (Arphic PL, LGPL 3, CC BY-SA 4.0): [`LICENSES/`](LICENSES/README.md).

---

## 🎯 Project Vision

A bilingual (English/Chinese) memory palace application that synthesizes:
- **Matteo Ricci's mnemonic techniques** for Chinese character learning
- **Journey to the West's vivid imagery** as memory architecture  
- **ArcGIS StoryMaps** for geographical anchoring
- **Giordano Bruno's shadow/seal system** for abstract concept encoding

---

## 📚 Theoretical Foundation

### The Four Pillars (四柱 Sì Zhù)

| Pillar | Chinese | Pinyin | IPA | Source |
|--------|---------|--------|-----|--------|
| Visual Decomposition | 拆字法 | Chāizìfǎ | /tʂʰaɪ.tsz̩.fa/ | Ricci's ideograph analysis |
| Emotional Vividity | 情感鲜明 | Qínggǎn xiānmíng | /tɕʰiŋ.kɑn ɕjen.miŋ/ | Bruno's "striking images" |
| Spatial Architecture | 空间建构 | Kōngjiān jiàngòu | /kʰʊŋ.tɕjen tɕjɑŋ.koʊ/ | Memory Palace method |
| Narrative Journey | 叙事旅程 | Xùshì lǚchéng | /ɕy.ʂʐ̩ ly.tʂʰəŋ/ | Journey to the West pilgrimage |

### Regional Dialect Support (方言支持 Fāngyán Zhīchí)

The application respects China's linguistic diversity:

```
┌─────────────────────────────────────────────────────────────┐
│  Standard Mandarin (普通话 Pǔtōnghuà) - Default            │
├─────────────────────────────────────────────────────────────┤
│  Cantonese (粤语 Yuèyǔ) - 9 tones, Hong Kong/Guangzhou     │
│  Min Nan (闽南语 Mǐnnányǔ) - Fujian/Taiwan                 │
│  Shanghainese (上海话 Shànghǎihuà) - Wu dialect family     │
│  Sichuanese (四川话 Sìchuānhuà) - Southwestern Mandarin    │
└─────────────────────────────────────────────────────────────┘
```

### Philosophical Framework

**Marxist Dialectical Materialism Applied:**

1. **Unity of Opposites (对立统一 Duìlì tǒngyī)**
   - Characters emerge from contrasting elements
   - 明 (míng "bright") = 日 (sun) + 月 (moon)

2. **Quantitative → Qualitative Change (量变质变 Liàngbiàn zhìbiàn)**
   - Accumulating radicals transforms into character mastery
   - 214 radicals → 50,000+ characters

3. **Practice as Truth Criterion (实践是检验真理的唯一标准)**
   - Memory tested through spaced repetition and real usage

---

## 🏯 Memory Palace Architecture

### The 81 Tribulations as Learning Stations

Journey to the West's 81 trials (八十一难 Bāshíyī nàn) provide the structural framework:

```
LEVEL 1: Flower-Fruit Mountain (花果山)
├── Station 1: Water-Curtain Cave - Basic Strokes (基本笔画)
├── Station 2: Heavenly Peach Garden - Numbers (数字)
└── Station 3: Dragon Palace - Water Radicals (水部首)

LEVEL 2: Heaven's Court (天庭)
├── Station 4: Jade Emperor's Hall - Heaven/Earth Characters
├── Station 5: Laozi's Furnace - Fire & Metal Radicals
└── Station 6: Buddha's Palm - Buddhist Terminology

LEVEL 3-9: The Westward Journey (西行)
├── Silk Road Landmarks with ArcGIS Integration
├── Kingdom-specific vocabulary sets
└── Boss encounters = Character compound mastery tests
```

### The Five Pilgrims as Cognitive Functions

| Pilgrim | 中文 | Function | Memory Type |
|---------|------|----------|-------------|
| Tang Sanzang | 唐三藏 | Executive control | Declarative memory |
| Sun Wukong | 孙悟空 | Active cognition (心猿 Mind Monkey) | Working memory |
| Zhu Bajie | 猪八戒 | Emotional encoding | Emotional memory |
| Sha Wujing | 沙悟净 | Stability/persistence | Procedural memory |
| Bailong Ma | 白龙马 | Motivation/will | Motivation system |

---

## 🗺️ ArcGIS StoryMaps Integration

### Real-World Geographical Memory Anchors

| Location | Chinese | Coordinates | Memory Theme |
|----------|---------|-------------|--------------|
| Xi'an 西安 | 长安 Cháng'ān | 34.34°N, 108.94°E | Journey beginning - Basic radicals |
| Dunhuang 敦煌 | 莫高窟 | 40.14°N, 94.66°E | Buddhist cave art - Religious terms |
| Flaming Mountain | 火焰山 Huǒyàn shān | 42.95°N, 89.19°E | Fire characters |
| India 印度 | 灵鹫山 Língjiùshān | 25.00°N, 85.52°E | Complete mastery |

### StoryMap Layer Structure

```javascript
const memoryPalaceLayers = {
  basemap: "topographic",
  layers: [
    { id: "silk-road-route", type: "polyline", source: "historical_route.geojson" },
    { id: "memory-stations", type: "point", source: "stations.geojson" },
    { id: "character-density", type: "heatmap", source: "learned_characters.geojson" },
    { id: "demon-encounters", type: "polygon", source: "boss_areas.geojson" }
  ]
};
```

---

## 💻 Technical Architecture

### Technology Stack

| Layer | React Native (Prototype) | Java (Android) | Python (Backend) |
|-------|-------------------------|----------------|------------------|
| UI | React Native + Expo | Jetpack Compose | Flask API |
| State | Redux Toolkit | ViewModel/LiveData | SQLAlchemy |
| Maps | react-native-maps | ArcGIS SDK | ArcGIS Python API |
| Audio | expo-av | ExoPlayer | pydub |
| Data | AsyncStorage | Room DB | PostgreSQL |

### Directory Structure

```
journey-to-the-west-memory-palace/
├── src/
│   ├── components/          # React Native UI components
│   ├── screens/             # App screens
│   ├── data/                # Character databases, palace definitions
│   ├── utils/               # Helpers, pronunciation guides
│   └── services/            # API, ArcGIS integration
├── python/                  # Python backend & data processing
├── java/                    # Android native implementation
├── assets/
│   ├── images/              # Journey to the West artwork
│   ├── audio/               # Pronunciation files
│   └── fonts/               # Chinese typography
└── docs/                    # Strategy documents
```

---

## 🎨 Design Philosophy

### Visual Language

Inspired by:
- Traditional Chinese painting (山水画 shānshuǐhuà - landscape painting)
- Ming Dynasty book illustrations
- Buddhist temple architecture
- ArcGIS cartographic aesthetics

### Color Palette

| Color | Hex | Chinese Name | Symbolism |
|-------|-----|--------------|-----------|
| Imperial Yellow | #FFDF00 | 明黄 Míng huáng | Enlightenment, mastery |
| Celestial Blue | #1E90FF | 天蓝 Tiān lán | Heaven, wisdom |
| Demon Red | #DC143C | 丹红 Dān hóng | Trials, passion |
| Jade Green | #00A86B | 翡翠绿 Fěicuì lǜ | Growth, nature |
| Ink Black | #1C1C1C | 墨黑 Mò hēi | Calligraphy, foundation |

---

## 📖 Character Learning Example

### Station: Water-Curtain Cave (水帘洞 Shuǐlián dòng)

**Target Character:** 悟 (wù) - "enlightenment, awareness"

**Decomposition:**
```
悟 = 忄(心 heart) + 吾 (self)
    "When heart meets self, enlightenment arises"
```

**Memory Image:**
> Sun Wukong sits in meditation beneath the waterfall. The word 吾 (wú, "I/self") 
> floats above his head. A glowing heart (忄) pulses in his chest. 
> As they merge, golden light bursts forth - he has achieved 悟 (wù, awakening)!

**Pronunciation Guide:**
- Mandarin: wù /wu˥˩/ (4th tone, falling)
- Cantonese: ng6 /ŋ˨/ (low falling)
- Min Nan: gō͘ /ɡɔ˧˧/

**Usage in Text:**
> 悟空悟道 (Wùkōng wù dào)
> "Wukong awakens to the Way"

---

## 🚀 Getting Started

```bash
# Clone repository
git clone https://github.com/your-org/journey-to-the-west-memory-palace.git

# Install dependencies
cd journey-to-the-west-memory-palace
npm install

# Start React Native development
npx expo start

# Run Python backend
cd python
pip install -r requirements.txt
python app.py
```

---

## 📜 License

MIT License - 开源许可 (Kāiyuán xǔkě)

## 🙏 Acknowledgments

- Jonathan D. Spence - *The Memory Palace of Matteo Ricci*
- Anthony C. Yu - *Journey to the West* translation
- Giordano Bruno - *De Umbris Idearum*
- Frances Yates - *The Art of Memory*

---

*"Those who will live one hundred generations after us are not yet born, and I cannot tell what sort of people they will be. Yet thanks to the existence of written culture even those living ten thousand generations hence will be able to enter into my mind as if we were contemporaries."*

— 利瑪竇 Matteo Ricci, 1606
