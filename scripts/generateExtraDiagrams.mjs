import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.join(process.cwd(), 'assets', 'diagrams');
fs.mkdirSync(outDir, { recursive: true });

const topDownCar = (bodyColor, roofColor, label, badgeColor, textRotate = 0) => `
  <g>
    <rect x="-54" y="-26" width="112" height="58" rx="18" fill="#000000" opacity="0.28"/>
    <rect x="8" y="-33" width="12" height="7" rx="3" fill="${bodyColor}" stroke="#0F172A" stroke-width="2"/>
    <rect x="8" y="26" width="12" height="7" rx="3" fill="${bodyColor}" stroke="#0F172A" stroke-width="2"/>
    <rect x="-56" y="-28" width="112" height="56" rx="16" fill="${bodyColor}" stroke="#0F172A" stroke-width="3"/>
    <path d="M12 -21 L32 -17 L32 17 L12 21 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/>
    <path d="M-36 -19 L-22 -21 L-22 21 L-36 19 Z" fill="#0EA5E9" stroke="#0F172A" stroke-width="2"/>
    <rect x="-22" y="-20" width="34" height="40" rx="6" fill="${roofColor}" stroke="#0F172A" stroke-width="2"/>
    <rect x="50" y="-21" width="6" height="10" rx="2" fill="#FEF08A"/>
    <rect x="50" y="11" width="6" height="10" rx="2" fill="#FEF08A"/>
    <rect x="-56" y="-21" width="5" height="10" rx="2" fill="#EF4444"/>
    <rect x="-56" y="11" width="5" height="10" rx="2" fill="#EF4444"/>
    <g transform="translate(-5, 0) rotate(${textRotate})">
      <circle cx="0" cy="0" r="16" fill="${badgeColor}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="0" y="6" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">${label}</text>
    </g>
  </g>
`;

const topDownTractor = (label, textRotate = 0) => `
  <g>
    <rect x="-46" y="-29" width="96" height="62" rx="10" fill="#000000" opacity="0.28"/>
    <!-- Giant rear tractor tires -->
    <rect x="-44" y="-36" width="38" height="14" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
    <rect x="-44" y="22" width="38" height="14" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
    <!-- Front small tires -->
    <rect x="20" y="-26" width="22" height="10" rx="3" fill="#1E293B"/>
    <rect x="20" y="16" width="22" height="10" rx="3" fill="#1E293B"/>
    <!-- Green engine hood & cab -->
    <rect x="4" y="-17" width="42" height="34" rx="6" fill="#16A34A" stroke="#0F172A" stroke-width="3"/>
    <rect x="-42" y="-22" width="48" height="44" rx="8" fill="#15803D" stroke="#0F172A" stroke-width="3"/>
    <rect x="-34" y="-16" width="32" height="32" rx="4" fill="#86EFAC" stroke="#0F172A" stroke-width="2"/>
    <g transform="translate(-18, 0) rotate(${textRotate})">
      <circle cx="0" cy="0" r="15" fill="#14532D" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="0" y="6" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#FFFFFF">${label}</text>
    </g>
  </g>
`;

const crossroadBg = () => `
  <rect width="960" height="540" fill="#4E9A51"/>
  <rect x="0" y="0" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="595" y="0" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="0" y="375" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="595" y="375" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="0" y="170" width="960" height="200" fill="#334155"/>
  <rect x="370" y="0" width="220" height="540" fill="#334155"/>
  <line x1="0" y1="270" x2="335" y2="270" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <line x1="625" y1="270" x2="960" y2="270" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <line x1="480" y1="0" x2="480" y2="135" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <line x1="480" y1="405" x2="480" y2="540" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
`;

// 1. Ana Yol - Tali Yol (DUR / YOL VER levhalı kavşak)
const svgMainSide = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <!-- DUR sign on bottom side road (Tali Yol) -->
  <polygon points="620,388 648,388 666,406 666,434 648,452 620,452 602,434 602,406" fill="#DC2626" stroke="#FFFFFF" stroke-width="4"/>
  <text x="634" y="427" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#FFFFFF">DUR</text>
  <!-- Ana Yol (Priority diamond) sign on left main road -->
  <polygon points="315,388 348,421 315,454 282,421" fill="#FFFFFF" stroke="#0F172A" stroke-width="4"/>
  <polygon points="315,400 336,421 315,442 294,421" fill="#FACC15" stroke="#0F172A" stroke-width="2"/>

  <!-- Arrows -->
  <line x1="255" y1="322" x2="465" y2="322" stroke="#38BDF8" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="488,322 458,306 458,338" fill="#38BDF8"/>
  <line x1="535" y1="400" x2="535" y2="235" stroke="#FBBF24" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="535,212 519,242 551,242" fill="#FBBF24"/>

  <g transform="translate(185, 322)">${topDownCar('#0284C7', '#38BDF8', '1', '#0369A1', 0)}</g>
  <g transform="translate(535, 455) rotate(-90)">${topDownCar('#F59E0B', '#FCD34D', '2', '#D97706', 90)}</g>

  <rect x="20" y="18" width="320" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="180" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">ANA YOL – TALİ YOL KAVŞAĞI</text>

  <rect x="615" y="18" width="325" height="74" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="633" y="47" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">① Ana yolda ilerliyor</text>
  <text x="633" y="75" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#DC2626">② Tali yolda (DUR levhası var)</text>
</svg>`;

// 2. Sola Dönüş Yapan Araç vs Karşıdan Düz Giden Araç
const svgTurning = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <!-- Car 1 turning LEFT from left road upward -->
  <path d="M250 322 L450 322 Q530 322 530 230 L530 135" fill="none" stroke="#F97316" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="530,112 514,142 546,142" fill="#F97316"/>

  <!-- Car 2 coming from right going STRAIGHT -->
  <line x1="710" y1="220" x2="365" y2="220" stroke="#38BDF8" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="342,220 372,204 372,236" fill="#38BDF8"/>

  <g transform="translate(185, 322)">${topDownCar('#EA580C', '#FB923C', '1', '#C2410C', 0)}</g>
  <g transform="translate(775, 220) rotate(180)">${topDownCar('#0284C7', '#38BDF8', '2', '#0369A1', 180)}</g>

  <rect x="20" y="18" width="320" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="180" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">DÖNÜŞ YAPAN – DÜZ GİDEN</text>

  <rect x="615" y="18" width="325" height="74" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="633" y="47" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#C2410C">① Turuncu Araç: Sola dönüyor</text>
  <text x="633" y="75" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">② Mavi Araç: Karşıdan düz gidiyor</text>
</svg>`;

// 3. Kontrolsüz Kavşakta Traktör vs Otomobil
const svgTractor = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <line x1="255" y1="322" x2="465" y2="322" stroke="#38BDF8" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="488,322 458,306 458,338" fill="#38BDF8"/>

  <line x1="535" y1="400" x2="535" y2="235" stroke="#22C55E" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="535,212 519,242 551,242" fill="#22C55E"/>

  <!-- Car 1 (Otomobil) from left -->
  <g transform="translate(185, 322)">${topDownCar('#0284C7', '#38BDF8', '1', '#0369A1', 0)}</g>
  <!-- Tractor 2 from bottom (on Car 1's right!) -->
  <g transform="translate(535, 455) rotate(-90)">${topDownTractor('2', 90)}</g>

  <rect x="20" y="18" width="330" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="185" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">KONTROLSÜZ KAVŞAK · TRAKTÖR</text>

  <rect x="615" y="18" width="325" height="74" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="633" y="47" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">① Otomobil (düz gidiyor)</text>
  <text x="633" y="75" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#15803D">② Lastik Tekerlekli Traktör</text>
</svg>`;

// 4. Kesikli + Devamlı Çift Yol Çizgisi (Sollama)
const svgRoadLines = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#4E9A51"/>
  <rect x="0" y="110" width="960" height="320" fill="#334155"/>
  <rect x="0" y="100" width="960" height="12" fill="#E2E8F0"/>
  <rect x="0" y="428" width="960" height="12" fill="#E2E8F0"/>

  <!-- Double center lines: TOP = SOLID (devamlı), BOTTOM = DASHED (kesikli) -->
  <line x1="0" y1="258" x2="960" y2="258" stroke="#FFFFFF" stroke-width="8"/>
  <line x1="0" y1="282" x2="960" y2="282" stroke="#FACC15" stroke-width="8" stroke-dasharray="28 22"/>

  <!-- Car 1 on BOTTOM lane (kesikli taraf) -->
  <g transform="translate(260, 355)">${topDownCar('#16A34A', '#4ADE80', '1', '#15803D', 0)}</g>
  <path d="M325 355 Q400 355 430 220" fill="none" stroke="#4ADE80" stroke-width="7" stroke-dasharray="12 8"/>
  <polygon points="434,200 416,226 446,232" fill="#4ADE80"/>

  <!-- Car 2 on TOP lane (devamlı çizgi tarafı) -->
  <g transform="translate(700, 185) rotate(180)">${topDownCar('#DC2626', '#F87171', '2', '#991B1B', 180)}</g>
  <path d="M635 185 Q560 185 530 310" fill="none" stroke="#F87171" stroke-width="7" stroke-dasharray="12 8"/>
  <polygon points="526,330 514,302 544,308" fill="#F87171"/>

  <rect x="20" y="18" width="380" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="210" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">KESİKLİ + DEVAMLI YOL ÇİZGİSİ</text>

  <rect x="610" y="18" width="330" height="72" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="628" y="46" font-family="Arial, sans-serif" font-size="15.5" font-weight="bold" fill="#15803D">① Kesikli çizgi tarafındaki araç</text>
  <text x="628" y="73" font-family="Arial, sans-serif" font-size="15.5" font-weight="bold" fill="#B91C1C">② Devamlı çizgi tarafındaki araç</text>
</svg>`;

// 5. Eğimli Dar Yolda Karşılaşma (İnen vs Çıkan)
const svgSteepMeeting = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#DBEAFE"/>
  <!-- Mountain slope profile -->
  <polygon points="0,440 960,180 960,540 0,540" fill="#4E9A51"/>
  <!-- Narrow sloped road strip -->
  <polygon points="0,415 960,155 960,255 0,515" fill="#334155" stroke="#E2E8F0" stroke-width="5"/>

  <!-- Car 1 going UP (ÇIKAN) -->
  <g transform="translate(250, 398) rotate(-15)">${topDownCar('#0284C7', '#38BDF8', '1', '#0369A1', 15)}</g>
  <line x1="320" y1="378" x2="430" y2="348" stroke="#38BDF8" stroke-width="8" stroke-dasharray="12 8"/>
  <polygon points="452,342 420,334 428,364" fill="#38BDF8"/>

  <!-- Car 2 going DOWN (İNEN) -->
  <g transform="translate(710, 272) rotate(165)">${topDownCar('#EA580C', '#FB923C', '2', '#C2410C', -165)}</g>
  <line x1="640" y1="292" x2="530" y2="322" stroke="#FB923C" stroke-width="8" stroke-dasharray="12 8"/>
  <polygon points="508,328 540,336 532,306" fill="#FB923C"/>

  <rect x="20" y="18" width="380" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="210" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">EĞİMLİ DAR YOLDA KARŞILAŞMA</text>

  <rect x="595" y="18" width="345" height="74" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="615" y="47" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">① Yokuş ÇIKAN araç (Mavi)</text>
  <text x="615" y="75" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#C2410C">② Yokuş İNEN araç (Turuncu)</text>
</svg>`;

// 6. Raylı Taşıt (Tramvay) vs Otomobil Kavşağı
const svgTram = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <!-- Tram Rails along horizontal road -->
  <line x1="0" y1="255" x2="960" y2="255" stroke="#94A3B8" stroke-width="5"/>
  <line x1="0" y1="285" x2="960" y2="285" stroke="#94A3B8" stroke-width="5"/>

  <!-- Tram on rails coming from left -->
  <g transform="translate(175, 270)">
    <rect x="-115" y="-26" width="230" height="52" rx="14" fill="#DC2626" stroke="#0F172A" stroke-width="3"/>
    <rect x="-95" y="-20" width="190" height="40" rx="8" fill="#EF4444"/>
    <rect x="82" y="-18" width="24" height="36" rx="4" fill="#38BDF8"/>
    <rect x="-106" y="-18" width="24" height="36" rx="4" fill="#38BDF8"/>
    <text x="-8" y="7" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">TRAMVAY (1)</text>
  </g>
  <line x1="305" y1="270" x2="455" y2="270" stroke="#EF4444" stroke-width="8" stroke-dasharray="14 10"/>
  <polygon points="478,270 448,254 448,286" fill="#EF4444"/>

  <!-- Car 2 coming from bottom (on tram's right!) -->
  <g transform="translate(535, 455) rotate(-90)">${topDownCar('#0284C7', '#38BDF8', '2', '#0369A1', 90)}</g>
  <line x1="535" y1="400" x2="535" y2="215" stroke="#38BDF8" stroke-width="8" stroke-dasharray="14 10"/>
  <polygon points="535,192 519,222 551,222" fill="#38BDF8"/>

  <rect x="20" y="18" width="340" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="190" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">TRAMVAY HATTI – KAVŞAK</text>

  <rect x="615" y="18" width="325" height="74" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="633" y="47" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#DC2626">① Tramvay (Raylı taşıt)</text>
  <text x="633" y="75" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">② Otomobil (Sağdan yaklaşıyor)</text>
</svg>`;

const EXTRA_DIAGRAMS = {
  intersection_main_side: svgMainSide,
  intersection_turning: svgTurning,
  intersection_tractor: svgTractor,
  road_lines_overtaking: svgRoadLines,
  steep_narrow_meeting: svgSteepMeeting,
  tram_priority: svgTram,
};

for (const [id, svg] of Object.entries(EXTRA_DIAGRAMS)) {
  await sharp(Buffer.from(svg))
    .resize(960, 540)
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, `${id}.png`));
}

console.log(`Generated ${Object.keys(EXTRA_DIAGRAMS).length}/6 new MEB textbook diagrams!`);
