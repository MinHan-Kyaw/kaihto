# Content management

## Files

| File                                 | Contents                                                                                                                               |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/consonantClasses.json`     | The three classes: `id`, `group`, live-syllable `tone` (a tone id), example consonant and sound, the book's `toneRules`                |
| `src/data/consonants.json`           | 44 consonants, each with its vocabulary `words`                                                                                        |
| `src/data/vowels.json`               | 32 vowels: `id` (written with `-` for the consonant), `group`, English `sound`, Burmese `pronunciation`, `audio`                       |
| `src/data/vowelGroups.json`          | Short, long, extra and standalone vowel groups: `id` and `tones` (tone ids) per consonant class                                        |
| `src/data/tones.json`                | The five tones: Thai name, an example syllable (คา ข่า ข้า ค้า ขา), pitch contour, `audio`                                                |
| `src/data/toneMarks.json`            | The four tone marks (chapter 4): mark, Thai name, Burmese and romanized pronunciation, the mark on กา (`example`), `audio`             |
| `src/data/guide.json`                | Thai names of live and dead syllables; chapter 4's unmarked syllable กา                                                                |
| `src/data/finalSounds.json`          | Chapter 6: the eight finals, letters with the same final sound, non-finals, the tone rules (`toneSections`)                            |
| `src/data/finalExamples.json`        | The owner's final sound examples: per vowel id, the live finals on ก (`final`, `result`, `sound`), `form`, `starred`, `unused`, `note` |
| `src/data/meanings.json`             | Meanings words by source chapter and page (chapter 3: 60, chapter 5: 3 × 20, chapter 7: 45): `chapter`, `sections` (`title`, `words`)  |
| `src/i18n/en.yml`, `src/i18n/mm.yml` | UI text in English and Burmese, including the names of classes, tones, vowel groups and syllables and the tones explanations           |
| `public/images/words/*.svg`          | Vocabulary pictures (vector)                                                                                                           |
| `public/audio/words/*.m4a`           | Thai audio                                                                                                                             |
| `public/audio/vowels/*.m4a`          | Thai vowel audio                                                                                                                       |
| `public/images/meanings/*.svg`       | Meanings pictures (vector)                                                                                                             |
| `public/audio/meanings/*.m4a`        | Thai audio of the Meanings words                                                                                                       |
| `public/audio/tone-marks/*.m4a`      | Thai audio of กา with no mark and with each tone mark                                                                                  |

## Word schema

```json
{
  "id": "ก",
  "character": "ก",
  "class": "middle",
  "words": [
    {
      "id": "ก-ไก่",
      "thai": "ไก่",
      "pronunciation": "ကောကိုင်",
      "meaning": "ကြက်",
      "meaningEn": "chicken",
      "pronunciationEn": "gor gai",
      "image": "/images/words/kai.svg",
      "audio": "/audio/words/kai.m4a"
    }
  ]
}
```

| Field             | Required | Rule                                                                                                                                                                           |
| ----------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`              | yes      | `<consonant>-<thai>`; never change once published                                                                                                                              |
| `thai`            | yes      | Thai script only                                                                                                                                                               |
| `pronunciation`   | yes      | Burmese script, provided by the project owner, stored exactly as the source gives it (e.g. `ကောကိုင်`). Cards show it under the letter and word; practice shows it under `ก (ไก่)` |
| `meaning`         | yes      | Burmese meaning, provided by the project owner                                                                                                                                 |
| `meaningEn`       | yes      | English meaning, shown when the page is in English                                                                                                                             |
| `pronunciationEn` | yes      | The letter name romanized for English readers (`gor gai`): `or` for the letter, `kh ch th ph` aspirated, `g j d dt b bp` unaspirated, syllables joined with `-`                |
| `image`           | no       | SVG path. Missing → placeholder on the consonant page, excluded from practice                                                                                                  |
| `audio`           | no       | Missing → no speaker button, silent selection in practice                                                                                                                      |

## Adding or changing content

1. Take the Thai word, Burmese pronunciation and Burmese meaning from the source or the project owner. Where the source
   has no Burmese pronunciation, write it as in [Burmese pronunciation](#burmese-pronunciation) and list it in the
   review log. Add the English meaning and romanized letter name (`meaningEn`, `pronunciationEn`) for English readers.
2. Add the word to the right consonant in `src/data/consonants.json`.
3. Add the image and audio files (see below) and reference them. To replace an existing picture or recording, give the
   new file a new name: browsers keep the old one for up to a week (`public/_headers`).
4. Run `npm test` — `src/data/consonants.test.ts` checks IDs, required fields, Burmese script, Unicode order and that
   referenced files exist.
5. Open a pull request and complete the content checklist in the template.

A word without Burmese pronunciation is incomplete; do not merge it with a placeholder.

## Meanings words

`meanings.json` is a list of source chapters in chapter order, each with its words in the source's order, split into
`sections`: one untitled section for a chapter on a single list (chapter 3), or one per English heading of the source, as
`title` (chapter 5: `Gp 1 + Vowels + Tone Mark`, `Gp 2 …`, `Gp 3 …`, one per page, spacing normalised as for the tone
rules; chapter 7: `Verbs`, one heading over two pages). The Meanings page shows each chapter under its own heading ("Chapter 3", `အခန်း 3`) on both tabs, and a titled
section's words in a dropdown under its title; each heading opens and closes its chapter or section, and only the first
chapter and each chapter's first section start open. To add another chapter's words, add `{ "chapter": <number>, "sections": [{ "words": [...] }] }` in chapter order;
never mix words from different chapters in one entry. In a `Gp N` section every word starts with a group N consonant
(`src/data/meanings.test.ts` checks).

Each word:

```json
{
  "id": "กา-crow",
  "thai": "กา",
  "syllables": ["กา"],
  "meaning": "ကျီးကန်း",
  "pronunciation": "ကား",
  "meaningEn": "crow",
  "pronunciationEn": "gaa",
  "image": "/images/meanings/ka-crow.svg",
  "audio": "/audio/meanings/ka.m4a"
}
```

- `id` is the Thai word; words spelt alike add the English meaning (`กา-kettle`, `กา-crow`). Ids are unique across all
  chapters. Never change it once published.
- `syllables` splits the word into its spoken syllables (`["ภู", "เขา"]`, `["คิด", "ถึง"]`). Each must be one consonant (or
  a cluster such as กล) + one vowel from `vowels.json`, with at most one tone mark and at most one final consonant, so its
  tone follows from the rules (`src/helpers/syllables.ts`); the Text tab shows it. A consonant said on its own with a short
  -ะ is a syllable too: สนุก is `["ส", "นุก"]`. A high or middle class one gives its class to a following
  ง ญ น ม ย ร ล ว, so นุก here is low.
- `meaning` is the Burmese meaning exactly as the source gives it; the source separates alternatives with `/` in chapter 3
  (`တွင်း/အပေါက်`) and `၊` in chapter 5 (`တွင်း၊ကန်`), stored as given, as are its brackets (`စီးသည်(ခွ)`) and dots
  for a gap in a phrase (`မ...ဘူး`, `...ချင်စရာကောင်းသည်`).
- `pronunciation` is the Burmese pronunciation, shown in brackets after the meaning on the Burmese Text tab. The source
  has none for these words, so it is written as in [Burmese pronunciation](#burmese-pronunciation).
- `pronunciationEn` is the word in Latin letters, one part per syllable joined with `-` (`phuu-khao`), following
  [Romanization](#romanization); the English Text tab shows it after the meaning.
- `image` and `audio` are required. The picture is `public/images/meanings/<romanized-slug>.svg` (or an existing
  `public/images/words/` picture of the same thing, as ฝา, เสือ, ไก่ and เต่า use); the audio says only the word, so words spelt
  alike share it. `src/data/meanings.test.ts` checks the fields, syllables, Unicode and files.

## Final sounds

`src/data/finalSounds.json` is the source's chapter 6 (PDF pages 74–77):

- `types`: the Thai names of live and dead finals; the owner marked both `mostlyUsed`.
- `finals`: the eight finals in the book's order, `type` `live` (สะกดเป็น) or `dead` (สะกดตาย), the `sound` in Latin letters
  (`ng`, `k`) and the Burmese `pronunciation`, the letter's name from the consonant chart with `အသတ်` (ง `ငေါအသတ်`), as the
  owner asked. `src/data/finalSounds.test.ts` checks the name against the chart.
- `sameSound`: the book's four แม่ groups, the letters that sound like a final (แม่กน: ญ ณ ร ล ฬ). The owner marked the
  extra live finals `mostlyUsed`. With `finals` and `notFinals` (ฉ ฌ ผ ฝ ห อ ฮ), every consonant appears exactly once.
- `toneSections`: the book's rules (`groups`, `vowel` `any`/`short`/`long`, `final`, `tone`; the wording is UI text).
  The three dead-final rules carry the owner's `burmese` hint at how Burmese writes the tone, shown in brackets on the
  Burmese page only: low `း မပါအသံ`, high `း အသံ`, falling `့ အသံ` (2026-12-15).
  Group 1 and group 2 dead finals share one rule, `Gp 1/2`, as the owner wrote it; the book has one per group. The book's
  example words (pages 75–77) are not included: the owner had them removed (2026-12-08).

## Final sound examples

`src/data/finalExamples.json` is the owner's table "အသတ်သံ နမူနာများ (သရ ပုံပြောင်း /ပုံပျက် များ)" (a Word file, 2026-12-15),
not the book:

- `vowels`: the owner's 19 vowels in order, short then long (`-ะ`, `-า`, …, `-อ`, `-ัว`, `เ-ีย`, `เ-ือ`, `เ-อ`), by vowel id.
  The headings use `vowels.json`'s Burmese `pronunciation` and `sound`, not the table's own headings (see the review log).
- `examples`: the live final, the `result` and the owner's romanization `sound` (`kan`, with `k` for ก, unlike the
  [Romanization](#romanization) scheme). The start (`กะ`) is the vowel on ก, built from the vowel id, not stored.
  `starred` keeps the owner's `*` and `unused` their `မရှိ` (both on กัว).
- `note` / `noteEn`: the owner's note under `-ะ`, as given, and in English.
- `marks`: the marks the owner names with an arrow, ั `ไม้หันอากาศ` (`မိုက်ဟန်အားကတ်`) and ็ `ไม้ไต่คู้` (`မိုက်တိုင်ခူး`), with
  a romanized `pronunciationEn`. An example's `mark` (กัน, เก็น, แก็น) draws the arrow to that mark.
- `form`: `change` (`ပုံပြောင်း`, Thai แปลงรูป) on -ะ (กัน), เ-ะ (เก็น), แ-ะ (แก็น) and เ-อ (เกิน); `loss` (`ပုံပျက်`, Thai
  ลดรูป) on โ-ะ (กน) and -ัว (กวน), and on the example เกอ + ย = เกย, where เ-อ drops its อ only before ย. -ือ (กืน) is in
  neither, as Thai grammar treats its อ as added when there is no final, not dropped when there is one.
- `src/data/finalExamples.test.ts` checks the vowel ids, that finals are live and unique, results unique, and the
  Unicode.

## Burmese pronunciation

The book's pronunciations are stored exactly as given. For a word the book has none for, write it in the book's style:

- The initial consonant as the book's letter names spell it: ก `က`, ข ค `ခ`, ง `င`, จ `ကျ`, ฉ ช `ချ`, ซ ศ ส `ဆ`, ด `ဒ`,
  ต `သ`, ถ ท `ထ`, น `န`, บ `ဘ`, ป `ပ`, ผ พ ภ `ဖ`, ฝ ฟ `ဖ` (Burmese has no /f/), ม `မ`, ย `ယ`, ร `ရ`, ล `လ`, ว `ဝ`,
  ห `ဟ`, อ `အ`.
- The vowel as the book's vowel chart spells it on `အ`, with the consonant in its place (`-า` `အား` → นา `နား`); ข ด ป
  take `ါ` (ขา `ခါ`). A short `-ะ` is the bare consonant (กะ `က`).
- A long syllable with a rising tone drops `း`, as the book writes หนู `နူ` and ศาลา `ဆာလား`: หู `ဟူ`, ขา `ခါ`.
- Syllables are written together, as the book does (ชฎา `ချဒါး`): ภูเขา `ဖူးခေါင်`.
- Where the book already spells the word (เสือ `ဆူးရ`), use its spelling.
- With a tone mark (chapter 5), follow the book's letter names: a low tone drops `း` (ไก่ `ကိုင်`, เต่า `သောင်`, ไข่ `ခိုင်`),
  a falling tone from ้ takes `့` (ผู้ `ဖူ့`, ผึ้ง `ဖွန့်`): ตู้ `သူ့`, เก้า `ကောင့်`. A high tone (๊) on a short vowel keeps its `့`
  (โต๊ะ `သို့`) and a rising tone (๋) drops `း` as above (ตั๋ว `သူဝါ`, like หัว `ဟူဝါ`).
  On a low class consonant (group 3), ่ gives a falling tone, which takes `့` as the book's โซ่ `ဆို့` does (พ่อ `ဖော့`),
  and ้ gives a high tone, which keeps `း` as the book's ม้า `မား` and ไม้ `မိုင်း` do (น้ำ `နမ်း`, รู้ `ရူး`).
- With a final consonant (chapter 7), use the endings of the book's letter names where it has one, on the nearest Burmese
  ending where it has none:
  - ง น ม: `-ာ`/short a `န်` (จาน `ကျန်း`, อ่าง `အန်`), i and e `င်` (ลิง `လင်း`, เณร `နင်း`), u and ue `ွန်` (ถุง `ထွန်`, ผึ้ง
    `ဖွန့်`), short o `ုံ` (ธง `ထုံး`). Burmese has no such ending for -อ, so it keeps the vowel's `ော` (นอน `နောန်း`), except
    before ง (ร้อง `ရောင်း`). ม is written `မ်` where that is readable (ดื่ม `ဒွမ်`).
  - ย ว: `-าย` `ိုင်` (ควาย `ခွိုင်း`), -ัว before a final `ုဝ` (ขวด `ခုဝပ်`, ช่วย `ချုဝိုင့်`), -ิว `ီဝ်`.
  - ก ด บ: `က်` (ยักษ์ `ယက်`) and `စ်` after i (หีบ `ဟစ်`), short e `ေ့` (เด็ก `ဒေ့`), else the nearest stopped ending (ตก `သုတ်`,
    จบ `ကျုပ်`, นุก `နွတ်`, เปิด `ပွတ်`, ชอบ `ချောပ်`). These endings take no `း` or `့`, so they do not show the tone.
  - The tone of a live syllable is written as for open ones: mid keeps `း` (กิน `ကင်း`), rising and low drop it (ขาย `ခိုင်`,
    อ่าน `အန်`), falling takes `့` (นั่ง `နန့်`), high keeps `း` (ยิ้ม `ယင်း`).

## Romanization

Romanized pronunciations (`pronunciationEn`) share one scheme:

- Consonants: `g` ก, `kh` ข ค, `ng` ง, `j` จ, `ch` ฉ ช, `s` ซ ศ ส, `d` ด, `dt` ต, `th` ถ ท, `n` น, `b` บ, `bp` ป,
  `ph` ผ พ ภ, `f` ฝ ฟ, `m` ม, `y` ย, `r` ร, `l` ล, `w` ว, `h` ห; อ before a vowel is silent.
- Long vowels are doubled where a single letter would be ambiguous: `aa ii uu oo ee`; otherwise `a i u o e ae ue er
ua uea ai ao am or`. Tones are not marked; the Text tab shows them as curves.
- Finals are written as they sound: `ng n m k t p`, ย as `i` (`khaai`, `chuai`) and ว as `w` (`hiw`).
- Syllables are joined with `-`; a letter name is `<consonant>or <word>` (`gor gai`).

## Images

- `public/images/words/<romanized-slug>.svg`, e.g. `kai.svg`. Vector, so they stay sharp on any screen.
- Style: Microsoft [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) **Flat** — `viewBox="0 0 32 32"`, flat
  fills, no outlines, Fluent's colour palette. Use a Fluent asset when one clearly shows the word; otherwise draw a custom
  SVG in the same style (see the custom list below).
- The picture must not contain the Thai letter or word — practice shows it as the question.
- No `<script>`, event handlers, `<foreignObject>` or external `href`s. `src/data/consonants.test.ts` enforces this.
- `alt` text is the Burmese `meaning`, set automatically.

To add a Fluent asset, copy it from a pinned commit (never `main`) and note the commit in this document:

```bash
curl -fsSL "https://raw.githubusercontent.com/microsoft/fluentui-emoji/<commit>/assets/Owl/Flat/owl_flat.svg" \
  -o public/images/words/nokhuk.svg
```

### Current picture sources

Fluent Emoji assets come from commit `1ffb34c752ecf5d402f04cfb4b392c77f57c54bc`.

| Source                                   | Words                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Fluent Emoji (exact match)               | ไก่, เด็ก, เต่า, ใบไม้, ปลา, ไข่, ขวด, ผึ้ง, เสือ, ควาย, คน, ระฆัง, งู, ช้าง, โซ่, เฌอ, หญิง, ผู้เฒ่า, ธง, หนู, ฟัน, ม้า, เรือ, ลิง, แหวน, จุฬา, นกฮูก |
| Fluent Emoji (closest available, review) | จาน (fork and knife with plate), ฤาษี (man mage), มณโฑ (princess), ทหาร (military helmet), ยักษ์ (ogre)                            |
| Custom SVG in Fluent style               | อ่าง, ชฎา, ปฏัก, ฉิ่ง, ถุง, ฐาน, ฝา, ศาลา, หีบ, เณร, พาน, สำเภา                                                                       |

Meanings pictures (`public/images/meanings/`), from the same Fluent commit:

| Source                                   | Words                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fluent Emoji (exact match)               | กา kettle (teapot), หู, ตา eye, ตา grandfather (old man), สี (artist palette), มือ, ภูเขา, แกะ, ขา, แพะ, อะไร (question mark), หัว, รอ (hourglass), หัวเราะ, ดี (thumbs up), ยา (pill), มือถือ, ใจ (heart), หา (magnifying glass), ดีใจ, ผี, ปู, ถู (sponge), รู, ปี (calendar), ขอ (folded hands), โมโห, ไว (person running), พอใจ, พอ (OK hand), เก้าอี้ (chair), แก่ (older person), บ้า (zany face), ได้ (check mark), ตั๋ว (ticket), ดื้อ (person pouting), เบื่อ (unamused face), เข้าใจ (light bulb), ไข้ (face with thermometer), สู้ (boxing glove), ห่อ (wrapped gift), เห่า (dog face), เฝ้า (guard), ขี่ (person biking), ขี้ (pile of poo), ค่า (dollar banknote), ค้า (ship), คู่ (thong sandals), เช่า (key), ซื้อ (shopping cart), น้ำ (droplet), น้ำใจ (people hugging), ที่นี่ (round pushpin), ไม่ (cross mark), ไม้ (wood), ย่า (old woman), ใช่ (person gesturing OK), รู้ (person raising hand), นอน (person in bed), สอน (woman teacher), ดื่ม (cup with straw), อ่าน (open book), เรียน (student), เขียน (writing hand), วิ่ง (woman running), ยืน (man standing), ยิ้ม (smiling face), รัก (smiling face with hearts), คิด (thinking face), เห็น (eyes), เต็ม (battery), ร้องไห้ (loudly crying face), ง่วง (yawning face), ทำงาน (technologist) |
| Fluent Emoji (closest available, review) | ไป (person walking), มา (door), เตะ (soccer ball), และ (plus), ทำ (hammer and wrench), ดู (television), ผุ (fallen leaf), นะ (winking face), ไอ (sneezing face), มี (palms up), ไถ (tractor), พา (guide dog), จะ (crystal ball), เอา (takeout box), หอ (castle), แต่ (arrow curving left), กี่ (abacus), ป้า (woman), เก้า (keycap 9: a digit, not Thai), เข่า (leg), ใส่ (jeans), เสื้อ (necktie: a shirt and tie), สี่ (keycap 4) and ห้า (keycap 5, moved into the 32 × 32 box): digits, not Thai, แห่ (drum), ให้ (bouquet), ฉี่ (toilet), น่า (lollipop), น้า (woman: curly hair), แน่ (bullseye), ใช้ (toolbox), ตื่น (alarm clock), ฟัง (headphone), นั่ง (person in lotus position), เล่น (playground slide), ว่าง (couch and lamp), เป็น (heavy equals sign), เก็บ (card file box), หาย (dotted line face), ตก (cloud with rain), เริ่ม (play button), จบ (chequered flags), สนุก (partying face), ช่วย (ring buoy), สั่ง (motor scooter, for a food order), ส่ง (envelope with arrow)                                                                                                                                                                                                                                        |
| Fluent parts combined or recoloured      | กา crow (black bird), กะทิ (coconut and glass of milk), เยอะแยะ (heap of apples), โต (child and adult), ใน (apple in a basket), ไถนา (ox on a rice field), อา (man and woman), เลอะเทอะ (muddy T-shirt), เก่า (T-shirt recoloured, with patches), ป่า (three trees), ใต้ (soccer ball under a table), ปู่ (old man and boy), เข้า (person walking into a door), พ่อแม่ (man and woman with a child), พี่ (older girl and younger boy), กิน (face savoring food and spaghetti), อิ่ม (relieved face and an empty plate), ผอม (person narrowed between two arrows), หิว (drooling face thinking of a hamburger), ยืม (book between two hands), ชอบ (thumbs up and heart), เกลียด (angry face and thumbs down), คิดถึง (pensive face thinking of a heart), เดิน (footprints, lightened to show in dark mode), ปิด (door and lock), ขาย (shopping bags and coin), สาย (man running and clock), ยิน (ear and sound waves)                                                                                                                                                                                                                                                                                                  |
| Custom SVG in Fluent style               | นา (rice field), แห (cast net), ยาไอ (cough syrup and spoon), มะลิ (jasmine), ผา (cliff), ตู้ (wardrobe), โต๊ะ (table), บ่อ (well), เสื่อ (rolled woven mat), ผ้า (stack of folded cloths), เปิด (open door)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Shared with the consonant words          | ฝา (`words/fa.svg`), เสือ (`words/suea.svg`), ไก่ (`words/kai.svg`), เต่า (`words/tao.svg`), ไข่ (`words/khai.svg`), ม้า (`words/ma.svg`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

## Audio

- `public/audio/words/<romanized-slug>.m4a` (AAC, mono, ~64 kbps).
- The recording says the full letter name in Thai, `<consonant>อ <word>`, e.g. "กอ ไก่" (kaw kai), so it matches the
  Burmese pronunciation `ကောကိုင်`. The screen shows only the word `ไก่`.
- Audio is Thai pronunciation only; it is never produced from the Burmese `pronunciation` text.

Vowels:

- `public/audio/vowels/<sound>.m4a`, e.g. `a.m4a` for `-ะ`; `ใ-` and `ไ-` share the sound `ai`, so they use their
  names, `ai-mai-muan.m4a` and `ai-mai-malai.m4a`. Standalone vowels have no audio.
- The recording says the vowel on `อ`: `-ะ` → "อะ". It plays from the button at the start of the vowel's table row.

Tones:

- `public/audio/tones/<tone id>.m4a`, e.g. `mid.m4a`: the tone's `example` syllable from the kha set, คา (mid), ข่า (low),
  ข้า (falling), ค้า (high), ขา (rising), played from the tone cards on the tones screen. Placeholder text-to-speech made
  the same way: `say -v Kanya "คา"`.

Tone marks:

- `public/audio/tone-marks/gaa-<tone id>.m4a`, e.g. `gaa-low.m4a`: the source's chapter 4 syllable กา with no mark (`mid`)
  or with a mark (ก่า `low`, ก้า `falling`, ก๊า `high`, ก๋า `rising`), played from the Tone marks tab. Placeholder
  text-to-speech: `say -v Kanya "ก่า"`.

Meanings:

- `public/audio/meanings/<romanized-slug>.m4a`, e.g. `hu.m4a`: just the word, "หู", with no letter name. Words spelt alike
  share a file (`ka.m4a` for both กา). Placeholder text-to-speech: `say -v Kanya "หู"`.

Converting a recording on macOS: `afconvert -f m4af -d aac -b 64000 recording.wav public/audio/words/kai.m4a`

## Review checklist

- [ ] Correct Thai character and consonant class
- [ ] Correct Thai word spelling
- [ ] Burmese pronunciation unchanged from the source, or written in the book's style and listed in the review log
- [ ] Burmese meaning correct
- [ ] Image shows the word, contains no text, and is square
- [ ] Audio is the Thai pronunciation of the same word
- [ ] `npm test` passes

## Sources and licensing

- **Text content** (Thai words, Burmese pronunciations, Burmese meanings, class names) was transcribed from the
  PDF text layer of _Thi Thi's Thai Training — Basic + Level 1_ (pages 3–5, 15, 27). Nothing was translated or inferred.
- **Meanings words** (Thai words and Burmese meanings) were transcribed from chapter 3 of the same PDF (PDF pages 61–64),
  reading the Burmese from the rendered pages because the text layer stores it in visual order with marks missing.
  English meanings are not from the book. **Chapter 5's** words are the book's "Gp1 + Vowels + Tone Mark" page (PDF
  page 68), read from the rendered page and checked against the text layer, and its "Gp 2+ Vowels + Tone Mark" and
  "Gp 3+ Vowels + Tone Mark" pages (PDF pages 70 and 72), read from the rendered pages (their text layer is empty). The
  section titles are those headings with spacing normalised (`Gp 2+ Vowels` → `Gp 2 + Vowels`). **Chapter 7's** words are
  the book's "Verbs" pages (PDF pages 78 and 79), read from the rendered pages and checked against the text layer.
- **Vowel Burmese pronunciations** were transcribed from the same PDF's text layer, chapter 2 "32 Thai Vowels"
  (PDF pages 53–55), and checked against the rendered pages. **Vowel tone rules** are the book's English rules from
  chapter 5 (PDF pages 67, 69, 71), with spacing normalised (`Gp1 + Long Vowels -Mid Tone` → `Gp 1 + Long Vowel - Mid Tone`).
  The **group tone rules** on the Tone marks tab (`toneRules` in `consonantClasses.json`) are the same pages' three lines per
  group with the book's words, Burmese included (`Tone Mark အသံ`, group 3 `Tone Mark အသံတစ်ခုကျော်`); only the spacing is
  normalised (`Gp1` → `Gp 1`, `-Mid Tone` → `- Mid Tone`, `Long /Short` → `Long/Short`).
  English vowel `sound`s and group names are not from the book.
- **Final sounds** (chapter 6, PDF pages 74–77) were read from the rendered pages and checked against the text layer:
  the eight finals, the แม่ groups, the non-finals and the tone rules. The Burmese final names (`ငေါအသတ်`), the "Mostly
  used" tags and the `กิ + น / ร → kin` example are the owner's (2026-12-08); the `sound` romanizations are not from the book.
- **Final sound examples** are the owner's own table (Word file, 2026-12-15), transcribed with four typos fixed (see the
  content review log); the romanizations and the note are the owner's, its English translation is not.
- **Images** are vector SVGs: Microsoft Fluent Emoji (MIT licence, copyright Microsoft Corporation — see
  `public/images/words/LICENSE-fluentui-emoji.txt`) plus custom drawings made for this project in the same style.
  Nothing is taken from the PDF's picture chart, whose licence was unclear.
- **Audio** files are _placeholders_ generated with the macOS Thai voice "Kanya" (`say -v Kanya "กอ ไก่"`), because the
  source has no audio. They are Thai text-to-speech of the Thai word, not derived from Burmese. Vowel audio is made the
  same way from the vowel on `อ`: `say -v Kanya "อะ"`.
  Replace them with recordings by a native speaker.
- **Vowel practice audio:** sound questions play the recorded vowel files (`public/audio/vowels/`). Tone questions'
  syllables are spoken live by the browser's speech synthesis (`src/services/voice.ts`, `th-TH`), not recorded, because
  there are about 1,232 consonant + vowel syllables. The trade-off: devices without a Thai voice
  (often Windows) stay silent, and the voice and its quality differ by device and browser, unlike the committed
  `.m4a` files, which sound the same everywhere. Record files instead if a syllable set must sound exact; the vowel
  table already plays recorded files (`public/audio/vowels/`).

## Content review log

Items for the project owner to confirm.

### Open

| Item                                          | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ฝ-ฝา`, `ฟ-ฟัน` pronunciation                  | The source writes these in Latin script (`Faw Far`, `Faw Fan`); Burmese script has no /f/. Stored as-is and listed in `PENDING_BURMESE_PRONUNCIATION`. Provide Burmese if desired.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ษ-ฤาษี` meaning                               | Source text reads `ရသေ့င်္` (trailing kinzi with no following consonant, which renders as a broken glyph). Stored as `ရသေ့`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `ฮ-นกฮูก` pronunciation                        | Source splits it over two lines (`ဟော` / `နို(က်)ဟု(က်)`); stored joined as `ဟောနို(က်)ဟု(က်)`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `ญ-หญิง` pronunciation                         | Source gives two variants `ယောယင်/ယောဖူးယင်`; stored as written.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Vowel English sounds                          | Drafted by Claude at the owner's request (2026-10-01); not in the source. To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ใ-`, `ไ-` pronunciation                      | The source gives both as `အိုင်း` and tells them apart only by name (`ai mai muam` / `ai mai malai`). Stored as given.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ฤๅ`, `ฦๅ` spelling                           | The source writes `ฤา` and `ฦา` (with sara aa); stored with lakkhangyao `ๅ`, the standard form. Confirm.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Extra vowel tone rules                        | The source states tone rules for short and long vowels only, so `-ำ ใ- ไ- เ-า` have none. Provide them if wanted.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Approximate pictures                          | จาน, ฤาษี, มณโฑ, ทหาร and ยักษ์ use the closest Fluent emoji (see [Current picture sources](#current-picture-sources)). Confirm or replace.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Burmese UI text                               | All of `src/i18n/mm.yml` (navigation, prompts, buttons, Card options, the names of tones, vowel groups and live/dead syllables, and the tones explanations) was written by Claude at the owner's request (2026-10-20); not in the source. The class names are the owner's existing `burmeseName` values, moved there unchanged. To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| English meanings and letter names             | `meaningEn` and `pronunciationEn` for all 44 words were written by Claude at the owner's request (2026-10-20). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Meanings pronunciation                        | The source has no pronunciation for the 60 chapter 3 words. The Burmese `pronunciation` values were written by Claude at the owner's request (2026-10-26) in the book's style (see [Burmese pronunciation](#burmese-pronunciation)), except เสือ, which uses the book's `ဆူးရ`; ฝา is `ဖာ` since Burmese has no /f/. The romanized `pronunciationEn` values were written the same day. To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Chapter 5 meanings pronunciation              | The source has no pronunciation for the 20 chapter 5 words (PDF page 68). The Burmese `pronunciation` values were written by Claude (2026-11-09) in the book's style for tone-marked syllables (see [Burmese pronunciation](#burmese-pronunciation)), using the book's letter-name spellings for ไก่ `ကိုင်` and เต่า `သောင်`; เบื่อ `ဘူရ` follows เสือ `ဆူးရ`. The romanized `pronunciationEn` values were written the same day. To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Chapter 5 English and pictures                | The 20 `meaningEn` values and the pictures were chosen by Claude (2026-11-09). เก่า is `old` (things) and แก่ `elderly` (people); ปู่ is `paternal grandfather`, as ตา is already `grandfather`; ตู้ `wardrobe` follows the book's picture. แต่, กี่, ป้า and เก้า have approximate pictures (see [Current picture sources](#current-picture-sources)). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `แก่`, `บ่อ` meanings                           | The source separates the alternatives with `၊` (`အား၊အိုသည်`, `တွင်း၊ကန်`), unlike chapter 3's `/`; stored as given. Confirm `အား` in แก่'s meaning.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Chapter 5 groups 2 and 3 pronunciation        | The source has no pronunciation for the 40 words of PDF pages 70 and 72. The Burmese `pronunciation` values were written by Claude (2026-12-01) in the book's style (see [Burmese pronunciation](#burmese-pronunciation)), using the book's spellings for ไข่ `ခိုင်`, ม้า `မား` and ไม้ `မိုင်း`; a falling tone on a low class consonant takes `့` like โซ่ `ဆို့`, a high tone keeps `း` like ม้า `မား`. The romanized `pronunciationEn` values were written the same day. To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Chapter 5 groups 2 and 3 English and pictures | The 40 `meaningEn` values and the pictures were chosen by Claude (2026-12-01). ขี้ and ฉี่ are `poop` and `pee`; น้า is `younger aunt`, as ป้า is already `aunt`; ย่า is `paternal grandmother`, like ปู่; ใส่ is `put on` and น่า `worth`. Several pictures are approximate (see [Current picture sources](#current-picture-sources)). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Chapter 5 section titles                      | The group dropdowns' titles are the book's page headings (`Gp1 + Vowels + Tone Mark`, `Gp 2+ Vowels + Tone Mark`, `Gp 3+ Vowels + Tone Mark`) with the spacing made the same (`Gp 2 + Vowels + Tone Mark`). They are shown in English on the Burmese page too, as in the book.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Chapter 7 spelling                            | Two Thai words are misspelt in the source and stored in their standard spelling: `ผอน` as `ผอม` (thin) and `ร้องให้` as `ร้องไห้` (cry). Burmese meanings are as printed, with `စဥ်း` stored with the letter ဉ (`စဉ်းစားသည်`) and `၀သည်` with the letter ဝ (`ဝသည်`). `ချေးဌားသည်` (borrow) is kept as printed; the usual spelling is `ချေးငှားသည်`. `ยิน` (hear) is kept as printed; in speech it is normally `ได้ยิน`. Confirm.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Chapter 7 meanings pronunciation              | The source has no pronunciation for the 45 words of PDF pages 78 and 79. The Burmese `pronunciation` values were written by Claude (2026-12-24) in the book's style (see [Burmese pronunciation](#burmese-pronunciation)). Burmese has no exact ending for some of them; check first นอน `နောန်း`, สอน `ဆောန်`, ผอม `ဖောမ်`, ร้อง `ရောင်း`, หิว `ဟီဝ်`, เดิน `ဒွန်း`, เริ่ม `ရွမ့်`, เก็บ `ကေ့`, ช่วย `ချုဝိုင့်`, ง่วง `ငုဝန့်`, เกลียด `ကလီရတ်` and ชอบ `ချောပ်`. ยิ้ม and ยิน are both `ယင်း`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Chapter 7 English and pictures                | The 45 `meaningEn` values and the pictures were chosen by Claude (2026-12-24). อิ่ม is `full from eating` and เต็ม `full`; ว่าง is `free` (not busy); เก็บ is `put away`; ตก is `fall`, with the source's picture of rain; สั่ง is `order`, with the source's delivery scooter. Confirm or replace.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Meanings English and pictures                 | The 60 `meaningEn` values and the picture choices were made by Claude (2026-10-25); the source gives Burmese meanings only. Abstract words have approximate pictures (see [Current picture sources](#current-picture-sources)). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `นะ` English meaning                          | The source gives `နော်`, a sentence particle; stored in English as `softening particle`. Confirm or reword.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Tone mark pronunciation                       | The source names the four marks in Thai only (chapter 4). Their Burmese `pronunciation` was written by Claude (2026-11-05) in the book's style, with ไม้ as in ใบไม้ `ဘိုင်မိုင်း` (the owner confirmed `မိုင်း` over `မိုက်`, 2026-11-05): ไม้เอก `မိုင်းအေ့`, ไม้โท `မိုင်းထိုး`, ไม้ตรี `မိုင်းသရီး`, ไม้จัตวา `မိုင်းကျတ်သဝါး`; and the romanized `pronunciationEn` (`mai-ek`, `mai-tho`, `mai-dtrii`, `mai-jat-dta-waa`). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Tone marks UI text                            | The Tone marks tab's English and Burmese explanations (`tonesPage.*` in `src/i18n`) were written by Claude (2026-11-05). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Final sounds rules and UI text                | The rules are shown from data with UI text: English `Gp 1/3 + short/long vowel + live final = Mid Tone`, Burmese in the book's words with the Burmese tone name (`= အလယ်အသံ`, the book writes `Mid Tone`). The tab's explanations, the "Mostly used" tag and its Burmese `အသုံးများ` were written by Claude (2026-12-08). To be reviewed by the owner.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Final sound examples                          | From the owner's table (2026-12-15). Fixed as typos, since the romanization shows the intended word: `โกะ + ม = กน kom` → `กม`, `โกะ + ง = กน kong` → `กง`, `โก + ม = โกน koom` → `โกม`, `โก + ง = โกน koong` → `โกง`. Vowel headings use the Vowels page's names instead of the table's (`-อ` `aaw` not `aw`, `แ-` `aae` not `aee`, `เ-` `ee` not `ee/ay`, `เ-ือ` `euua` not `eua`, `เ-อ` `အူ (ooe)` not `အူး(oe)`, `โ-` `အိုး (oo)` not `အို့(o/oo)`, `-ัว` `အူးဝါး` not `အူး၀`). The owner's blue, underlined, starred row เกอ + ย = เกย is shown with a `ပုံပျက်` tag instead of the `*` (2026-12-15). To confirm: whether the `-ะ` note's `อา` is meant (กา + ย is written กาย). The English note and UI text were written by Claude. The mark names `မိုက်ဟန်အားကတ်` and `မိုက်တိုင်ခူး` and the `ပုံပြောင်း` tags on เ-ะ and แ-ะ are the owner's (2026-12-15); the other ပုံပြောင်း and ပုံပျက် tags were added by Claude from Thai school grammar (แปลงรูป, ลดรูป; trueplookpanya "รูปสระ", Your Nerdy Thai Tutor lesson 12) at the owner's request; they write ไม้ as `မိုက်`, where the tone mark names use `မိုင်း`. The romanized `mai-han-aa-gaat` and `mai-dtai-khuu` were written by Claude. |
| Audio                                         | Placeholder text-to-speech; see [Sources and licensing](#sources-and-licensing).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### Mechanical Unicode fixes applied (no change in rendering)

| Word                                                         | Source text layer                                          | Stored                                           |
| ------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------ |
| `ฃ-ขวด` pronunciation                                        | `ခေါခု၀ပ်` (digit zero `၀` U+1040)                           | `ခေါခုဝပ်` (letter wa `ဝ` U+101D)                  |
| `ว-แหวน` pronunciation                                       | ZWNJ + `ေ` typed before `၀` (visual order)                 | `ဝေါဝယ်(န်)` (logical order)                       |
| `ผ-ผึ้ง` pronunciation                                         | asat before dot-below                                      | `ဖောဖွန့်` (canonical order: dot-below, then asat)  |
| `ร-เรือ` pronunciation, `บ-ใบไม้`, `ฐ-ฐาน`, `ภ-สำเภา` meanings | spaces inserted by PDF text extraction                     | spaces removed                                   |
| Vowel `-ัวะ` pronunciation                                    | `အူ၀` (digit zero `၀` U+1040)                               | `အူဝ` (letter wa `ဝ` U+101D)                      |
| Class name `အမြင့်သံဗျည်းအုပ်စု`                                    | stray `ံ` after `့`                                          | removed                                          |
| Meanings `ดีใจ` meaning                                       | `၀မ်းသာသည်` (digit zero `၀` U+1040)                          | `ဝမ်းသာသည်` (letter wa `ဝ` U+101D)                 |
| Meanings `โมโห` meaning                                      | `စိ်တ်ဆိုးသည်` (stray asat after `ိ`)                             | `စိတ်ဆိုးသည်`                                         |
| Meanings `โต๊ะ` meaning                                       | `စားပဲွ` (`ဲ` before `ွ`)                                      | `စားပွဲ` (medial `ွ`, then `ဲ`)                      |
| Meanings `เสื้อ` meaning                                       | `အကျႌ` (kinzi and `ီ` drawn together over `ကျ`)             | `အင်္ကျီ` (logical order: `င်္` before `ကျ`, then `ီ`) |
| Meanings `ใส่`, `สู้` meanings                                  | split over two lines (`ဝတ်/` / `ထည့်သည်`, `ယှဉ်ပြိုင်၊` / `တိုက်ခိုက်သည်`) | joined without a space                           |
| Meanings `ทำ`, `เยอะแยะ`                                     | `ทํา` (U+0E4D U+0E32), `เยอะเเยะ` (two `เ`)                 | `ทำ` (U+0E33), `เยอะแยะ` (`แ`)                   |
