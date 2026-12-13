/**
 * Dev-only: regenerate src/data/world-paths.json from Natural Earth via world-atlas.
 *
 *   node scripts/generate-world-paths.js
 *
 * Uses countries-50m, equirectangular projection, Antarctica cropped.
 * Requires Node 16+ for this script only — the Gatsby/Node 14 app ships the JSON.
 */

/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const { feature } = require('topojson-client');
const { presimplify, simplify, quantile } = require('topojson-simplify');
const { geoEquirectangular, geoPath, geoCentroid } = require('d3-geo');

const NUMERIC_TO_ALPHA2 = {
  '004': 'AF',
  '008': 'AL',
  '012': 'DZ',
  '020': 'AD',
  '024': 'AO',
  '028': 'AG',
  '032': 'AR',
  '051': 'AM',
  '036': 'AU',
  '040': 'AT',
  '031': 'AZ',
  '044': 'BS',
  '048': 'BH',
  '050': 'BD',
  '052': 'BB',
  112: 'BY',
  '056': 'BE',
  '084': 'BZ',
  204: 'BJ',
  '064': 'BT',
  '068': 'BO',
  '070': 'BA',
  '072': 'BW',
  '076': 'BR',
  '096': 'BN',
  100: 'BG',
  854: 'BF',
  108: 'BI',
  116: 'KH',
  120: 'CM',
  124: 'CA',
  132: 'CV',
  140: 'CF',
  148: 'TD',
  152: 'CL',
  156: 'CN',
  170: 'CO',
  174: 'KM',
  178: 'CG',
  180: 'CD',
  188: 'CR',
  384: 'CI',
  191: 'HR',
  192: 'CU',
  196: 'CY',
  203: 'CZ',
  208: 'DK',
  262: 'DJ',
  214: 'DO',
  218: 'EC',
  818: 'EG',
  222: 'SV',
  226: 'GQ',
  232: 'ER',
  233: 'EE',
  231: 'ET',
  242: 'FJ',
  246: 'FI',
  250: 'FR',
  266: 'GA',
  270: 'GM',
  268: 'GE',
  276: 'DE',
  288: 'GH',
  300: 'GR',
  320: 'GT',
  324: 'GN',
  624: 'GW',
  328: 'GY',
  332: 'HT',
  340: 'HN',
  348: 'HU',
  352: 'IS',
  356: 'IN',
  360: 'ID',
  364: 'IR',
  368: 'IQ',
  372: 'IE',
  376: 'IL',
  380: 'IT',
  388: 'JM',
  392: 'JP',
  400: 'JO',
  398: 'KZ',
  404: 'KE',
  408: 'KP',
  410: 'KR',
  414: 'KW',
  417: 'KG',
  418: 'LA',
  428: 'LV',
  422: 'LB',
  426: 'LS',
  430: 'LR',
  434: 'LY',
  440: 'LT',
  442: 'LU',
  807: 'MK',
  450: 'MG',
  454: 'MW',
  458: 'MY',
  462: 'MV',
  466: 'ML',
  470: 'MT',
  478: 'MR',
  480: 'MU',
  484: 'MX',
  498: 'MD',
  492: 'MC',
  496: 'MN',
  499: 'ME',
  504: 'MA',
  508: 'MZ',
  104: 'MM',
  516: 'NA',
  524: 'NP',
  528: 'NL',
  554: 'NZ',
  558: 'NI',
  562: 'NE',
  566: 'NG',
  578: 'NO',
  512: 'OM',
  586: 'PK',
  591: 'PA',
  598: 'PG',
  600: 'PY',
  604: 'PE',
  608: 'PH',
  616: 'PL',
  620: 'PT',
  634: 'QA',
  642: 'RO',
  643: 'RU',
  646: 'RW',
  682: 'SA',
  686: 'SN',
  688: 'RS',
  694: 'SL',
  702: 'SG',
  703: 'SK',
  705: 'SI',
  '090': 'SB',
  706: 'SO',
  710: 'ZA',
  728: 'SS',
  724: 'ES',
  144: 'LK',
  729: 'SD',
  740: 'SR',
  748: 'SZ',
  752: 'SE',
  756: 'CH',
  760: 'SY',
  158: 'TW',
  762: 'TJ',
  834: 'TZ',
  764: 'TH',
  626: 'TL',
  768: 'TG',
  780: 'TT',
  788: 'TN',
  792: 'TR',
  795: 'TM',
  800: 'UG',
  804: 'UA',
  784: 'AE',
  826: 'GB',
  840: 'US',
  858: 'UY',
  860: 'UZ',
  548: 'VU',
  862: 'VE',
  704: 'VN',
  887: 'YE',
  894: 'ZM',
  716: 'ZW',
  '010': 'AQ',
  304: 'GL',
  238: 'FK',
  540: 'NC',
  258: 'PF',
  732: 'EH',
  275: 'PS',
};

const WIDTH = 1000;
const HEIGHT = 480;
/** Countries smaller than this (projected path area) get a teal dot marker */
const SMALL_AREA = 40;

const topoPath = path.join(__dirname, '..', 'node_modules', 'world-atlas', 'countries-50m.json');
let topo = JSON.parse(fs.readFileSync(topoPath, 'utf8'));
// Mild simplify: keep coasts recognizable while staying well under ~150KB gzip
topo = presimplify(topo);
topo = simplify(topo, quantile(topo, 0.28));
const all = feature(topo, topo.objects.countries);

// Drop Antarctica for a flat, design-like crop
const countries = {
  type: 'FeatureCollection',
  features: all.features.filter(f => {
    const numeric = String(f.id).padStart(3, '0');
    return NUMERIC_TO_ALPHA2[numeric] !== 'AQ';
  }),
};

const projection = geoEquirectangular()
  .rotate([-10, 0])
  .fitExtent(
    [
      [4, 8],
      [WIDTH - 4, HEIGHT - 4],
    ],
    countries,
  );
const pathGen = geoPath(projection);

const out = {
  meta: {
    source: 'Natural Earth via world-atlas countries-50m',
    license: 'Public Domain (Natural Earth / world-atlas)',
    attribution: 'Made with Natural Earth.',
    projection: 'geoEquirectangular',
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    smallAreaThreshold: SMALL_AREA,
    generatedAt: new Date().toISOString(),
  },
  viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
  smallAreaThreshold: SMALL_AREA,
  countries: {},
};

let englishNames = null;
try {
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    englishNames = new Intl.DisplayNames(['en'], { type: 'region' });
  }
} catch (e) {
  englishNames = null;
}

function englishName(iso) {
  try {
    const n = englishNames && englishNames.of(iso);
    if (n) {return n;}
  } catch (e) {
    // fall through
  }
  return iso;
}

countries.features.forEach(f => {
  const numeric = String(f.id).padStart(3, '0');
  const iso = NUMERIC_TO_ALPHA2[numeric];
  if (!iso) {return;}
  const d = pathGen(f);
  if (!d) {return;}
  const [cx, cy] = projection(geoCentroid(f));
  const area = Math.abs(pathGen.area(f));
  out.countries[iso] = {
    d: d.replace(/(\d+\.\d{2})\d+/g, (_, a) => a),
    cx: Math.round(cx * 10) / 10,
    cy: Math.round(cy * 10) / 10,
    area: Math.round(area * 10) / 10,
    name: englishName(iso),
  };
});

// Singapore often vanishes even at 50m — synthetic hover target
if (!out.countries.SG || out.countries.SG.area < 1) {
  const [cx, cy] = projection([103.82, 1.35]);
  const s = 2.2;
  out.countries.SG = {
    d: `M${(cx - s).toFixed(2)},${cy.toFixed(2)}L${cx.toFixed(2)},${(cy - s).toFixed(2)}L${(
      cx + s
    ).toFixed(2)},${cy.toFixed(2)}L${cx.toFixed(2)},${(cy + s).toFixed(2)}Z`,
    cx: Math.round(cx * 10) / 10,
    cy: Math.round(cy * 10) / 10,
    area: 0.5,
    name: englishName('SG'),
    synthetic: true,
  };
}

const dest = path.join(__dirname, '..', 'src', 'data', 'world-paths.json');
fs.writeFileSync(dest, JSON.stringify(out));
const bytes = fs.statSync(dest).size;
const { execSync } = require('child_process');
const gz = execSync(`gzip -c "${dest}" | wc -c`).toString().trim();
console.log(`Wrote ${dest}`);
console.log(`Countries: ${Object.keys(out.countries).length}`);
console.log(`Raw: ${(bytes / 1024).toFixed(1)} KB  gzip: ${(Number(gz) / 1024).toFixed(1)} KB`);
['ES', 'PK', 'SA', 'QA', 'MY', 'SG', 'ID'].forEach(c => {
  const x = out.countries[c];
  console.log(c, x ? `area=${x.area} cx=${x.cx},${x.cy}` : 'MISSING');
});
