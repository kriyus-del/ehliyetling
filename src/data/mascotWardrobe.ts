export interface MascotHatItem {
  id: string;
  label: string;
  emoji: string;
  minXp: number;
}

export interface MascotFrameItem {
  id: string;
  label: string;
  emoji: string;
  borderColor: string;
  glowColor: string;
  minXp: number;
}

export const MASCOT_HATS: MascotHatItem[] = [
  { id: 'none', label: 'Sade Rota', emoji: '🧭', minXp: 0 },
  { id: 'cap', label: 'Şoför Şapkası', emoji: '🧢', minXp: 50 },
  { id: 'grad', label: 'MEB Kepi', emoji: '🎓', minXp: 150 },
  { id: 'crown', label: 'Şampiyon Tacı', emoji: '👑', minXp: 300 },
  { id: 'helmet', label: 'Yarış Kaskı', emoji: '🪖', minXp: 500 },
];

export const MASCOT_FRAMES: MascotFrameItem[] = [
  {
    id: 'classic',
    label: 'Zümrüt',
    emoji: '🟢',
    borderColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.16)',
    minXp: 0,
  },
  {
    id: 'fire',
    label: 'Alev',
    emoji: '🔥',
    borderColor: '#F97316',
    glowColor: 'rgba(249, 115, 22, 0.22)',
    minXp: 100,
  },
  {
    id: 'gold',
    label: 'Altın',
    emoji: '⭐',
    borderColor: '#EAB308',
    glowColor: 'rgba(234, 179, 8, 0.24)',
    minXp: 250,
  },
  {
    id: 'diamond',
    label: 'Elmas',
    emoji: '💎',
    borderColor: '#38BDF8',
    glowColor: 'rgba(56, 189, 248, 0.24)',
    minXp: 450,
  },
];

export const ROTA_TIPS: string[] = [
  'Fasılalı kırmızı = DUR, fasılalı sarı = YOL VER! 🚦',
  'Kalp masajı 30 bası : 2 nefes, hız 100–120/dk! 💓',
  'Otomobil hızları: 50 · 90 · 110 · 130 / 140 km/s! 🛣️',
  'Hususi alkol sınırı 0,50 · Aday & ticari 0,20 promil! ⚖️',
  'Ticari kış lastiği artık 15 Kasım – 15 Nisan arası! ❄️',
  'Ceza %25 erken ödeme indirimi 1 ay (30 gün), itiraz 15 gün! 📄',
  'Aküyü sökerken ÖNCE eksi (−), takarken ÖNCE artı (+)! 🔋',
  'Yağ, Akü veya Hararet lambası yanarsa DERHAL STOP! 🛑',
  'Takip mesafesi = Hız ÷ 2 metre (2 saniye kuralı)! 📏',
  'Çocuk ve bebekte yalnızsan önce 5 tur TYD, sonra 112! 🚑',
  'Dönel kavşakta öncelik daima ada içindeki araçtadır! 🔄',
  'Kısmi tıkanmada asla sırta vurulmaz, sadece öksürtülür! 🫁',
  'Yangın musluğuna 5 m, otobüs durağına 15 m park yasak! 🚫',
  'Mavi egzoz dumanı = Yağ yakıyor · Siyah = Zengin yakıt! 💨',
  'Lastik diş derinliği yasal alt sınır: 1,6 mm! 🛞',
  'Şok pozisyonunda ayaklar 30 cm yukarı kaldırılır! 🩺',
  'Turnike her 15–20 dakikada bir 5–10 sn gevşetilir! ⏱️',
  'Geçiş üstünlüğü CİPS: Ambulans → İtfaiye → Polis → Sivil Savunma! 🚨',
  'Sağa dönüşler DAR, sola dönüşler GENİŞ kavisle yapılır! ↩️',
  'Harika gidiyorsun! Günde 5 dakika bile serini korur! 🔥',
];
