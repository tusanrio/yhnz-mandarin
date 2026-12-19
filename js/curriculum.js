// Stages (metro lines) and units (stations). Stage 0 = Zhuyin, then TOCFL Novice 1 and 2.
import { WORDS } from './data/words.js';
import { ZHUYIN, TONES, ZHUYIN_GROUPS } from './data/zhuyin.js';

export const THEMES = {
  salam: 'Salam & perkenalan', angka: 'Angka', keluarga: 'Keluarga & orang', rumah: 'Rumah & benda',
  sekolah: 'Sekolah', makan: 'Makanan & minuman', belanja: 'Belanja & uang', waktu: 'Waktu & hari',
  jalan: 'Jalan & arah', kegiatan: 'Kegiatan & hobi', sifat: 'Sifat & perasaan', kata: 'Kata penting',
  tubuh: 'Tubuh & kesehatan', cuaca: 'Cuaca & alam',
};

// One real-life quest per theme; another family member confirms it.
export const QUESTS = {
  zhuyin: 'Temukan 5 simbol Zhuyin di buku anak, papan nama, atau bungkus jajanan.',
  nada: 'Ucapkan 媽 麻 馬 罵 dengan 4 nada ke anggota keluarga, minta mereka menebak.',
  eja: 'Bacakan Zhuyin namamu atau nama satu teman sekelas.',
  salam: 'Sapa tetangga, satpam, atau guru dengan 你好 / 早安 dan 謝謝.',
  angka: 'Bayar di toko dan pahami harga yang diucapkan kasir.',
  keluarga: 'Perkenalkan keluargamu dalam Mandarin: 這是我爸爸…',
  rumah: 'Sebutkan 5 benda di rumah dalam Mandarin sambil menunjuknya.',
  sekolah: 'Anak: ucapkan 老師早 ke guru. Orang tua: baca satu baris 聯絡簿.',
  makan: 'Pesan makanan atau minuman di toko lokal dalam Mandarin.',
  belanja: 'Tanya harga dengan 這個多少錢？ di toko atau pasar.',
  waktu: 'Katakan jam berapa sekarang dan hari apa hari ini.',
  jalan: 'Tanya arah atau sebutkan kiri/kanan saat naik bus atau MRT.',
  kegiatan: 'Ceritakan 3 kegiatanmu hari ini dalam Mandarin.',
  sifat: 'Jelaskan 3 hal di sekitarmu: besar, kecil, mahal, cantik…',
  kata: 'Buat 3 kalimat pendek dengan 不, 也, dan 嗎.',
  tubuh: 'Main tebak bagian tubuh: satu menunjuk, yang lain menyebut dalam Mandarin.',
  cuaca: 'Katakan cuaca hari ini dalam Mandarin saat sarapan.',
};

const MAX = 21;
function chunk(list) {
  const parts = Math.ceil(list.length / MAX), size = Math.ceil(list.length / parts), out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

// [themes in unit, quest theme]
const L1_PLAN = [['salam'], ['angka'], ['keluarga', 'rumah'], ['sekolah'], ['makan', 'belanja'], ['kata'], ['waktu'], ['jalan', 'kegiatan'], ['sifat']];
const L2_PLAN = [['keluarga', 'salam', 'angka'], ['sekolah'], ['makan'], ['waktu'], ['jalan'], ['tubuh'], ['cuaca'], ['belanja'], ['rumah'], ['kegiatan'], ['sifat'], ['kata']];

function wordUnits(level, plan, prefix) {
  const units = [];
  for (const themes of plan) {
    const ws = WORDS.filter(w => w.level === level && themes.includes(w.unit));
    const parts = chunk(ws);
    parts.forEach((p, i) => units.push({
      id: `${prefix}-${themes[0]}${parts.length > 1 ? '-' + (i + 1) : ''}`,
      title: themes.map(t => THEMES[t]).join(' · ').replace(/ · .*/, '') + (parts.length > 1 ? ` ${i + 1}` : ''),
      fullTitle: themes.map(t => THEMES[t]).join(', '),
      quest: QUESTS[themes[0]], kind: 'words', items: p.map(w => 'w:' + w.id),
    }));
  }
  return units;
}

const SPELL_WORDS = ['媽媽', '爸爸', '我', '你', '好', '謝謝', '老師', '再見', '水', '吃', '喝', '魚'];

export const STAGES = [
  {
    id: 'zhuyin', name: 'Jalur Zhuyin', short: 'Zhuyin', color: '#e3002c', tocfl: 'Dasar',
    units: [
      ...ZHUYIN_GROUPS.map(g => ({ id: 'zy-' + g.n, title: g.title, fullTitle: 'Simbol ' + g.title, quest: QUESTS.zhuyin, kind: 'zhuyin',
        items: ZHUYIN.filter(z => z.group === g.n).map(z => 'zy:' + z.s) })),
      { id: 'zy-nada', title: 'Nada', fullTitle: '4 nada + nada ringan', quest: QUESTS.nada, kind: 'tones', items: TONES.map((t, i) => 't:' + i) },
      { id: 'zy-eja', title: 'Mengeja', fullTitle: 'Membaca kata pertama dengan Zhuyin', quest: QUESTS.eja, kind: 'words',
        items: SPELL_WORDS.map(h => WORDS.find(w => w.hz === h)).filter(Boolean).map(w => 'w:' + w.id) },
    ],
  },
  { id: 'n1', name: 'Jalur Pemula 1', short: 'Pemula 1', color: '#0070bd', tocfl: 'TOCFL Novice 1', units: wordUnits(1, L1_PLAN, 'n1') },
  { id: 'n2', name: 'Jalur Pemula 2', short: 'Pemula 2', color: '#008659', tocfl: 'TOCFL Novice 2', units: wordUnits(2, L2_PLAN, 'n2') },
];

// Later stages: structure ready, content comes in later versions.
export const FUTURE = [
  { name: 'Jalur Level 1', tocfl: 'TOCFL Level 1 (A1)', words: 347, color: '#f8b61c' },
  { name: 'Jalur Level 2', tocfl: 'TOCFL Level 2 (A2)', words: 485, color: '#c48c31' },
  { name: 'Jalur Level 3', tocfl: 'TOCFL Level 3 (B1)', words: 1173, color: '#8246af' },
  { name: 'Jalur Level 4', tocfl: 'TOCFL Level 4 (B2)', words: 2342, color: '#6c757d' },
  { name: 'Jalur Level 5', tocfl: 'TOCFL Level 5 (C)', words: 2776, color: '#343a40' },
];

export const ALL_UNITS = STAGES.flatMap(s => s.units.map(u => ({ ...u, stage: s.id, color: s.color })));

const WORD_BY_ID = Object.fromEntries(WORDS.map(w => [w.id, w]));
const ZY_BY_S = Object.fromEntries(ZHUYIN.map(z => [z.s, z]));

// Resolve a card id to its content.
export function item(cardId) {
  const [type, key] = [cardId.slice(0, cardId.indexOf(':')), cardId.slice(cardId.indexOf(':') + 1)];
  if (type === 'w') return { type: 'word', ...WORD_BY_ID[key] };
  if (type === 'zy') return { type: 'zhuyin', ...ZY_BY_S[key] };
  if (type === 't') return { type: 'tone', i: +key, ...TONES[+key] };
  return null;
}

export { WORDS, ZHUYIN, TONES };
