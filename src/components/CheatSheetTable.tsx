import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';

interface CheatRow {
  label: string;
  value: string;
  accent?: string;
}

interface CheatGroup {
  title: string;
  icon: string;
  color: string;
  source: string;
  rows: CheatRow[];
}

const CHEAT_GROUPS: CheatGroup[] = [
  {
    title: '🚗 Hız Sınırları (km/s)',
    icon: 'speedometer',
    color: '#58CC02',
    source: '2918 Sayılı KTK · KTY Md. 100',
    rows: [
      { label: 'Otomobil (Şehir içi / Çift yön / Bölünmüş)', value: '50 · 90 · 110' },
      { label: 'Otomobil Otoyol (Devlet / YİD)', value: '130 / 140' },
      { label: 'Otobüs & Minibüs (İçi / Çift / Böl. / Otoyol)', value: '50 · 80 · 90 · 100' },
      { label: 'Kamyonet (İçi / Çift / Bölünmüş / Otoyol)', value: '50 · 80 · 85 · 95' },
      { label: 'Tehlikeli Madde / Moped (Şehir içi)', value: '30 km/s' },
      { label: 'Traktör & İş Makinesi (Şehir içi)', value: '20 km/s' },
      { label: 'Otoyol Asgari (En Düşük) Hız', value: '40 km/s' },
      { label: 'Römorklu Araç Kuralı', value: '−10 km/s' },
    ],
  },
  {
    title: '📏 Kritik Mesafeler (Metre)',
    icon: 'resize',
    color: '#1CB0F6',
    source: '2918 Sayılı KTK Md. 56, 60, 61 · KTY Md. 102, 120, 124',
    rows: [
      { label: 'Takip Mesafesi (Kuru yol)', value: 'Hız ÷ 2 m (2 sn)' },
      { label: 'Tehlikeli Madde Takip (Şehir dışı)', value: 'En az 50 m' },
      { label: 'Arıza Reflektörü (Şehir dışı)', value: '30 m (150 m görünür)' },
      { label: 'Yangın Musluğu Park Yasağı', value: '5 m' },
      { label: 'Otobüs / Durak Park Yasağı', value: '15 m' },
      { label: 'Kavşak Şerit Değiştirme (İçi / Dışı)', value: '30 m / 150 m' },
      { label: 'Far Aydınlatma (Uzun / Kısa)', value: '100 m / 25 m' },
      { label: 'Çekme Mesafesi (Normal / Fren Bozuk)', value: '5 m (2,5m bez) / 1 m (15 km/s)' },
    ],
  },
  {
    title: '⚖️ Alkol, Ceza & Güncel Tarihler',
    icon: 'shield-checkmark',
    color: '#CE82FF',
    source: 'KTK Md. 48, 116 · KTY Ek-3 · UAB Tebliği',
    rows: [
      { label: 'Alkol Sınırı (Hususi / Ticari & Aday)', value: '0,50 / 0,20 Promil' },
      { label: 'Adli İşlem Sınırı (TCK 179/3)', value: '1,00+ Promil' },
      { label: 'Aday Sürücülük Süresi & İptal Puanı', value: '2 Yıl · 75 Puan' },
      { label: 'Normal Ceza Puanı (1 Yılda)', value: '100 Puan (2 Ay)' },
      { label: '%25 Erken Ödeme İndirimi / İtiraz', value: '30 Gün / 15 Gün' },
      { label: 'Ticari Kış Lastiği (Güncel)', value: '15 Kas – 15 Nis' },
      { label: 'Lastik Diş Derinliği Alt Sınır', value: '1,6 mm' },
      { label: 'Hususi Otomobil Muayene', value: 'İlk 3 Yıl · Sonra 2 Yıl' },
    ],
  },
  {
    title: '❤️ İlk Yardım Altın Sayıları',
    icon: 'medkit',
    color: '#FF4B4B',
    source: 'Sağlık Bakanlığı & MEB Temel İlk Yardım Kılavuzu',
    rows: [
      { label: 'Tek Acil Çağrı Numarası', value: '112' },
      { label: 'Yalnız İlk Yardımcı 112 (Yetişkin / Çocuk-Bebek)', value: 'Hemen / 5 Tur Sonra' },
      { label: 'Kalp Masajı : Suni Solunum & Hız', value: '30 : 2 (100–120/dk)' },
      { label: 'Bası Derinliği (Yetişkin / Çocuk / Bebek)', value: '5 cm · 5 cm · 4 cm' },
      { label: 'Bak-Dinle-Hisset Süresi', value: 'En fazla 10 sn' },
      { label: 'Şok Pozisyonu Ayak Yükseltme', value: '30 cm' },
      { label: 'Turnike Gevşetme Aralığı', value: '15–20 dk’da 5–10 sn' },
      { label: 'Yanık Soğuk Su / Burun Sıkma', value: '15–20 dk / 5 dk' },
    ],
  },
];

const MEB_TRAPS: string[] = [
  'Kısmi tıkanmada (öksürebilen kişide) asla sırta vurulmaz — sadece öksürtülür!',
  'Kafa travması / kulak kanamasında ŞOK POZİSYONU VERİLMEZ; kulak tıkanmaz, kanayan kulak altta yatırılır!',
  'Kırmızı + Sarı birlikte yanarsa yol AÇILMAK ÜZERE (yeşile hazırlan) demektir!',
  'Fasılalı KIRMIZI = DUR levhası · Fasılalı SARI = YOL VER levhasıdır!',
  'Egzozdan MAVİ duman = Yağ yakıyor · SİYAH duman = Zengin yakıt (hava filtresi tıkalı)!',
  'Akü sökülürken ÖNCE EKSİ (−), takılırken ÖNCE ARTI (+) bağlanır · Eksilen sıvı: SAF SU!',
];

export const CheatSheetTable: React.FC = () => {
  const { theme } = useApp();

  return (
    <View style={{ gap: 12 }}>
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: theme.isDark ? '#1A2D24' : '#ECFDF5',
            borderColor: theme.primary,
          },
        ]}
      >
        <Ionicons name="flash" size={22} color={theme.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontWeight: '900', fontSize: 14.5 }}>
            Son 5 Dakika — Sınav Kapısı Özeti
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>
            MEB e-Sınav’da en çok sorulan tüm rakamlar ve tuzaklar tek ekranda!
          </Text>
        </View>
      </View>

      {CHEAT_GROUPS.map((g) => (
        <View
          key={g.title}
          style={[
            styles.groupCard,
            { backgroundColor: theme.surface, borderColor: g.color },
          ]}
        >
          <View style={styles.groupHead}>
            <Text style={[styles.groupTitle, { color: g.color }]}>{g.title}</Text>
          </View>

          {g.rows.map((r, idx) => (
            <View
              key={r.label}
              style={[
                styles.row,
                idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
              ]}
            >
              <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>
                {r.label}
              </Text>
              <Text style={[styles.rowVal, { color: theme.text }]}>{r.value}</Text>
            </View>
          ))}

          <Text style={{ color: theme.textMuted, fontSize: 10.5, fontWeight: '700', marginTop: 8 }}>
            📚 Kaynak: {g.source}
          </Text>
        </View>
      ))}

      {/* MEB Classic Traps */}
      <View
        style={[
          styles.groupCard,
          {
            backgroundColor: theme.isDark ? '#2B1618' : '#FEF2F2',
            borderColor: '#EF4444',
          },
        ]}
      >
        <Text style={[styles.groupTitle, { color: '#EF4444', marginBottom: 8 }]}>
          ⚠️ MEB’in En Çok Düşürdüğü 6 Tuzak
        </Text>
        <View style={{ gap: 8 }}>
          {MEB_TRAPS.map((t, i) => (
            <View key={i} style={styles.trapRow}>
              <Text style={{ color: '#EF4444', fontWeight: '900', fontSize: 13 }}>
                {i + 1}.
              </Text>
              <Text style={{ flex: 1, color: theme.text, fontSize: 12.5, fontWeight: '700', lineHeight: 18 }}>
                {t}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  groupCard: {
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 4,
    padding: 14,
  },
  groupHead: {
    marginBottom: 8,
  },
  groupTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 7,
  },
  rowLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  rowVal: {
    fontSize: 12.5,
    fontWeight: '900',
    textAlign: 'right',
  },
  trapRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
});
