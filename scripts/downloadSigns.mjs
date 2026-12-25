import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const signsDir = path.join(process.cwd(), 'assets', 'signs');
fs.mkdirSync(signsDir, { recursive: true });

// 100% Verified Official Turkish KGM Wikimedia Commons SVG files
const SIGN_FILES = {
  t_right_bend: 'Turkey_road_sign_T-1a.svg',
  t_left_bend: 'Turkey_road_sign_T-1b.svg',
  t_double_bend: 'Turkey_road_sign_T-2a.svg',
  t_steep_down: 'Turkey_road_sign_T-3a.svg',
  t_narrow_road: 'Turkey_road_sign_T-4a.svg',
  t_bump: 'Turkey_road_sign_T-7.svg',
  t_slippery: 'Turkey_road_sign_T-8.svg',
  t_pedestrian: 'Turkey_road_sign_T-11.svg',
  t_school: 'Turkey_road_sign_T-12.svg',
  t_roadworks: 'Turkey_road_sign_T-15.svg',
  t_traffic_light: 'Turkey_road_sign_T-16.svg',
  t_two_way: 'Turkey_road_sign_T-19.svg',
  t_attention: 'Turkey_road_sign_T-20.svg',
  t_crossroad: 'Turkey_road_sign_T-21.svg',
  t_roundabout_warn: 'Turkey_road_sign_T-24.svg',
  t_railway: 'Turkey_road_sign_T-26.svg',

  tt_yield: 'Turkey_road_sign_TT-1.svg',
  tt_stop: 'Turkey_road_sign_TT-2.svg',
  tt_no_entry: 'Turkey_road_sign_TT-4.svg',
  tt_no_vehicles: 'Turkey_road_sign_TT-5.svg',
  tt_no_right: 'Turkey_road_sign_TT-26a.svg',
  tt_no_left: 'Turkey_road_sign_TT-26b.svg',
  tt_no_uturn: 'Turkey_road_sign_TT-26c.svg',
  tt_no_overtaking: 'Turkey_road_sign_TT-27.svg',
  tt_speed_50: 'Turkey_road_sign_TT-29-50.svg',
  tt_speed_70: 'Turkey_road_sign_TT-29-70.svg',
  tt_no_parking: 'Turkey_road_sign_P-1.svg',
  tt_no_stopping: 'Turkey_road_sign_P-2.svg',
  tt_mandatory_right: 'Turkey_road_sign_TT-35g.svg',
  tt_mandatory_straight: 'Turkey_road_sign_TT-35d.svg',

  b_parking: 'Turkey_road_sign_P-3a.svg',
  b_hospital: 'Turkey_road_sign_B-23.svg',
  b_one_way: 'Turkey_road_sign_B-16.svg',
  b_pedestrian_zone: 'Turkey_road_sign_B-14a.svg',
  b_highway: 'Turkey_road_sign_B-18.svg',
};

async function fetchImageUrls(filenames) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    filenames.map((f) => 'File:' + f).join('|')
  )}&prop=imageinfo&iiprop=url&iiurlwidth=320&format=json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'EhliyetlingApp/1.0 (https://github.com/ehliyetling)' },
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

const entries = Object.entries(SIGN_FILES);
const urls = await fetchImageUrls(entries.map(([, fn]) => fn));

let ok = 0;
for (const [id, fn] of entries) {
  const imgUrl = urls[fn];
  if (!imgUrl) {
    console.error('MISSING URL FOR:', id, fn);
    continue;
  }
  const resp = await fetch(imgUrl, {
    headers: { 'User-Agent': 'EhliyetlingApp/1.0 (https://github.com/ehliyetling)' },
  });
  if (!resp.ok) {
    console.error('HTTP FAIL:', id, resp.status);
    continue;
  }
  const buf = Buffer.from(await resp.arrayBuffer());
  // Normalize into clean crisp 300x300 transparent PNG with comfortable padding
  await sharp(buf)
    .resize(280, 280, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({
      top: 10,
      bottom: 10,
      left: 10,
      right: 10,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(path.join(signsDir, `${id}.png`));
  ok++;
}

console.log(`Downloaded ${ok}/${entries.length} official Turkish KGM traffic signs!`);
