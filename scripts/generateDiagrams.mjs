import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.join(process.cwd(), 'assets', 'diagrams');
fs.mkdirSync(outDir, { recursive: true });

// Detailed Top-Down Vehicle SVG Helpers (facing RIGHT by default, centered at 0,0)
const topDownCar = (bodyColor, roofColor, label, badgeColor, textRotate = 0) => `
  <g>
    <!-- Drop shadow -->
    <rect x="-54" y="-26" width="112" height="58" rx="18" fill="#000000" opacity="0.28"/>
    <!-- Side mirrors -->
    <rect x="8" y="-33" width="12" height="7" rx="3" fill="${bodyColor}" stroke="#0F172A" stroke-width="2"/>
    <rect x="8" y="26" width="12" height="7" rx="3" fill="${bodyColor}" stroke="#0F172A" stroke-width="2"/>
    <!-- Main car body -->
    <rect x="-56" y="-28" width="112" height="56" rx="16" fill="${bodyColor}" stroke="#0F172A" stroke-width="3"/>
    <!-- Front windshield -->
    <path d="M12 -21 L32 -17 L32 17 L12 21 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/>
    <!-- Rear window -->
    <path d="M-36 -19 L-22 -21 L-22 21 L-36 19 Z" fill="#0EA5E9" stroke="#0F172A" stroke-width="2"/>
    <!-- Roof -->
    <rect x="-22" y="-20" width="34" height="40" rx="6" fill="${roofColor}" stroke="#0F172A" stroke-width="2"/>
    <!-- Headlights (front = right) -->
    <rect x="50" y="-21" width="6" height="10" rx="2" fill="#FEF08A"/>
    <rect x="50" y="11" width="6" height="10" rx="2" fill="#FEF08A"/>
    <!-- Taillights (back = left) -->
    <rect x="-56" y="-21" width="5" height="10" rx="2" fill="#EF4444"/>
    <rect x="-56" y="11" width="5" height="10" rx="2" fill="#EF4444"/>
    <!-- Crisp upright number badge -->
    <g transform="translate(-5, 0) rotate(${textRotate})">
      <circle cx="0" cy="0" r="16" fill="${badgeColor}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="0" y="6" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">${label}</text>
    </g>
  </g>
`;

const topDownAmbulance = () => `
  <g>
    <rect x="-66" y="-29" width="136" height="64" rx="14" fill="#000000" opacity="0.3"/>
    <rect x="-68" y="-31" width="136" height="62" rx="12" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
    <!-- Red side stripes -->
    <rect x="-66" y="-28" width="90" height="7" fill="#DC2626"/>
    <rect x="-66" y="21" width="90" height="7" fill="#DC2626"/>
    <!-- Cab windshield -->
    <path d="M36 -23 L54 -19 L54 19 L36 23 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/>
    <!-- Glowing blue-red roof lightbar -->
    <rect x="22" y="-20" width="10" height="19" rx="3" fill="#2563EB"/>
    <rect x="22" y="1" width="10" height="19" rx="3" fill="#EF4444"/>
    <circle cx="27" cy="-10" r="14" fill="#3B82F6" opacity="0.28"/>
    <circle cx="27" cy="10" r="14" fill="#EF4444" opacity="0.28"/>
    <!-- Red Crescent / Cross + 112 on roof -->
    <rect x="-46" y="-14" width="28" height="28" rx="4" fill="#FEE2E2"/>
    <rect x="-35" y="-10" width="6" height="20" rx="1" fill="#DC2626"/>
    <rect x="-42" y="-3" width="20" height="6" rx="1" fill="#DC2626"/>
    <text x="0" y="7" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#DC2626">112</text>
    <!-- Headlights -->
    <rect x="62" y="-23" width="6" height="10" rx="2" fill="#FEF08A"/>
    <rect x="62" y="13" width="6" height="10" rx="2" fill="#FEF08A"/>
  </g>
`;

const topDownFireTruck = () => `
  <g>
    <rect x="-66" y="-29" width="136" height="64" rx="12" fill="#000000" opacity="0.3"/>
    <rect x="-68" y="-31" width="136" height="62" rx="10" fill="#DC2626" stroke="#0F172A" stroke-width="3"/>
    <!-- Windshield -->
    <path d="M38 -23 L56 -20 L56 20 L38 23 Z" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/>
    <!-- Lightbar -->
    <rect x="24" y="-19" width="9" height="38" rx="3" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>
    <!-- White extension ladder on roof -->
    <rect x="-56" y="-13" width="72" height="26" rx="3" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
    <line x1="-46" y1="-13" x2="-46" y2="13" stroke="#475569" stroke-width="2.5"/>
    <line x1="-32" y1="-13" x2="-32" y2="13" stroke="#475569" stroke-width="2.5"/>
    <line x1="-18" y1="-13" x2="-18" y2="13" stroke="#475569" stroke-width="2.5"/>
    <line x1="-4" y1="-13" x2="-4" y2="13" stroke="#475569" stroke-width="2.5"/>
    <line x1="8" y1="-13" x2="8" y2="13" stroke="#475569" stroke-width="2.5"/>
    <!-- Headlights -->
    <rect x="62" y="-23" width="6" height="10" rx="2" fill="#FEF08A"/>
    <rect x="62" y="13" width="6" height="10" rx="2" fill="#FEF08A"/>
  </g>
`;

const crossroadBg = () => `
  <rect width="960" height="540" fill="#4E9A51"/>
  <!-- Corner sidewalks -->
  <rect x="0" y="0" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="595" y="0" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="0" y="375" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <rect x="595" y="375" width="365" height="165" rx="24" fill="#6BB36E" stroke="#CBD5E1" stroke-width="12"/>
  <!-- Asphalt roads -->
  <rect x="0" y="170" width="960" height="200" fill="#334155"/>
  <rect x="370" y="0" width="220" height="540" fill="#334155"/>
  <!-- Dashed centerlines -->
  <line x1="0" y1="270" x2="335" y2="270" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <line x1="625" y1="270" x2="960" y2="270" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <line x1="480" y1="0" x2="480" y2="135" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <line x1="480" y1="405" x2="480" y2="540" stroke="#F8FAFC" stroke-width="5" stroke-dasharray="22 18"/>
  <!-- Stop lines & crosswalks -->
  <g fill="#E2E8F0" opacity="0.85">
    <rect x="336" y="182" width="24" height="14" rx="2"/><rect x="336" y="210" width="24" height="14" rx="2"/><rect x="336" y="238" width="24" height="14" rx="2"/>
    <rect x="336" y="288" width="24" height="14" rx="2"/><rect x="336" y="316" width="24" height="14" rx="2"/><rect x="336" y="344" width="24" height="14" rx="2"/>
    <rect x="600" y="182" width="24" height="14" rx="2"/><rect x="600" y="210" width="24" height="14" rx="2"/><rect x="600" y="238" width="24" height="14" rx="2"/>
    <rect x="600" y="288" width="24" height="14" rx="2"/><rect x="600" y="316" width="24" height="14" rx="2"/><rect x="600" y="344" width="24" height="14" rx="2"/>
  </g>
`;

// 1. Kontrolsüz Kavşak (Sağdaki Araca Yol Verme)
const svgRightOfWay = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <!-- Trajectory Arrows -->
  <line x1="255" y1="322" x2="460" y2="322" stroke="#38BDF8" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="482,322 452,306 452,338" fill="#38BDF8"/>

  <line x1="535" y1="410" x2="535" y2="230" stroke="#FBBF24" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="535,208 519,238 551,238" fill="#FBBF24"/>

  <!-- Car 1 coming from left going straight -->
  <g transform="translate(185, 322)">${topDownCar('#0284C7', '#38BDF8', '1', '#0369A1')}</g>
  <!-- Car 2 coming from bottom (on Car 1's RIGHT) going straight -->
  <g transform="translate(535, 455) rotate(-90)">${topDownCar('#F59E0B', '#FCD34D', '2', '#D97706', 90)}</g>

  <!-- Clear Turkish diagram caption -->
  <rect x="20" y="18" width="318" height="48" rx="12" fill="#0F172A" opacity="0.9"/>
  <text x="179" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">KONTROLSÜZ KAVŞAK (LEVHASIZ)</text>

  <rect x="620" y="18" width="320" height="72" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="640" y="46" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">① Mavi Araç: Düz gidiyor</text>
  <text x="640" y="74" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#D97706">② Sarı Araç: Sağdan düz gidiyor</text>
</svg>`;

// 2. Geçiş Üstünlüğü (Ambulans - İtfaiye - Otomobil)
const svgAmbulance = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <!-- Trajectory Arrows -->
  <line x1="255" y1="322" x2="430" y2="322" stroke="#EF4444" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="454,322 424,306 424,338" fill="#EF4444"/>

  <line x1="535" y1="400" x2="535" y2="255" stroke="#F97316" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="535,232 519,262 551,262" fill="#F97316"/>

  <line x1="705" y1="220" x2="560" y2="220" stroke="#94A3B8" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
  <polygon points="538,220 568,204 568,236" fill="#94A3B8"/>

  <!-- Vehicles -->
  <g transform="translate(175, 322)">${topDownAmbulance()}</g>
  <g transform="translate(535, 455) rotate(-90)">${topDownFireTruck()}</g>
  <g transform="translate(775, 220) rotate(180)">${topDownCar('#475569', '#94A3B8', '3', '#334155', 180)}</g>

  <!-- Labels -->
  <rect x="20" y="18" width="320" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="180" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">GEÇİŞ ÜSTÜNLÜĞÜ SIRASI</text>

  <rect x="92" y="370" width="166" height="36" rx="10" fill="#DC2626"/>
  <text x="175" y="394" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">112 AMBULANS</text>

  <rect x="615" y="438" width="124" height="36" rx="10" fill="#EA580C"/>
  <text x="677" y="462" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">İTFAİYE</text>

  <rect x="705" y="128" width="142" height="36" rx="10" fill="#475569"/>
  <text x="776" y="152" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">OTOMOBİL</text>
</svg>`;

// 3. Dönel (Ada) Kavşak
const svgRoundabout = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  ${crossroadBg()}
  <!-- Large Roundabout asphalt ring -->
  <circle cx="480" cy="270" r="175" fill="#334155" stroke="#CBD5E1" stroke-width="8"/>
  <circle cx="480" cy="270" r="126" fill="none" stroke="#F8FAFC" stroke-width="4" stroke-dasharray="18 14"/>
  <!-- Green center island -->
  <circle cx="480" cy="270" r="78" fill="#58CC02" stroke="#FFFFFF" stroke-width="7"/>
  <text x="480" y="266" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#FFFFFF">DÖNEL</text>
  <text x="480" y="294" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#FFFFFF">ADA</text>

  <!-- Curved counter-clockwise arrow inside roundabout for Car 1 -->
  <path d="M402 185 A118 118 0 0 0 364 290" fill="none" stroke="#38BDF8" stroke-width="8" stroke-dasharray="12 10" stroke-linecap="round"/>
  <polygon points="366,312 350,282 382,282" fill="#38BDF8"/>

  <!-- Straight entering arrow for Car 2 -->
  <line x1="230" y1="322" x2="312" y2="322" stroke="#FBBF24" stroke-width="8" stroke-dasharray="12 10" stroke-linecap="round"/>
  <polygon points="334,322 304,306 304,338" fill="#FBBF24"/>

  <!-- Car 1 INSIDE roundabout -->
  <g transform="translate(460, 148) rotate(172)">${topDownCar('#0284C7', '#38BDF8', '1', '#0369A1', -172)}</g>
  <!-- Car 2 APPROACHING roundabout -->
  <g transform="translate(155, 322)">${topDownCar('#F59E0B', '#FCD34D', '2', '#D97706')}</g>

  <rect x="20" y="18" width="280" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="160" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">DÖNEL (ADA) KAVŞAK</text>

  <rect x="645" y="18" width="295" height="72" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
  <text x="663" y="46" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0369A1">① Kavşak İÇİNDEDİR</text>
  <text x="663" y="74" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#D97706">② Kavşağa YENİ giriyor</text>
</svg>`;

// 4. Takip Mesafesi (90 km/s)
const svgFollowing = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <!-- Highway top-down view -->
  <rect width="960" height="540" fill="#4E9A51"/>
  <rect x="0" y="110" width="960" height="320" fill="#334155"/>
  <rect x="0" y="100" width="960" height="12" fill="#E2E8F0"/>
  <rect x="0" y="428" width="960" height="12" fill="#E2E8F0"/>
  <line x1="0" y1="270" x2="960" y2="270" stroke="#F8FAFC" stroke-width="6" stroke-dasharray="28 22"/>

  <!-- Back car (90 km/s) & Front car -->
  <g transform="translate(180, 345) scale(1.25)">${topDownCar('#16A34A', '#4ADE80', '90', '#15803D')}</g>
  <g transform="translate(780, 345) scale(1.25)">${topDownCar('#0284C7', '#38BDF8', 'ÖN', '#0369A1')}</g>

  <!-- Clear double-headed measurement bracket between bumpers -->
  <line x1="255" y1="345" x2="705" y2="345" stroke="#FACC15" stroke-width="7" stroke-dasharray="14 10"/>
  <polygon points="248,345 276,331 276,359" fill="#FACC15"/>
  <polygon points="712,345 684,331 684,359" fill="#FACC15"/>

  <!-- Measurement Badge -->
  <rect x="350" y="210" width="260" height="82" rx="18" fill="#FACC15" stroke="#0F172A" stroke-width="4"/>
  <text x="480" y="246" text-anchor="middle" font-family="Arial, sans-serif" font-size="25" font-weight="bold" fill="#0F172A">? METRE</text>
  <text x="480" y="276" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#334155">Hız: 90 km/s · 2 Saniye Kuralı</text>

  <rect x="20" y="18" width="330" height="48" rx="12" fill="#0F172A" opacity="0.92"/>
  <text x="185" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">TAKİP MESAFESİ (KURU HAVA)</text>
</svg>`;

// Detailed Full-Body Turkish Traffic Police Officer Textbook Illustration Helper
const policeScene = (mode) => {
  const isNight = mode === 'night_pass';
  const sky = isNight ? '#0B132B' : '#DBEAFE';
  const road = isNight ? '#1E293B' : '#475569';

  const leftArm =
    mode === 'pass'
      ? `<!-- Left arm straight out horizontally -->
         <rect x="285" y="196" width="132" height="30" rx="14" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
         <rect x="260" y="196" width="34" height="30" rx="12" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>`
      : `<!-- Left arm resting down at side -->
         <rect x="392" y="198" width="30" height="122" rx="14" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
         <rect x="393" y="310" width="28" height="30" rx="11" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>`;

  let rightArm = '';
  let cues = '';

  if (mode === 'stop') {
    rightArm = `
      <!-- Right arm raised STRAIGHT UP overhead -->
      <rect x="538" y="64" width="30" height="154" rx="14" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
      <rect x="537" y="34" width="32" height="38" rx="12" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
    `;
    cues = `
      <rect x="612" y="44" width="310" height="86" rx="16" fill="#FEE2E2" stroke="#DC2626" stroke-width="4"/>
      <text x="767" y="80" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#B91C1C">TEK KOL DİK YUKARI</text>
      <text x="767" y="110" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#7F1D1D">Polisin işareti ne anlama gelir?</text>
      <line x1="590" y1="150" x2="590" y2="62" stroke="#DC2626" stroke-width="7" stroke-linecap="round"/>
      <polygon points="590,42 576,70 604,70" fill="#DC2626"/>
    `;
  } else if (mode === 'pass') {
    rightArm = `
      <!-- Right arm straight out horizontally -->
      <rect x="543" y="196" width="132" height="30" rx="14" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
      <rect x="666" y="196" width="34" height="30" rx="12" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
    `;
    cues = `
      <!-- Left & right horizontal open-flow arrows -->
      <line x1="245" y1="211" x2="115" y2="211" stroke="#22C55E" stroke-width="10" stroke-linecap="round"/>
      <polygon points="90,211 124,193 124,229" fill="#22C55E"/>
      <line x1="715" y1="211" x2="845" y2="211" stroke="#22C55E" stroke-width="10" stroke-linecap="round"/>
      <polygon points="870,211 836,193 836,229" fill="#22C55E"/>
      <rect x="24" y="20" width="390" height="50" rx="12" fill="#0F172A" opacity="0.9"/>
      <text x="219" y="52" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">KOLLAR İKİ YANA AÇIK DURUŞ</text>
    `;
  } else if (mode === 'slow') {
    rightArm = `
      <!-- Right arm out to side with palm facing DOWN -->
      <rect x="543" y="200" width="128" height="30" rx="14" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
      <rect x="664" y="206" width="38" height="24" rx="10" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
    `;
    cues = `
      <!-- Clear vertical up-and-down pumping arrows -->
      <line x1="735" y1="150" x2="735" y2="290" stroke="#F59E0B" stroke-width="10" stroke-linecap="round"/>
      <polygon points="735,126 717,158 753,158" fill="#F59E0B"/>
      <polygon points="735,314 717,282 753,282" fill="#F59E0B"/>
      <rect x="590" y="34" width="346" height="66" rx="14" fill="#FEF3C7" stroke="#D97706" stroke-width="4"/>
      <text x="763" y="74" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="bold" fill="#92400E">KOL AŞAĞI - YUKARI SALLANIYOR</text>
    `;
  } else if (mode === 'night_pass') {
    rightArm = `
      <!-- Right arm holding glowing RED illuminated baton swinging horizontally -->
      <rect x="543" y="196" width="112" height="30" rx="14" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
      <rect x="646" y="196" width="30" height="30" rx="10" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
      <!-- Glowing red baton -->
      <rect x="674" y="199" width="108" height="22" rx="10" fill="#EF4444" stroke="#FCA5A5" stroke-width="4"/>
      <ellipse cx="730" cy="210" rx="75" ry="26" fill="#EF4444" opacity="0.28"/>
    `;
    cues = `
      <!-- Horizontal sweep arc arrows -->
      <path d="M685 155 Q745 128 805 155" fill="none" stroke="#FCA5A5" stroke-width="7" stroke-dasharray="10 8" stroke-linecap="round"/>
      <polygon points="668,162 698,144 696,170" fill="#FCA5A5"/>
      <polygon points="822,162 792,144 794,170" fill="#FCA5A5"/>
      <rect x="24" y="20" width="430" height="52" rx="12" fill="#1E293B" stroke="#EF4444" stroke-width="3"/>
      <text x="239" y="53" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">GECE · IŞIKLI ÇUBUK YATAY SALLANIYOR</text>
    `;
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="${sky}"/>
  ${
    isNight
      ? `<circle cx="110" cy="120" r="3" fill="#FEF08A"/><circle cx="240" cy="80" r="2.5" fill="#FEF08A"/><circle cx="860" cy="70" r="3" fill="#FEF08A"/><circle cx="790" cy="110" r="2.5" fill="#FFFFFF"/><circle cx="880" cy="140" r="2" fill="#FFFFFF"/>`
      : `<rect x="0" y="340" width="960" height="40" fill="#86EFAC"/>`
  }
  <!-- Asphalt Ground -->
  <rect x="0" y="375" width="960" height="165" fill="${road}"/>
  <line x1="0" y1="460" x2="960" y2="460" stroke="#E2E8F0" stroke-width="6" stroke-dasharray="36 26" opacity="0.6"/>

  <!-- Full-Body Turkish Traffic Police Officer (Centered x=480) -->
  <g>
    <!-- Ground shadow -->
    <ellipse cx="480" cy="488" rx="68" ry="14" fill="#000000" opacity="0.32"/>
    <!-- Legs & Boots -->
    <rect x="436" y="330" width="38" height="145" rx="10" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    <rect x="486" y="330" width="38" height="145" rx="10" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    <rect x="430" y="460" width="48" height="24" rx="8" fill="#0F172A"/>
    <rect x="482" y="460" width="48" height="24" rx="8" fill="#0F172A"/>

    <!-- Arms -->
    ${leftArm}
    ${rightArm}

    <!-- Torso (Navy Uniform + Turkish Neon Yellow-Green Reflective Vest) -->
    <rect x="422" y="190" width="116" height="150" rx="22" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
    <rect x="428" y="194" width="104" height="134" rx="16" fill="#BEF264" stroke="#4D7C0F" stroke-width="2.5"/>
    <!-- Reflective Silver Vest Stripes -->
    <rect x="429" y="255" width="102" height="16" fill="#E2E8F0"/>
    <rect x="429" y="290" width="102" height="16" fill="#E2E8F0"/>
    <rect x="444" y="194" width="14" height="62" fill="#E2E8F0"/>
    <rect x="502" y="194" width="14" height="62" fill="#E2E8F0"/>
    <!-- Collar & Tie -->
    <polygon points="462,190 480,224 498,190" fill="#FFFFFF"/>
    <polygon points="476,198 484,198 486,232 480,240 474,232" fill="#1E3A8A"/>
    <!-- Belt -->
    <rect x="422" y="324" width="116" height="16" rx="4" fill="#0F172A"/>
    <rect x="470" y="326" width="20" height="12" rx="2" fill="#FACC15"/>

    <!-- Neck & Head -->
    <rect x="466" y="168" width="28" height="24" fill="#FDBA74"/>
    <circle cx="480" cy="142" r="36" fill="#FDBA74" stroke="#0F172A" stroke-width="3"/>
    <!-- Eyes & Friendly Expression -->
    <circle cx="468" cy="140" r="4.2" fill="#0F172A"/>
    <circle cx="492" cy="140" r="4.2" fill="#0F172A"/>
    <path d="M469 156 Q480 163 491 156" stroke="#7C2D12" stroke-width="3" fill="none" stroke-linecap="round"/>

    <!-- Official Turkish Traffic Police Cap -->
    <path d="M440 120 C444 88 516 88 520 120 Z" fill="#1E3A8A" stroke="#0F172A" stroke-width="3"/>
    <rect x="442" y="114" width="76" height="10" fill="#FFFFFF"/>
    <rect x="436" y="122" width="88" height="10" rx="5" fill="#0F172A"/>
    <circle cx="480" cy="105" r="7" fill="#FACC15"/>
  </g>

  ${cues}
</svg>`;
};

const DIAGRAMS = {
  intersection_right_of_way: svgRightOfWay,
  intersection_ambulance: svgAmbulance,
  intersection_roundabout: svgRoundabout,
  following_distance: svgFollowing,
  police_stop: policeScene('stop'),
  police_pass: policeScene('pass'),
  police_slow: policeScene('slow'),
  police_night_pass: policeScene('night_pass'),
};

for (const [id, svg] of Object.entries(DIAGRAMS)) {
  await sharp(Buffer.from(svg))
    .resize(960, 540)
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, `${id}.png`));
}

console.log(`Generated ${Object.keys(DIAGRAMS).length}/8 crystal-clear MEB exam diagram PNGs!`);
