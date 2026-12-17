// One-off generator for src/static/world-dots.json (the dotted world map on /resume).
// Run: node scripts/generate-map-dots.mjs   (needs network once; the output is committed)
// Source: Natural Earth 110m admin-0 countries, public domain (naturalearthdata.com).
import { writeFileSync } from "node:fs";

const SRC = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson";
const STEP = 2.5; // degrees per dot
const LON0 = -170, LON1 = 180, LAT0 = 84, LAT1 = -56;

// Region id -> country codes (ADM0_A3). Must match src/lib/resumes.ts.
const REGIONS = {
	india: ["IND"],
	"us-canada": ["USA", "CAN"],
	"uk-ireland": ["GBR", "IRL", "AUS", "SGP"],
	dach: ["DEU", "AUT", "CHE"],
	gulf: ["ARE", "SAU", "QAT", "KWT", "OMN", "BHR"],
};
// Too small for the 110m data: put one dot at these lon/lat.
const MANUAL = { SGP: [103.8, 1.35], BHR: [50.55, 26.05] };

const geo = await (await fetch(SRC)).json();
const countries = geo.features
	.filter((f) => f.properties.ADM0_A3 !== "ATA")
	.map((f) => ({
		code: f.properties.ADM0_A3,
		polys: f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates,
	}));

const inRing = (x, y, ring) => {
	let inside = false;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const [xi, yi] = ring[i], [xj, yj] = ring[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
	}
	return inside;
};
const inCountry = (c, x, y) => c.polys.some((rings) => inRing(x, y, rings[0]) && !rings.slice(1).some((h) => inRing(x, y, h)));

const regionOf = (code) => Object.keys(REGIONS).find((r) => REGIONS[r].includes(code));
const cols = Math.round((LON1 - LON0) / STEP), rows = Math.round((LAT0 - LAT1) / STEP);
const cell = new Map(); // "col,row" -> region id or "land"

for (let r = 0; r < rows; r++)
	for (let c = 0; c < cols; c++) {
		const lon = LON0 + c * STEP, lat = LAT0 - r * STEP;
		const hit = countries.find((k) => inCountry(k, lon, lat));
		if (hit) cell.set(`${c},${r}`, regionOf(hit.code) ?? "land");
	}

const snap = ([lon, lat]) => [Math.round((lon - LON0) / STEP), Math.round((LAT0 - lat) / STEP)];
for (const [region, codes] of Object.entries(REGIONS))
	for (const code of codes) {
		const k = countries.find((x) => x.code === code);
		const has = k && [...cell].some(([key, v]) => v === region && inCountry(k, ...keyToLonLat(key)));
		if (has) continue;
		const point = MANUAL[code] ?? bboxCenter(k);
		const [c, r] = snap(point);
		cell.set(`${c},${r}`, region);
		console.log(`forced a dot for ${code} (${region})`);
	}

function keyToLonLat(key) {
	const [c, r] = key.split(",").map(Number);
	return [LON0 + c * STEP, LAT0 - r * STEP];
}
function bboxCenter(k) {
	const pts = k.polys.flatMap((p) => p[0]);
	const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
	return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

// One SVG path per group: a zero-length segment per dot, drawn as a dot with round line caps.
const path = (want) =>
	[...cell]
		.filter(([, v]) => v === want)
		.map(([key]) => `M${key.replace(",", " ")}h0`)
		.join("");

const out = { cols, rows, land: path("land"), regions: Object.fromEntries(Object.keys(REGIONS).map((r) => [r, path(r)])) };
writeFileSync(new URL("../src/static/world-dots.json", import.meta.url), JSON.stringify(out));
console.log(`${cols}x${rows} grid; land ${cell.size} dots; ` + Object.keys(REGIONS).map((r) => `${r}:${path(r).split("M").length - 1}`).join(" "));
