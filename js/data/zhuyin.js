// The 37 Zhuyin (Bopomofo) symbols in school order, with Pinyin and an example word.
// hint = how to say it, explained for Indonesian speakers.
export const ZHUYIN = [
  // Initials (21)
  { s: 'ㄅ', py: 'b', hint: 'seperti "b" tapi tanpa getar, mirip "p" lembut', ex: '爸爸', exZy: 'ㄅㄚˋ ˙ㄅㄚ', exId: 'ayah', emoji: '👨', group: 1 },
  { s: 'ㄆ', py: 'p', hint: '"p" dengan hembusan udara kuat', ex: '葡萄', exZy: 'ㄆㄨˊ ㄊㄠˊ', exId: 'anggur', emoji: '🍇', group: 1 },
  { s: 'ㄇ', py: 'm', hint: 'seperti "m"', ex: '媽媽', exZy: 'ㄇㄚ ˙ㄇㄚ', exId: 'ibu', emoji: '👩', group: 1 },
  { s: 'ㄈ', py: 'f', hint: 'seperti "f"', ex: '飛機', exZy: 'ㄈㄟ ㄐㄧ', exId: 'pesawat', emoji: '✈️', group: 1 },
  { s: 'ㄉ', py: 'd', hint: 'seperti "d" tanpa getar, mirip "t" lembut', ex: '大象', exZy: 'ㄉㄚˋ ㄒㄧㄤˋ', exId: 'gajah', emoji: '🐘', group: 2 },
  { s: 'ㄊ', py: 't', hint: '"t" dengan hembusan udara kuat', ex: '兔子', exZy: 'ㄊㄨˋ ˙ㄗ', exId: 'kelinci', emoji: '🐰', group: 2 },
  { s: 'ㄋ', py: 'n', hint: 'seperti "n"', ex: '牛奶', exZy: 'ㄋㄧㄡˊ ㄋㄞˇ', exId: 'susu', emoji: '🥛', group: 2 },
  { s: 'ㄌ', py: 'l', hint: 'seperti "l"', ex: '老虎', exZy: 'ㄌㄠˇ ㄏㄨˇ', exId: 'harimau', emoji: '🐯', group: 2 },
  { s: 'ㄍ', py: 'g', hint: 'seperti "g" tanpa getar, mirip "k" lembut', ex: '哥哥', exZy: 'ㄍㄜ ˙ㄍㄜ', exId: 'kakak laki-laki', emoji: '👦', group: 3 },
  { s: 'ㄎ', py: 'k', hint: '"k" dengan hembusan udara kuat', ex: '咖啡', exZy: 'ㄎㄚ ㄈㄟ', exId: 'kopi', emoji: '☕', group: 3 },
  { s: 'ㄏ', py: 'h', hint: '"h" kasar dari tenggorokan, seperti "kh"', ex: '花', exZy: 'ㄏㄨㄚ', exId: 'bunga', emoji: '🌸', group: 3 },
  { s: 'ㄐ', py: 'j', hint: 'mirip "c" dalam "cium", lidah datar', ex: '雞', exZy: 'ㄐㄧ', exId: 'ayam', emoji: '🐔', group: 4 },
  { s: 'ㄑ', py: 'q', hint: 'mirip "c" dengan hembusan kuat (bukan "k"!)', ex: '汽車', exZy: 'ㄑㄧˋ ㄔㄜ', exId: 'mobil', emoji: '🚗', group: 4 },
  { s: 'ㄒ', py: 'x', hint: 'mirip "sy" dalam "syukur" (bukan "ks"!)', ex: '西瓜', exZy: 'ㄒㄧ ㄍㄨㄚ', exId: 'semangka', emoji: '🍉', group: 4 },
  { s: 'ㄓ', py: 'zh', hint: '"j" dengan lidah digulung ke atas', ex: '蜘蛛', exZy: 'ㄓ ㄓㄨ', exId: 'laba-laba', emoji: '🕷️', group: 5 },
  { s: 'ㄔ', py: 'ch', hint: '"c" dengan lidah digulung dan hembusan kuat', ex: '吃', exZy: 'ㄔ', exId: 'makan', emoji: '🍽️', group: 5 },
  { s: 'ㄕ', py: 'sh', hint: '"sy" dengan lidah digulung ke atas', ex: '書', exZy: 'ㄕㄨ', exId: 'buku', emoji: '📖', group: 5 },
  { s: 'ㄖ', py: 'r', hint: 'mirip "r" Inggris, lidah digulung, tidak bergetar', ex: '日', exZy: 'ㄖˋ', exId: 'matahari', emoji: '☀️', group: 5 },
  { s: 'ㄗ', py: 'z', hint: 'mirip "dz" pendek', ex: '字', exZy: 'ㄗˋ', exId: 'huruf', emoji: '🔤', group: 6 },
  { s: 'ㄘ', py: 'c', hint: 'mirip "ts" dengan hembusan (bukan "c" Indonesia!)', ex: '草', exZy: 'ㄘㄠˇ', exId: 'rumput', emoji: '🌱', group: 6 },
  { s: 'ㄙ', py: 's', hint: 'seperti "s"', ex: '傘', exZy: 'ㄙㄢˇ', exId: 'payung', emoji: '☂️', group: 6 },
  // Medials (3)
  { s: 'ㄧ', py: 'i / y', hint: 'seperti "i"', ex: '衣服', exZy: 'ㄧ ˙ㄈㄨ', exId: 'baju', emoji: '👕', group: 7 },
  { s: 'ㄨ', py: 'u / w', hint: 'seperti "u"', ex: '烏龜', exZy: 'ㄨ ㄍㄨㄟ', exId: 'kura-kura', emoji: '🐢', group: 7 },
  { s: 'ㄩ', py: 'ü / yu', hint: 'bibir bulat seperti "u", lidah bilang "i"', ex: '魚', exZy: 'ㄩˊ', exId: 'ikan', emoji: '🐟', group: 7 },
  // Simple finals (4)
  { s: 'ㄚ', py: 'a', hint: 'seperti "a"', ex: '青蛙', exZy: 'ㄑㄧㄥ ㄨㄚ', exId: 'katak', emoji: '🐸', group: 8 },
  { s: 'ㄛ', py: 'o', hint: 'seperti "o" bulat', ex: '公雞喔喔', exZy: 'ㄛ ㄛ', exId: 'kukuruyuk', emoji: '🐓', group: 8 },
  { s: 'ㄜ', py: 'e', hint: 'seperti "e" dalam "emas"', ex: '鵝', exZy: 'ㄜˊ', exId: 'angsa', emoji: '🦢', group: 8 },
  { s: 'ㄝ', py: 'ê', hint: 'seperti "e" dalam "enak"', ex: '椰子', exZy: 'ㄧㄝˊ ˙ㄗ', exId: 'kelapa', emoji: '🥥', group: 8 },
  // Compound finals (4)
  { s: 'ㄞ', py: 'ai', hint: 'seperti "ai" dalam "pantai"', ex: '愛', exZy: 'ㄞˋ', exId: 'cinta', emoji: '❤️', group: 9 },
  { s: 'ㄟ', py: 'ei', hint: 'seperti "ei" dalam "survei"', ex: '杯子', exZy: 'ㄅㄟ ˙ㄗ', exId: 'gelas', emoji: '🥤', group: 9 },
  { s: 'ㄠ', py: 'ao', hint: 'seperti "au" dalam "pulau"', ex: '貓', exZy: 'ㄇㄠ', exId: 'kucing', emoji: '🐱', group: 9 },
  { s: 'ㄡ', py: 'ou', hint: 'seperti "ou" dalam "o-u" cepat', ex: '狗', exZy: 'ㄍㄡˇ', exId: 'anjing', emoji: '🐶', group: 9 },
  // Nasal finals (4) and er
  { s: 'ㄢ', py: 'an', hint: 'seperti "an"', ex: '飯', exZy: 'ㄈㄢˋ', exId: 'nasi', emoji: '🍚', group: 10 },
  { s: 'ㄣ', py: 'en', hint: 'seperti "en" dalam "lemah"', ex: '門', exZy: 'ㄇㄣˊ', exId: 'pintu', emoji: '🚪', group: 10 },
  { s: 'ㄤ', py: 'ang', hint: 'seperti "ang"', ex: '糖', exZy: 'ㄊㄤˊ', exId: 'permen', emoji: '🍬', group: 10 },
  { s: 'ㄥ', py: 'eng', hint: 'seperti "eng" dalam "lengan"', ex: '燈', exZy: 'ㄉㄥ', exId: 'lampu', emoji: '💡', group: 10 },
  { s: 'ㄦ', py: 'er', hint: '"er" dengan lidah digulung', ex: '耳朵', exZy: 'ㄦˇ ˙ㄉㄨㄛ', exId: 'telinga', emoji: '👂', group: 10 },
];

export const TONES = [
  { mark: '', name: 'Nada 1', hint: 'tinggi dan datar, seperti menyanyi "laaa"', ex: 'ㄇㄚ', hz: '媽', id: 'ibu' },
  { mark: 'ˊ', name: 'Nada 2', hint: 'naik, seperti bertanya "hah?"', ex: 'ㄇㄚˊ', hz: '麻', id: 'rami' },
  { mark: 'ˇ', name: 'Nada 3', hint: 'rendah, turun lalu sedikit naik', ex: 'ㄇㄚˇ', hz: '馬', id: 'kuda' },
  { mark: 'ˋ', name: 'Nada 4', hint: 'turun tajam, seperti marah "tidak!"', ex: 'ㄇㄚˋ', hz: '罵', id: 'memarahi' },
  { mark: '˙', name: 'Nada ringan', hint: 'pendek dan ringan, ditulis di depan', ex: '˙ㄇㄚ', hz: '嗎', id: '(partikel tanya)' },
];

export const ZHUYIN_GROUPS = [
  { n: 1, title: 'ㄅ ㄆ ㄇ ㄈ', week: 1 }, { n: 2, title: 'ㄉ ㄊ ㄋ ㄌ', week: 1 },
  { n: 3, title: 'ㄍ ㄎ ㄏ', week: 1 }, { n: 4, title: 'ㄐ ㄑ ㄒ', week: 1 },
  { n: 5, title: 'ㄓ ㄔ ㄕ ㄖ', week: 1 }, { n: 6, title: 'ㄗ ㄘ ㄙ', week: 1 },
  { n: 7, title: 'ㄧ ㄨ ㄩ', week: 2 }, { n: 8, title: 'ㄚ ㄛ ㄜ ㄝ', week: 2 },
  { n: 9, title: 'ㄞ ㄟ ㄠ ㄡ', week: 2 }, { n: 10, title: 'ㄢ ㄣ ㄤ ㄥ ㄦ', week: 2 },
];
