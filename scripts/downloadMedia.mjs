import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const dashDir = path.join(root, 'assets', 'dashboard');
const vehDir = path.join(root, 'assets', 'vehicles');
const lottieDir = path.join(root, 'assets', 'lottie');
fs.mkdirSync(dashDir, { recursive: true });
fs.mkdirSync(vehDir, { recursive: true });
fs.mkdirSync(lottieDir, { recursive: true });

// 1. Official Wikimedia Commons Automotive Dashboard Warning Icons (ISO 7000 / ISO 2575)
const DASH_FILES = {
  dash_oil: 'Engine_oil.png',
  dash_temp: 'Engine_coolant_temperature.png',
  dash_battery: 'Charge_batterie.png',
  dash_handbrake: 'B02_Parking_brake_indication.svg',
  dash_seatbelt: 'Seat_belt.png',
  dash_engine: 'Engine_Malfunction_Indicator_Light.png',
  dash_abs: 'B05_Anti-lock_brake_system_malfunction.svg',
  dash_fuel: 'Fuel.png',
  dash_tpms: 'ISO_7000_-_Ref-No_1434.svg',
  dash_highbeam: 'A01_High_Beam_Indicator.svg',
  dash_lowbeam: 'A02_Low_Beam_Indicator.svg',
  dash_fog: 'A05_Front_fog_light.svg',
};

async function fetchWikiUrls(filenames) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    filenames.map((f) => 'File:' + f).join('|')
  )}&prop=imageinfo&iiprop=url&iiurlwidth=256&format=json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'EhliyetlingApp/1.0' },
  });
  const data = await res.json();
  const map = {};
  for (const p of Object.values(data.query.pages)) {
    const info = p.imageinfo?.[0];
    if (info) {
      const key = p.title.replace(/^File:/, '').replace(/ /g, '_');
      map[key] = info.thumburl || info.url;
    }
  }
  return map;
}

const dashEntries = Object.entries(DASH_FILES);
const dashUrls = await fetchWikiUrls(dashEntries.map(([, fn]) => fn));

let dashOk = 0;
for (const [id, fn] of dashEntries) {
  let imgUrl = dashUrls[fn];
  if (!imgUrl && id === 'dash_tpms') {
    // Fallback search for TPMS icon on Wikimedia
    const s = await fetch(
      'https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=TPMS%20OR%20tire%20pressure%20warning%20light&srlimit=5&format=json',
      { headers: { 'User-Agent': 'EhliyetlingApp/1.0' } }
    ).then((r) => r.json());
    const hit = s.query?.search?.[0]?.title?.replace(/^File:/, '').replace(/ /g, '_');
    if (hit) {
      const u = await fetchWikiUrls([hit]);
      imgUrl = u[hit];
    }
  }
  if (!imgUrl) {
    console.log('DASH MISSING:', id, fn);
    continue;
  }
  const resp = await fetch(imgUrl, { headers: { 'User-Agent': 'EhliyetlingApp/1.0' } });
  if (!resp.ok) {
    console.log('DASH HTTP FAIL:', id, resp.status);
    continue;
  }
  const buf = Buffer.from(await resp.arrayBuffer());
  await sharp(buf)
    .resize(200, 200, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(dashDir, `${id}.png`));
  dashOk++;
}
console.log(`Dashboard icons downloaded: ${dashOk}/${dashEntries.length}`);

// 2. Real 3D Studio Vehicle & Police Sprites from Microsoft FluentUI Emoji (MIT License)
const FLUENT_BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets';
const VEHICLES = {
  ambulance: `${FLUENT_BASE}/Ambulance/3D/ambulance_3d.png`,
  firetruck: `${FLUENT_BASE}/Fire%20engine/3D/fire_engine_3d.png`,
  car_red: `${FLUENT_BASE}/Automobile/3D/automobile_3d.png`,
  car_blue: `${FLUENT_BASE}/Sport%20utility%20vehicle/3D/sport_utility_vehicle_3d.png`,
  taxi: `${FLUENT_BASE}/Taxi/3D/taxi_3d.png`,
  police_car: `${FLUENT_BASE}/Police%20car/3D/police_car_3d.png`,
  police_officer: `${FLUENT_BASE}/Police%20officer/Default/3D/police_officer_3d_default.png`,
  stop_hand: `${FLUENT_BASE}/Raised%20hand/Default/3D/raised_hand_3d_default.png`,
};

let vehOk = 0;
for (const [id, url] of Object.entries(VEHICLES)) {
  const resp = await fetch(url);
  if (!resp.ok) {
    console.log('VEH FAIL:', id, resp.status);
    continue;
  }
  const buf = Buffer.from(await resp.arrayBuffer());
  await sharp(buf)
    .resize(220, 220, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(vehDir, `${id}.png`));
  vehOk++;
}
console.log(`3D Vehicles downloaded: ${vehOk}/${Object.keys(VEHICLES).length}`);

// 3. Google Official Studio Animated Lottie Character Expressions (Apache 2.0)
// Expressive friendly character animations that run natively at 60 FPS via lottie-react-native!
const NOTO_LOTTIE = {
  happy: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f60a/lottie.json',       // Warm smiling blush
  excited: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f929/lottie.json',     // Star-struck excited
  thinking: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f914/lottie.json',    // Thinking hand on chin
  sad: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f97a/lottie.json',         // Encouraging pleading/sad
  cool: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f60e/lottie.json',        // Cool sunglasses
  celebrating: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f973/lottie.json', // Party celebration!
  fire: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f525/lottie.json',        // Animated streak fire!
  car: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f697/lottie.json',         // Animated red car!
  ambulance: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f691/lottie.json',   // Animated ambulance with siren!
  police_light: 'https://fonts.gstatic.com/s/e/notoemoji/latest/1f6a8/lottie.json',// Flashing siren light!
};

let lotOk = 0;
for (const [id, url] of Object.entries(NOTO_LOTTIE)) {
  const resp = await fetch(url);
  if (!resp.ok) {
    console.log('LOTTIE FAIL:', id, resp.status);
    continue;
  }
  const text = await resp.text();
  JSON.parse(text); // verify valid JSON
  fs.writeFileSync(path.join(lottieDir, `${id}.json`), text);
  lotOk++;
}
console.log(`Studio Lottie animations downloaded: ${lotOk}/${Object.keys(NOTO_LOTTIE).length}`);
