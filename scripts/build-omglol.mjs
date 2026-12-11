// Minify the shared omg.lol look (src/public/omg.css, src/public/omg.js, served from
// https://term.adjb.lol/public/) and write paste-ready copies of the omglol/ files with both
// inlined, so no omg.lol page waits on a render-blocking request. Run by `npm run build` and
// `npm start`; paste from omglol/dist/. term.adjb.lol inlines the same minified files.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { transform } from "esbuild";

const minify = async (code, loader) => (await transform(code, { loader, minify: true, target: "es2020" })).code.trim();

// omg.css loads PT Mono's Latin file from Google Fonts. The inlined copies embed that same file
// (omglol/pt-mono-latin.woff2), so text paints once, in its final font, with no download in the
// way; block is safe because a data: URI has nothing to wait for.
const ptMonoFace = /font-display: swap;\s*src: url\(https:\/\/fonts\.gstatic\.com\/s\/ptmono\/v13\/9oRONYoBnWILk-9AnC8zMw\.woff2\)/;
const omgCss = await readFile("src/public/omg.css", "utf8");
if (!ptMonoFace.test(omgCss)) throw new Error("omg.css: PT Mono Latin @font-face not found");
const ptMono = (await readFile("omglol/pt-mono-latin.woff2")).toString("base64");
const css = await minify(omgCss.replace(ptMonoFace, () => `font-display: block;\n\tsrc: url(data:font/woff2;base64,${ptMono})`), "css");
const js = await minify(await readFile("src/public/omg.js", "utf8"), "js");

// omg.lol turns {word} into an icon and weblog.lol turns [[...]] into a link, even inside
// <script> and <style>, so the inlined code must never contain either.
const platformSafe = (code, what) => {
	const hit = code.match(/\{[A-Za-z][\w-]*\}|\[\[|\]\]/);
	if (hit) throw new Error(`${what}: minified output contains "${hit[0]}", which omg.lol rewrites`);
	return code;
};
platformSafe(css, "omg.css");
platformSafe(js, "omg.js");
await writeFile("src/public/omg.min.css", `${css}\n`);
await writeFile("src/public/omg.min.js", `${js}\n`);

// Each source loads the look with these two tags; dist/ gets the files' contents instead.
// Pages whose body we write put the script tag at the top of <body>, so the nav is in place
// before first paint.
const cssTag = '<link rel="stylesheet" href="https://term.adjb.lol/public/omg.css">';
const jsTag = '<script src="https://term.adjb.lol/public/omg.js" defer></script>';
const cssInline = `<style>${css}</style>`;
const jsInline = `<script>${js}</script>`;

await mkdir("omglol/dist", { recursive: true });
for (const file of ["head.html", "profile.html", "weblog-post.html", "weblog-page.html", "pics-template.html"]) {
	const source = await readFile(`omglol/${file}`, "utf8");
	if (!source.includes(cssTag) || !source.includes(jsTag)) throw new Error(`omglol/${file}: omg.css/omg.js tags not found`);
	let out = source.replace(cssTag, () => cssInline).replace(jsTag, () => jsInline);
	// Minify the page's own <style> blocks too (the inlined one is already minified).
	for (const [block, body] of out.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
		if (body !== css) { const min = platformSafe(await minify(body, "css"), `omglol/${file} <style>`); out = out.replace(block, () => `<style>${min}</style>`); }
	}
	await writeFile(`omglol/dist/${file}`, out);
}
await writeFile("omglol/dist/status.css", `${await minify(await readFile("omglol/status.css", "utf8"), "css")}\n`);
console.log(`omglol: css ${css.length} B, js ${js.length} B inlined into omglol/dist/`);
