// Shared nav, canonical link and status pictures for the adjb.lol family of pages. Styled by
// omg.css next to it (https://term.adjb.lol/public/).
// scripts/build-omglol.mjs inlines it into each omg.lol page. The nav goes in as soon as <body>
// has its first element, before anything paints, so it never pushes the page down.
(() => {
	// href -> label. Kept free of `[[`, `]]` and `{word}` once minified: omg.lol and weblog.lol
	// treat those as their own tags inside the page (build-omglol.mjs checks).
	const links = {
		"https://adjb.lol/": "~/home",
		"https://adjb.weblog.lol/about": "about",
		"https://adjb.lol/now": "now",
		"https://notes.adjb.lol/": "notes",
		"https://adjb.status.lol/": "status",
		"https://adjb.weblog.lol/": "weblog",
		"https://adjb.some.pics/": "pics",
		"https://term.adjb.lol/": "term",
		"https://www.adamdjbrett.com/": "adamdjbrett.com",
	};
	// Other addresses that serve the same page
	const alias = {
		"www.adjb.lol": "adjb.lol",
		"adjb.omg.lol": "adjb.lol",
		"adjb.wordwrap.lol": "notes.adjb.lol",
	};
	const host = alias[location.hostname] || location.hostname;
	const withSlash = (path) => path.replace(/\/?$/, "/");

	// The longest matching link is the current one, so /now beats the home link.
	let current = "";
	for (const href of Object.keys(links)) {
		const url = new URL(href);
		if (url.hostname === host && withSlash(location.pathname).startsWith(withSlash(url.pathname)) && href.length > current.length) {
			current = href;
		}
	}

	const nav = document.createElement("nav");
	nav.className = "adjb-nav";
	nav.setAttribute("aria-label", "adjb sites");
	for (const [href, label] of Object.entries(links)) {
		const a = Object.assign(document.createElement("a"), { href, textContent: label });
		if (href === current) a.setAttribute("aria-current", "page");
		nav.append(a);
	}
	// A skip link has to stay the first thing a keyboard reaches; profile pages keep the nav in their card.
	const place = () => {
		const first = document.body?.firstElementChild;
		if (!first) return false;
		if (first.matches(".skip-link")) first.after(nav);
		else (first.matches("main.h-card") ? first : document.body).prepend(nav);
		return true;
	};
	if (!place()) {
		const watch = new MutationObserver(() => place() && watch.disconnect());
		watch.observe(document.documentElement, { childList: true, subtree: true });
	}

	// Once the whole page is parsed: a canonical link if the platform gave none, and fixes for
	// platform markup we cannot edit (the icon-only verified link on the profile, aria-hidden
	// heading permalinks on the weblog that still take focus, status images whose alt repeats
	// the status text).
	const fix = () => {
		if (!document.querySelector('link[rel="canonical"]')) {
			document.head.append(Object.assign(document.createElement("link"), { rel: "canonical", href: "https://" + host + location.pathname }));
		}
		document.querySelector("#verification:not([aria-label])")?.setAttribute("aria-label", "Verified omg.lol address");
		for (const a of document.querySelectorAll('a[aria-hidden="true"]')) a.tabIndex = -1;
		for (const img of document.querySelectorAll("a.card img[alt]")) {
			if (img.alt && img.closest(".box")?.textContent.includes(img.alt.replace(/…$/, "").trim())) img.alt = "";
		}
	};
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix);
	else fix();

	// /now embeds status.lol's script, which fills a global `current_status` div from an HTML string
	// with the latest status, pictures at full size (often a 1080px JPEG from cdn.some.pics). Catch
	// the string and build it in an inert <template>, asking cdn.some.pics (Bunny's optimizer) for a
	// WebP as wide as the column, so only that file is ever requested. JPEG and PNG only: resizing
	// could stop a GIF animating. If status.lol changes its script, this never runs and pictures
	// load at full size as before.
	Object.defineProperty(window, "current_status", {
		configurable: true,
		set(div) {
			delete window.current_status;
			window.current_status = div;
			const column = document.currentScript?.parentElement || document.documentElement;
			Object.defineProperty(div, "innerHTML", {
				set(html) {
					const t = document.createElement("template");
					t.innerHTML = html;
					// Steps of 160px, so the CDN keeps only a few sizes of each picture.
					const width = Math.ceil((column.clientWidth * devicePixelRatio) / 160) * 160;
					for (const img of t.content.querySelectorAll('img[src^="https://cdn.some.pics/"]')) {
						const src = img.getAttribute("src");
						if (width && /\.(jpe?g|png)$/i.test(src)) img.src = src + "?width=" + width + "&format=webp";
					}
					div.replaceChildren(t.content);
				},
			});
		},
	});

	// PT Mono's Latin Extended file (Ł, ā, ė…), added once the page has loaded so it never holds up
	// first paint. The browser only downloads it if the page has such characters.
	const latinExt = () =>
		document.fonts.add(
			new FontFace("PT Mono", 'url(https://fonts.gstatic.com/s/ptmono/v13/9oRONYoBnWILk-9AnCEzM-Py.woff2) format("woff2")', {
				display: "swap",
				unicodeRange: "U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
			}),
		);
	if (document.readyState === "complete") latinExt();
	else addEventListener("load", latinExt);
})();
