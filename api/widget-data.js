import { createHash, timingSafeEqual } from 'node:crypto';
import { db } from '../lib/firebase-admin.js';

const SURAHS = {
  "1": {
    "name": "Al-Fatihah",
    "arabic": "الفاتحة",
    "total": 7
  },
  "2": {
    "name": "Al-Baqarah",
    "arabic": "البقرة",
    "total": 286
  },
  "3": {
    "name": "Aal-E-Imran",
    "arabic": "آل عمران",
    "total": 200
  },
  "4": {
    "name": "An-Nisa",
    "arabic": "النساء",
    "total": 176
  },
  "5": {
    "name": "Al-Ma'idah",
    "arabic": "المائدة",
    "total": 120
  },
  "6": {
    "name": "Al-An'am",
    "arabic": "الأنعام",
    "total": 165
  },
  "7": {
    "name": "Al-A'raf",
    "arabic": "الأعراف",
    "total": 206
  },
  "8": {
    "name": "Al-Anfal",
    "arabic": "الأنفال",
    "total": 75
  },
  "9": {
    "name": "At-Tawbah",
    "arabic": "التوبة",
    "total": 129
  },
  "10": {
    "name": "Yunus",
    "arabic": "يونس",
    "total": 109
  },
  "11": {
    "name": "Hud",
    "arabic": "هود",
    "total": 123
  },
  "12": {
    "name": "Yusuf",
    "arabic": "يوسف",
    "total": 111
  },
  "13": {
    "name": "Ar-Ra'd",
    "arabic": "الرعد",
    "total": 43
  },
  "14": {
    "name": "Ibrahim",
    "arabic": "إبراهيم",
    "total": 52
  },
  "15": {
    "name": "Al-Hijr",
    "arabic": "الحجر",
    "total": 99
  },
  "16": {
    "name": "An-Nahl",
    "arabic": "النحل",
    "total": 128
  },
  "17": {
    "name": "Al-Isra",
    "arabic": "الإسراء",
    "total": 111
  },
  "18": {
    "name": "Al-Kahf",
    "arabic": "الكهف",
    "total": 110
  },
  "19": {
    "name": "Maryam",
    "arabic": "مريم",
    "total": 98
  },
  "20": {
    "name": "Ta-Ha",
    "arabic": "طه",
    "total": 135
  },
  "21": {
    "name": "Al-Anbya",
    "arabic": "الأنبياء",
    "total": 112
  },
  "22": {
    "name": "Al-Hajj",
    "arabic": "الحج",
    "total": 78
  },
  "23": {
    "name": "Al-Mu'minun",
    "arabic": "المؤمنون",
    "total": 118
  },
  "24": {
    "name": "An-Nur",
    "arabic": "النور",
    "total": 64
  },
  "25": {
    "name": "Al-Furqan",
    "arabic": "الفرقان",
    "total": 77
  },
  "26": {
    "name": "Ash-Shu'ara",
    "arabic": "الشعراء",
    "total": 227
  },
  "27": {
    "name": "An-Naml",
    "arabic": "النمل",
    "total": 93
  },
  "28": {
    "name": "Al-Qasas",
    "arabic": "القصص",
    "total": 88
  },
  "29": {
    "name": "Al-Ankabut",
    "arabic": "العنكبوت",
    "total": 69
  },
  "30": {
    "name": "Ar-Rum",
    "arabic": "الروم",
    "total": 60
  },
  "31": {
    "name": "Luqman",
    "arabic": "لقمان",
    "total": 34
  },
  "32": {
    "name": "As-Sajdah",
    "arabic": "السجدة",
    "total": 30
  },
  "33": {
    "name": "Al-Ahzab",
    "arabic": "الأحزاب",
    "total": 73
  },
  "34": {
    "name": "Saba",
    "arabic": "سبأ",
    "total": 54
  },
  "35": {
    "name": "Fatir",
    "arabic": "فاطر",
    "total": 45
  },
  "36": {
    "name": "Ya-Sin",
    "arabic": "يس",
    "total": 83
  },
  "37": {
    "name": "As-Saffat",
    "arabic": "الصافات",
    "total": 182
  },
  "38": {
    "name": "Sad",
    "arabic": "ص",
    "total": 88
  },
  "39": {
    "name": "Az-Zumar",
    "arabic": "الزمر",
    "total": 75
  },
  "40": {
    "name": "Ghafir",
    "arabic": "غافر",
    "total": 85
  },
  "41": {
    "name": "Fussilat",
    "arabic": "فصلت",
    "total": 54
  },
  "42": {
    "name": "Ash-Shura",
    "arabic": "الشورى",
    "total": 53
  },
  "43": {
    "name": "Az-Zukhruf",
    "arabic": "الزخرف",
    "total": 89
  },
  "44": {
    "name": "Ad-Dukhan",
    "arabic": "الدخان",
    "total": 59
  },
  "45": {
    "name": "Al-Jathiyah",
    "arabic": "الجاثية",
    "total": 37
  },
  "46": {
    "name": "Al-Ahqaf",
    "arabic": "الأحقاف",
    "total": 35
  },
  "47": {
    "name": "Muhammad",
    "arabic": "محمد",
    "total": 38
  },
  "48": {
    "name": "Al-Fath",
    "arabic": "الفتح",
    "total": 29
  },
  "49": {
    "name": "Al-Hujurat",
    "arabic": "الحجرات",
    "total": 18
  },
  "50": {
    "name": "Qaf",
    "arabic": "ق",
    "total": 45
  },
  "51": {
    "name": "Adh-Dhariyat",
    "arabic": "الذاريات",
    "total": 60
  },
  "52": {
    "name": "At-Tur",
    "arabic": "الطور",
    "total": 49
  },
  "53": {
    "name": "An-Najm",
    "arabic": "النجم",
    "total": 62
  },
  "54": {
    "name": "Al-Qamar",
    "arabic": "القمر",
    "total": 55
  },
  "55": {
    "name": "Ar-Rahman",
    "arabic": "الرحمن",
    "total": 78
  },
  "56": {
    "name": "Al-Waqi'ah",
    "arabic": "الواقعة",
    "total": 96
  },
  "57": {
    "name": "Al-Hadid",
    "arabic": "الحديد",
    "total": 29
  },
  "58": {
    "name": "Al-Mujadila",
    "arabic": "المجادلة",
    "total": 22
  },
  "59": {
    "name": "Al-Hashr",
    "arabic": "الحشر",
    "total": 24
  },
  "60": {
    "name": "Al-Mumtahanah",
    "arabic": "الممتحنة",
    "total": 13
  },
  "61": {
    "name": "As-Saff",
    "arabic": "الصف",
    "total": 14
  },
  "62": {
    "name": "Al-Jumu'ah",
    "arabic": "الجمعة",
    "total": 11
  },
  "63": {
    "name": "Al-Munafiqun",
    "arabic": "المنافقون",
    "total": 11
  },
  "64": {
    "name": "At-Taghabun",
    "arabic": "التغابن",
    "total": 18
  },
  "65": {
    "name": "At-Talaq",
    "arabic": "الطلاق",
    "total": 12
  },
  "66": {
    "name": "At-Tahrim",
    "arabic": "التحريم",
    "total": 12
  },
  "67": {
    "name": "Al-Mulk",
    "arabic": "الملك",
    "total": 30
  },
  "68": {
    "name": "Al-Qalam",
    "arabic": "القلم",
    "total": 52
  },
  "69": {
    "name": "Al-Haqqah",
    "arabic": "الحاقة",
    "total": 52
  },
  "70": {
    "name": "Al-Ma'arij",
    "arabic": "المعارج",
    "total": 44
  },
  "71": {
    "name": "Nuh",
    "arabic": "نوح",
    "total": 28
  },
  "72": {
    "name": "Al-Jinn",
    "arabic": "الجن",
    "total": 28
  },
  "73": {
    "name": "Al-Muzzammil",
    "arabic": "المزمل",
    "total": 20
  },
  "74": {
    "name": "Al-Muddaththir",
    "arabic": "المدثر",
    "total": 56
  },
  "75": {
    "name": "Al-Qiyamah",
    "arabic": "القيامة",
    "total": 40
  },
  "76": {
    "name": "Al-Insan",
    "arabic": "الإنسان",
    "total": 31
  },
  "77": {
    "name": "Al-Mursalat",
    "arabic": "المرسلات",
    "total": 50
  },
  "78": {
    "name": "An-Naba",
    "arabic": "النبأ",
    "total": 40
  },
  "79": {
    "name": "An-Nazi'at",
    "arabic": "النازعات",
    "total": 46
  },
  "80": {
    "name": "Abasa",
    "arabic": "عبس",
    "total": 42
  },
  "81": {
    "name": "At-Takwir",
    "arabic": "التكوير",
    "total": 29
  },
  "82": {
    "name": "Al-Infitar",
    "arabic": "الانفطار",
    "total": 19
  },
  "83": {
    "name": "Al-Mutaffifin",
    "arabic": "المطففين",
    "total": 36
  },
  "84": {
    "name": "Al-Inshiqaq",
    "arabic": "الانشقاق",
    "total": 25
  },
  "85": {
    "name": "Al-Buruj",
    "arabic": "البروج",
    "total": 22
  },
  "86": {
    "name": "At-Tariq",
    "arabic": "الطارق",
    "total": 17
  },
  "87": {
    "name": "Al-A'la",
    "arabic": "الأعلى",
    "total": 19
  },
  "88": {
    "name": "Al-Ghashiyah",
    "arabic": "الغاشية",
    "total": 26
  },
  "89": {
    "name": "Al-Fajr",
    "arabic": "الفجر",
    "total": 30
  },
  "90": {
    "name": "Al-Balad",
    "arabic": "البلد",
    "total": 20
  },
  "91": {
    "name": "Ash-Shams",
    "arabic": "الشمس",
    "total": 15
  },
  "92": {
    "name": "Al-Layl",
    "arabic": "الليل",
    "total": 21
  },
  "93": {
    "name": "Ad-Duha",
    "arabic": "الضحى",
    "total": 11
  },
  "94": {
    "name": "Ash-Sharh",
    "arabic": "الشرح",
    "total": 8
  },
  "95": {
    "name": "At-Tin",
    "arabic": "التين",
    "total": 8
  },
  "96": {
    "name": "Al-Alaq",
    "arabic": "العلق",
    "total": 19
  },
  "97": {
    "name": "Al-Qadr",
    "arabic": "القدر",
    "total": 5
  },
  "98": {
    "name": "Al-Bayyinah",
    "arabic": "البينة",
    "total": 8
  },
  "99": {
    "name": "Az-Zalzalah",
    "arabic": "الزلزلة",
    "total": 8
  },
  "100": {
    "name": "Al-Adiyat",
    "arabic": "العاديات",
    "total": 11
  },
  "101": {
    "name": "Al-Qari'ah",
    "arabic": "القارعة",
    "total": 11
  },
  "102": {
    "name": "At-Takathur",
    "arabic": "التكاثر",
    "total": 8
  },
  "103": {
    "name": "Al-Asr",
    "arabic": "العصر",
    "total": 3
  },
  "104": {
    "name": "Al-Humazah",
    "arabic": "الهمزة",
    "total": 9
  },
  "105": {
    "name": "Al-Fil",
    "arabic": "الفيل",
    "total": 5
  },
  "106": {
    "name": "Quraysh",
    "arabic": "قريش",
    "total": 4
  },
  "107": {
    "name": "Al-Ma'un",
    "arabic": "الماعون",
    "total": 7
  },
  "108": {
    "name": "Al-Kawthar",
    "arabic": "الكوثر",
    "total": 3
  },
  "109": {
    "name": "Al-Kafirun",
    "arabic": "الكافرون",
    "total": 6
  },
  "110": {
    "name": "An-Nasr",
    "arabic": "النصر",
    "total": 3
  },
  "111": {
    "name": "Al-Masad",
    "arabic": "المسد",
    "total": 5
  },
  "112": {
    "name": "Al-Ikhlas",
    "arabic": "الإخلاص",
    "total": 4
  },
  "113": {
    "name": "Al-Falaq",
    "arabic": "الفلق",
    "total": 5
  },
  "114": {
    "name": "An-Nas",
    "arabic": "الناس",
    "total": 6
  }
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const match = /^Bearer ([A-Za-z0-9_-]{1,128})\.([a-f0-9]{64})$/i.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ error: 'Widget not connected' });
  const [, uid, secret] = match;
  try {
    const data = db.collection('users').doc(uid).collection('data');
    const access = (await data.doc('widget-access').get()).data();
    if (!access?.enabled || !/^[a-f0-9]{64}$/.test(access.hash || '') ||
        !Number.isFinite(access.expiresAt) || access.expiresAt <= Date.now()) {
      return res.status(401).json({ error: 'Widget access expired or revoked' });
    }
    const supplied = createHash('sha256').update(secret).digest();
    if (!timingSafeEqual(supplied, Buffer.from(access.hash, 'hex'))) {
      return res.status(401).json({ error: 'Widget not connected' });
    }
    const snapshot = (await data.doc('widget-export').get()).data();
    if (!snapshot?.value) return res.status(404).json({ error: 'Open Deen Sphere to sync' });
    // The website's audio player writes this document automatically.
    // Never substitute the reading bookmark or default Al-Fatihah.
    const audioDoc = (await data.doc('audio-position').get()).data();
    const audio = audioDoc?.value;
    const surahNum = Number(audio?.surahNum);
    const verse = Number(audio?.verse);
    const meta = SURAHS[surahNum];
    const result = { ...snapshot.value };
    const valid = Number.isInteger(surahNum) && meta &&
      Number.isInteger(verse) && verse >= 1 && verse <= meta.total;
    result.quran = valid ? {
      ...meta, surah: surahNum, verse,
      seconds: Number.isFinite(audio.seconds) ? Math.max(0,audio.seconds) : null,
      updatedAt: Number.isFinite(audioDoc.updatedAt) ? audioDoc.updatedAt : null,
      hasAudioPosition: true
    } : { name: 'Quran', arabic: '', verse: null, total: 0,
      updatedAt: null, hasAudioPosition: false };
    return res.status(200).json(result);
  } catch (e) {
    console.error('Widget data read failed:', e.code || 'unknown');
    return res.status(503).json({ error: 'Widget temporarily unavailable' });
  }
}
