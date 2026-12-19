# YHNZ 華語

Family web app for learning Taiwan Mandarin (Traditional characters, Zhuyin, Taiwan audio), from zero to advanced.
Explanations are in Bahasa Indonesia. Four profiles: two adults and two kids (8 and 6). Real names are set in the app and stored in the family sync, not in this repo.

## What v1 has

- **Stage 0, Zhuyin:** 37 symbols in 10 units, tones, and a first reading unit.
- **Stage 1 and 2, TOCFL Novice:** all 394 words of the official TOCFL 2023 Novice lists, with Zhuyin and Indonesian meanings.
- **Daily session:** spaced review first, then new items, a listening quiz, speaking (record and compare, plus a speech check where the browser supports it), and writing (stroke-by-stroke for characters, tracing for Zhuyin).
- **Per person:** adults get recall cards and Pinyin, the 8 year old sees characters with Zhuyin like school books, the 6 year old works with pictures, audio and Zhuyin only.
- **Family game:** Taipei-style metro map with everyone's position, family streak (counts when all four finish; one free missed day per week), weekly team goal, effort points with a kids' bonus, station stamps, and real-life quests confirmed by another family member.
- Later stages (TOCFL Level 1 to 5) are on the map, content comes in later versions.

## Run it locally

Any static server works, for example `python3 -m http.server` in this folder, then open http://localhost:8000.
Without sync settings, progress is saved only on that device.

## Turn on family sync (Supabase, free)

1. Create a project at supabase.com (region: Singapore or Tokyo).
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. Project Settings > API: copy the Project URL and the **anon public** key (never the service_role key).
4. Put them in `js/config.js`, with a long random `familyCode` (at least 16 characters).

## Content pipeline

- `data/tocfl-202307.csv`: TOCFL 2023 vocabulary, from the cleaned copy at github.com/ivankra/tocfl (source: tocfl.edu.tw).
- `data/novice-id.tsv`: Indonesian meanings, unit and emoji per word. Edit this file to fix a meaning.
- `python3 tools/build_words.py` regenerates `js/data/words.js` (needs `pip install pypinyin`).
- `js/data/zhuyin.js`: Zhuyin symbols, example words and pronunciation hints.

## Known limits

- Audio uses each device's own text-to-speech. For a Taiwan accent, install the Mandarin (Taiwan) voice on the phone or iPad (see the Atur screen).
- Stroke data comes from Make Me a Hanzi via Hanzi Writer. A few characters may differ from Taiwan's MOE stroke order; check at https://stroke-order.learningweb.moe.edu.tw when in doubt.
- The speech check tells you whether the phone understood the word. It does not grade tones.
