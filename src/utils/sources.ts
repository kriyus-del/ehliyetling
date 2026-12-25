import { Question } from '../types';
import { TRAFFIC_SIGNS } from '../data/signs';

const ID_SOURCE_MAP: Record<string, string> = {
  // Trafik temel & hız & alkol & ceza
  tr_01: '2918 Sayılı KTK · KTY Md. 100 (Hız Sınırları)',
  tr_02: '2918 Sayılı KTK · KTY Md. 100 (Güncel Hız Sınırları)',
  tr_03: '2918 Sayılı KTK Md. 48 (Alkol Sınırları)',
  tr_04: 'KTY Ek-3 · Aday Sürücülük Yönetmeliği',
  tr_05: '2918 Sayılı KTK · KTY Md. 139 (Otoyol Kuralları)',
  tr_06: '2918 Sayılı KTK Md. 56 (Takip Mesafesi)',
  tr_07: '2918 Sayılı KTK Md. 56 · KTY Md. 107',
  tr_08: 'KGM Yol Çizgileri ve Yatay İşaretleme Standartları',
  tr_09: '2918 Sayılı KTK Md. 64 (Araçların Işıklandırılması)',
  tr_10: 'KTY Md. 120 (Arızalı Araçların İşaretlenmesi)',
  tr_11: '2918 Sayılı KTK Md. 57 (Kavşaklarda Geçiş Hakkı)',
  tr_12: '2918 Sayılı KTK Md. 71 (Geçiş Üstünlüğü)',
  tr_13: '2918 Sayılı KTK Md. 57 (Dönel Kavşak Önceliği)',
  tr_14: '2918 Sayılı KTK Md. 57 (Kontrolsüz Kavşaklar)',
  tr_15: 'KTY Ek-1 · Işıklı Trafik İşaret Cihazları',
  tr_16: 'KTY Ek-1 · Trafik Zabıtası İşaretleri',
  tr_17: 'KTY Ek-1 · Trafik Zabıtası İşaretleri',
  tr_18: 'KTY Ek-1 · Trafik Zabıtası İşaretleri',
  tr_19: 'KTY Ek-1 · Trafik Zabıtası İşaretleri',
  tr_20: 'KGM Trafik İşaretleri El Kitabı (T-21)',
  tr_21: 'KGM Trafik İşaretleri El Kitabı (P-2)',
  tr_22: 'KGM Trafik İşaretleri El Kitabı (TT-1)',
  tr_23: 'KGM Trafik İşaretleri El Kitabı (TT-4)',
  tr_24: 'KGM Trafik İşaretleri El Kitabı (T-8)',
  tr_25: 'KGM Trafik İşaretleri El Kitabı (B-18)',
  tr_26: 'KTY Ek-1 · Fasılalı Işıklar',
  tr_27: '2918 Sayılı KTK Md. 61 (Park Etme Yasakları)',
  tr_28: '2918 Sayılı KTK Md. 118 (Ceza Puanı)',
  tr_101: '2918 Sayılı KTK Md. 57 (Ana Yol–Tali Yol)',
  tr_102: '2918 Sayılı KTK Md. 57 (Dönüşlerde Geçiş Hakkı)',
  tr_103: '2918 Sayılı KTK Md. 57 (Traktör & İş Makinesi)',
  tr_104: 'KGM Yatay İşaretleme (Çift Yol Çizgisi)',
  tr_105: '2918 Sayılı KTK Md. 56 · KTY Md. 105 (Eğimli Dar Yol)',
  tr_106: '2918 Sayılı KTK Md. 57 (Raylı Taşıt Önceliği)',
  tr_107: '2918 Sayılı KTK · KTY Md. 100 (Hız Sınırları)',
  tr_108: '2918 Sayılı KTK · KTY Md. 100 (Güncel Otoyol Hızı)',
  tr_109: 'KTY Md. 100 (Otoyol Asgari Hız Sınırı)',
  tr_110: 'KTY Md. 98 (Ticari Araç Sürüş Süreleri)',
  tr_111: 'KTY Md. 98 (Ticari Araç Mola Süreleri)',
  tr_112: 'KTY Md. 75 (Sürücü Belgesi Sınıfları)',
  tr_113: '2918 Sayılı KTK Md. 34 · Araç Muayene Yönetmeliği',
  tr_114: '2918 Sayılı KTK Md. 91 (Zorunlu Trafik Sigortası)',
  tr_115: 'KTY Md. 76 (Sürücü Belgesi Geçerlilik Süreleri)',
  tr_116: '2918 Sayılı KTK Md. 84 (Asli Kusur Halleri)',
  tr_117: 'KTY Ek-1 · Fasılalı Sarı Işık',
  tr_118: '2918 Sayılı KTK Md. 47 (Trafik İşaretlerine Uyma Sırası)',
  tr_119: '2918 Sayılı KTK Md. 46 (Şerit Kullanımı)',
  tr_120: '2918 Sayılı KTK Md. 54 (Geçmenin Yasak Olduğu Yerler)',
  tr_121: 'KTY Md. 102 (Kavşaklarda Şerit Değiştirme)',
  tr_122: 'KTY Md. 102 (Kavşaklarda Şerit Değiştirme)',
  tr_123: '2918 Sayılı KTK Md. 53 (Sağa Dönüş Kuralları)',
  tr_124: '2918 Sayılı KTK Md. 53 (Sola Dönüş Kuralları)',
  tr_125: 'KTY Md. 127 (Uzun Far Aydınlatma Mesafesi)',
  tr_126: 'KTY Md. 127 (Kısa Far Aydınlatma Mesafesi)',
  tr_127: '2918 Sayılı KTK Md. 64 (Sis Farı Kullanımı)',
  tr_128: '2918 Sayılı KTK Md. 3 (Duraklama Tanımı)',
  tr_129: '2918 Sayılı KTK Md. 3 (Durma Tanımı)',
  tr_130: '2918 Sayılı KTK Md. 61 (Duraklarda Park Yasağı)',
  tr_131: '2918 Sayılı KTK Md. 60 (Duraklama Yasakları)',
  tr_132: 'KTY Md. 150 (Çocuk Bağlama Sistemleri)',
  tr_133: '2918 Sayılı KTK Md. 78 · KTY Md. 150 (Emniyet Kemeri)',
  tr_134: '2918 Sayılı KTK Md. 73 (Seyir Halinde Telefon)',
  tr_135: 'KTY Md. 152 (Maddi Hasarlı Kaza Tutanağı)',
  tr_136: 'KTY Md. 152 (Polis Çağrılması Gereken Kazalar)',
  tr_137: 'MEB Trafik ve Çevre Bilgisi · Güvenli Sürüş',
  tr_138: 'MEB Trafik ve Çevre Bilgisi · Kış Şartlarında Sürüş',
  tr_139: 'MEB Trafik ve Çevre Bilgisi · Eğimli Yollarda Sürüş',
  tr_140: 'Okul Servis Araçları Yönetmeliği · KTK Md. 75',
  tr_141: '2918 Sayılı KTK Md. 74 (Yaya ve Okul Geçitleri)',
  tr_142: '2918 Sayılı KTK Md. 3 (Karayolu Tanımları)',
  tr_143: '2918 Sayılı KTK Md. 3 (Banket Tanımı)',
  tr_144: 'KTY Md. 124 (Arızalı Araçların Çekilmesi)',
  tr_145: 'KTY Md. 124 (Freni Bozuk Araç Çekme)',
  tr_146: 'MEB Trafik ve Çevre Bilgisi · Ekosürüş',
  tr_147: '2918 Sayılı KTK Md. 116 (Güncel Tebliğ & İndirim)',
  tr_148: '2918 Sayılı KTK Md. 64 (Gece Işıklı Uyarı)',
  tr_149: 'KGM Yatay İşaretleme (Park Yasağı Çizgileri)',
  tr_150: '2918 Sayılı KTK Md. 65 (Yükleme Kuralları)',
  tr_151: 'KTY Ek-1 · Trafik Zabıtası Gece İşaretleri',
  tr_152: 'KTY Ek-1 · Trafik Zabıtası İşaretleri',
  tr_153: 'KTY Ek-1 · Trafik Zabıtası İşaretleri',
};

/**
 * Returns the verified official Turkish MEB / KTK / KGM source citation for any question.
 */
export function getQuestionSource(q: Question): string {
  if (q.source) return q.source;
  if (ID_SOURCE_MAP[q.id]) return ID_SOURCE_MAP[q.id];

  if (q.signId) {
    const sign = TRAFFIC_SIGNS.find((s) => s.id === q.signId);
    if (sign) return `KGM Trafik İşaretleri El Kitabı (${sign.code})`;
    return 'KGM Trafik İşaretleri El Kitabı';
  }
  if (q.dashboardLightId) {
    return 'ISO 2575 Gösterge Standartları · MEB Araç Tekniği';
  }

  switch (q.subject) {
    case 'trafik':
      return '2918 Sayılı Karayolları Trafik Kanunu · MEB Müfredatı';
    case 'ilkyardim':
      return 'Sağlık Bakanlığı & MEB Temel İlk Yardım Kılavuzu';
    case 'motor':
      return 'MEB Motor ve Araç Tekniği Ders Kitabı';
    case 'adab':
      return 'MEB Trafik Adabı Müfredatı';
  }
}
