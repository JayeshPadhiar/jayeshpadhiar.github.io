// Builds the regional resumes in latex/templates/ into public/files/.
//
//   npm run resume            builds every region whose template exists
//   npm run resume -- us      builds one region (us, uk, india, dach, gulf)
//
// Run it whenever you change latex/content.tex or a template. It is not part of `npm run build`.
// For each region it compiles, then refuses to publish the PDF if any check fails:
//   - page count above the region's hard cap (warns above its target)
//   - a font that is not embedded or has no Unicode map (pdffonts)
//   - leftover "TODO" placeholders in the text
//   - garbage characters (ligature or private-use glyphs) in the extracted text
//   - name -> email -> first employer not in reading order, or content missing from the text layer
// A failed build leaves the existing PDF untouched.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const latexDir = join(root, "latex");
const publicDir = join(root, "public", "files");

// cap = hard limit (fails), target = ideal (warns if exceeded).
const REGIONS = {
	us: { label: "US / Canada", template: "templates/us.tex", out: "Jayesh_Padhiar_Resume_US-Canada.pdf", cap: 1, target: 1 },
	uk: { label: "UK / Ireland (also AU, SG)", template: "templates/uk.tex", out: "Jayesh_Padhiar_Resume_UK-Ireland.pdf", cap: 2, target: 2 },
	india: { label: "India", template: "templates/india.tex", out: "Jayesh_Padhiar_Resume_India.pdf", cap: 2, target: 1 },
	dach: { label: "Germany / DACH", template: "templates/dach.tex", out: "Jayesh_Padhiar_Resume_DACH.pdf", cap: 2, target: 2 },
	gulf: { label: "Gulf", template: "templates/gulf.tex", out: "Jayesh_Padhiar_Resume_Gulf.pdf", cap: 2, target: 2 },
};

// MacTeX/BasicTeX and TinyTeX tools, and Homebrew's poppler (pdftotext, pdfinfo, pdffonts).
const toolDirs = [
	"/Library/TeX/texbin",
	join(homedir(), "Library", "TinyTeX", "bin", "universal-darwin"),
	"/opt/homebrew/bin",
	"/usr/local/bin",
];
const env = { ...process.env, PATH: [process.env.PATH, ...toolDirs].filter(Boolean).join(delimiter) };

const run = (cmd, args, options = {}) => spawnSync(cmd, args, { env, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, ...options });

if (run("latexmk", ["-v"], { stdio: "ignore" }).error) {
	console.error(`
latexmk (TeX) was not found, so nothing was rebuilt. The existing PDFs are unchanged.

Install a TeX once. The simplest is a full install (about 5 GB, asks for your Mac password):

  brew install --cask mactex-no-gui

(A lighter TinyTeX setup is described in latex/README.md.) Then run \`npm run resume\` again.
No PATH setup is needed.
`);
	process.exit(1);
}
for (const tool of ["pdftotext", "pdfinfo", "pdffonts"]) {
	if (run(tool, ["-v"], { stdio: "ignore" }).error) {
		console.error(`\n${tool} was not found, and the text-layer checks need it. Install poppler once:\n\n  brew install poppler\n`);
		process.exit(1);
	}
}

// Pick the regions to build.
const requested = process.argv.slice(2).filter((arg) => arg !== "--");
const unknown = requested.filter((name) => !REGIONS[name]);
if (unknown.length) {
	console.error(`Unknown region: ${unknown.join(", ")}. Choose from: ${Object.keys(REGIONS).join(", ")}.`);
	process.exit(1);
}
const names = requested.length ? requested : Object.keys(REGIONS).filter((name) => existsSync(join(latexDir, REGIONS[name].template)));
const missingTemplates = names.filter((name) => !existsSync(join(latexDir, REGIONS[name].template)));
if (missingTemplates.length || names.length === 0) {
	console.error(`No template yet for: ${(missingTemplates.length ? missingTemplates : Object.keys(REGIONS)).join(", ")}.`);
	process.exit(1);
}

// Terms that must survive into the PDF's text layer, read from content.tex (comment lines ignored).
const unescape = (text) => text.replace(/\\&/g, "&").replace(/\\%/g, "%").replace(/\\ /g, " ").trim();
const content = readFileSync(join(latexDir, "content.tex"), "utf8")
	.split("\n")
	.filter((line) => !line.trim().startsWith("%"))
	.join("\n");
const defined = (macro) => unescape(content.match(new RegExp(`\\\\def\\\\${macro}\\{([^}]*)\\}`))?.[1] ?? "");
const identity = { name: defined("rName"), email: defined("rEmail"), phone: defined("rPhone") };
const employers = [...content.matchAll(/\\Job\{([^}]*)\}/g)].map((m) => unescape(m[1]));
const schools = [...content.matchAll(/\\Education\{([^}]*)\}/g)].map((m) => unescape(m[1]));
const skills = [...content.matchAll(/\\SkillGroup\{[^}]*\}\{([^}]*)\}/g)].flatMap((m) => m[1].split(",").map(unescape)).filter(Boolean);
const mustContain = [identity.name, identity.email, identity.phone, ...employers, ...schools, ...skills].filter(Boolean);

const GARBAGE = /[�-ﬀ-ﬆ]/;
// A term that wraps at its own hyphen ("Real-" / "time") is still present, so rejoin those.
const normalize = (text) => text.replace(/-\s+/g, "-").replace(/\s+/g, " ");

function check(region, pdf) {
	const problems = [];
	const warnings = [];

	const pages = Number(/^Pages:\s+(\d+)/m.exec(run("pdfinfo", [pdf]).stdout ?? "")?.[1]);
	if (!pages) problems.push("could not read the page count");
	else if (pages > region.cap) problems.push(`${pages} pages, but the cap for this region is ${region.cap}. Cut a lower-importance bullet or lower \\MaxImportance in the template.`);
	else if (pages > region.target) warnings.push(`${pages} pages; the target is ${region.target}`);

	for (const line of (run("pdffonts", [pdf]).stdout ?? "").split("\n").slice(2)) {
		const m = /\s(yes|no)\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+\s*$/.exec(line);
		if (!m) continue;
		const font = line.split(/\s+/)[0];
		if (m[1] === "no") problems.push(`font ${font} is not embedded`);
		if (m[3] === "no") problems.push(`font ${font} has no Unicode map, so its text will not extract`);
	}

	const raw = run("pdftotext", ["-raw", pdf, "-"]).stdout ?? "";
	const layout = run("pdftotext", ["-layout", pdf, "-"]).stdout ?? "";
	if (/TODO/.test(raw)) problems.push("a TODO placeholder is still in the text; fill it in content.tex");
	for (const [mode, text] of [["raw", raw], ["layout", layout]]) {
		if (GARBAGE.test(text)) problems.push(`garbage characters (ligature or private-use glyphs) in the ${mode} extraction`);
	}

	// Layout mode reads spaces from glyph positions; raw (stream-order) mode is stricter. If raw has fewer
	// words, the interword space is so narrow that some parsers will run words together (seen with Source Sans).
	const words = (text) => text.split(/\s+/).filter(Boolean).length;
	const merged = words(layout) - words(raw);
	if (merged > Math.max(2, words(layout) * 0.01)) {
		problems.push(`${merged} words run together in the stream-order text; the font's word space is too narrow, so change the font or its spacing`);
	}

	const flat = normalize(raw);
	const missing = [...new Set(mustContain)].filter((term) => !flat.includes(normalize(term)));
	if (missing.length) problems.push(`missing from the text layer: ${missing.join(", ")}`);

	const at = (term) => (term ? flat.indexOf(normalize(term)) : -1);
	const order = [identity.name, identity.email, employers[0]].map(at);
	// Only judge the order when all three were found; anything missing is already reported above.
	if (order.every((i) => i >= 0) && !(order[0] < order[1] && order[1] < order[2])) {
		problems.push("reading order is wrong: expected name, then email, then the first employer");
	}

	return { pages, problems, warnings, preview: raw.split("\n").filter(Boolean).slice(0, 6) };
}

let failed = false;
for (const name of names) {
	const region = REGIONS[name];
	console.log(`\n== ${region.label} (${name})`);
	const outDir = mkdtempSync(join(tmpdir(), `resume-${name}-`));
	// latexmk is chatty even with -quiet, so its output is shown only when the compile fails.
	const compile = run("latexmk", ["-pdf", "-quiet", "-interaction=nonstopmode", "-halt-on-error", `-outdir=${outDir}`, region.template], { cwd: latexDir });
	const built = join(outDir, `${name}.pdf`);

	if (compile.status !== 0 || !existsSync(built)) {
		console.error((compile.stdout ?? "").split("\n").slice(-30).join("\n"));
		console.error(`LaTeX failed, so ${region.out} was not rebuilt. The existing PDF is unchanged.\nLog: ${join(outDir, `${name}.log`)}`);
		failed = true;
		continue;
	}

	const result = check(region, built);
	for (const line of result.preview) console.log(`   | ${line}`);
	for (const warning of result.warnings) console.warn(`   warning: ${warning}`);
	if (result.problems.length) {
		for (const problem of result.problems) console.error(`   FAILED: ${problem}`);
		console.error(`   ${region.out} was not published; the existing PDF is unchanged.\n   Build kept for inspection: ${outDir}`);
		failed = true;
		continue;
	}

	copyFileSync(built, join(publicDir, region.out));
	rmSync(outDir, { recursive: true, force: true });
	console.log(`   OK: ${result.pages} page(s), text layer clean -> public/files/${region.out}`);
}

if (failed) process.exit(1);
console.log("\nDone. Commit the new PDFs together with your latex/ changes.");
