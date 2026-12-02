/***************************************************
    Good Apples Website 2.0
    01. Preloader
    02. Smooth scroll (ScrollSmoother)
    03. Fade-in animation
    04. Hero flipbook
    05. Hero parallax without the smoother
    06. Magic cursor
    07. Back to top
    08. Header reveal
    09. Menu
    10. (hero rotator, removed 18 Nov)
    11. Wordmark dock
    12. Project gallery video
    13. Service hover thumbs
****************************************************/

(function () {
    "use strict";

    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

    /*----------------------------------------*/
    /*  01. Preloader
    /*----------------------------------------*/
    // Joey, 18 Nov: "an apple being bitten into until its gone, then a smooth
    // way into the main page". Bites come off both sides until only the core
    // is left, the core drops away, and the black opens out from where the
    // apple was. The bites are the progress: the last one waits until the
    // hero can actually show. Everything else on the page keys off the
    // loader's `loaded` class (the wordmark dock waits for it).
    // Then: "use an actual real etched apple" (deep-etched, i.e. cut out: the
    // photo from the current site), and give each bite "some impactful subtle
    // shake, zoom, and alternate rotations" with "very subtle crumbs".
    (function splash() {
        const loader = document.getElementById("loader");
        if (!loader) return;
        const wrapper = loader.querySelector(".loader__wrapper");
        const svg = loader.querySelector(".ga-apple");
        const maskSkin = loader.querySelector("#ga_bites");
        const crumbs = loader.querySelector(".ga-crumbs");
        const photo = loader.querySelector(".ga-apple-photo");
        const NS = "http://www.w3.org/2000/svg";
        let finished = false;

        function done() {
            if (finished) return;
            finished = true;
            loader.classList.add("loaded");
            try { sessionStorage.setItem("ga-splash-seen", "1"); } catch (e) { /* private mode */ }
        }

        // Never leave anyone on a black screen, whatever happens below.
        setTimeout(done, 10000);

        if (!wrapper || !svg || !maskSkin || !window.gsap) { done(); return; }

        // Only the hero's first frame and the wordmark font gate the exit.
        // The flipbook already holds on frame one until the rest decode, and
        // waiting on all 16 frames (3.5 MB) kept phones on the splash for ages.
        function heroReady() {
            const first = document.querySelector(".ga-banner-frame");
            const img = new Promise(function (res) {
                if (!first || first.complete) return res();
                first.addEventListener("load", res, { once: true });
                first.addEventListener("error", res, { once: true });
            });
            const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
            const cap = new Promise(function (res) { setTimeout(res, 6000); });
            return Promise.race([Promise.all([img, fonts]), cap]);
        }

        // The apple photo itself (83 KB, preloaded in the head) has to be in
        // before the first bite, or the bites would land on nothing.
        function appleReady() {
            const src = photo && (photo.getAttribute("href") || photo.getAttributeNS("http://www.w3.org/1999/xlink", "href"));
            if (!src) return Promise.resolve();
            const im = new Image();
            im.src = src;
            const loaded = im.decode ? im.decode().catch(function () {}) : new Promise(function (res) { im.onload = im.onerror = res; });
            return Promise.race([loaded, new Promise(function (res) { setTimeout(res, 2500); })]);
        }

        // The black opens from the middle, so the hero shows through where the
        // apple was. The wordmark is handed in while the hole is still opening.
        function openUp() {
            const big = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) / 2) + 40;
            return gsap.timeline({ onComplete: done })
                .to(wrapper, { "--ga-hole": big + "px", duration: 0.95, ease: "power3.inOut" }, 0)
                .call(function () { loader.classList.add("loaded"); }, null, 0.6);
        }

        let seen = false;
        try { seen = sessionStorage.getItem("ga-splash-seen") === "1"; } catch (e) { /* private mode */ }
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reduced) {
            // no bites, no movement: a plain fade once the hero is ready
            gsap.set(svg, { opacity: 1, scale: 1 });
            heroReady().then(done);
            return;
        }

        if (seen) {
            // back on the home page in the same visit: skip the meal
            gsap.set(svg, { opacity: 0 });
            heroReady().then(openUp);
            return;
        }

        // Three big bites leave a proper apple core: the top with its stem
        // and leaf, the base, and a thin waist about 32 wide. A big chunk off
        // the right, then the left side down to the core, then the right.
        // Joey, 18 Nov: "the top and bottom and thin core of apple should be
        // left", "much thinner", then "drags on for too long. just go less
        // bites, and larger". Coordinates are in the SVG's 200 x 224 box,
        // measured off the photo's own outline (widest at y 112, x 3 to 196;
        // the leaf sits above y 42 between x 108 and 190, the stem at x 95).
        const CENTRE = { x: 100, y: 118 };
        // The right-hand bites sit low so they never reach the leaf: the last
        // one is centred at y 145 for exactly that.
        const BITES = [
            { cx: 222, cy: 128, r: 80 },
            { cx: -19, cy: 118, r: 104 },
            { cx: 219, cy: 145, r: 104 }
        ];
        // It starts small (section 05 of the CSS) and every chomp leaves it
        // this much bigger, with a punch on the way: about 2x by the last
        // bite, which is still smaller than the old starting size.
        const GROW = 1.26;
        const PUNCH = 1.12;

        // A bite edge, the way teeth actually leave it: a handful of wide,
        // shallow scoops of different sizes along the front of the bite, with
        // small sharp ridges where neighbouring scoops meet. (Joey, 18 Nov:
        // the old row of small round teeth looked "like repetitive cogs".)
        // Each scoop is a circle whose front sits on the bite's arc; together
        // with a fill circle behind them they make one solid shape, cut
        // straight out of the flat photo. Sizes, spacing and depth are
        // jittered per scoop and re-rolled every visit, so no two bites match.
        function biteShape(b, cx, cy, mask) {
            const g = document.createElementNS(NS, "g");
            function disc(x, y, r) {
                const c = document.createElementNS(NS, "circle");
                c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("r", r.toFixed(1));
                c.setAttribute("fill", "#000");
                g.appendChild(c);
            }
            const jitter = function (amount) { return (Math.random() - 0.5) * 2 * amount; };

            // everything behind the tooth line
            disc(cx, cy, b.r * 0.9);

            // scoops across the front of the bite, about 23 degrees apiece,
            // covering more arc than ever shows inside the apple so the edge
            // is scooped all the way to where the bite leaves the outline
            const toward = Math.atan2(CENTRE.y - cy, CENTRE.x - cx);
            const half = 1.35;
            let a = -half;
            while (a <= half) {
                const ang = toward + a;
                const rs = b.r * (0.4 + jitter(0.07));
                const front = b.r * (1 + jitter(0.018));
                disc(cx + Math.cos(ang) * (front - rs), cy + Math.sin(ang) * (front - rs), rs);
                a += 0.4 * (1 + jitter(0.28));
            }

            mask.appendChild(g);
            gsap.set(g, { scale: 0, svgOrigin: cx.toFixed(1) + " " + cy.toFixed(1) });
            return g;
        }

        function makeBite(b) {
            return biteShape(b, b.cx, b.cy, maskSkin);
        }

        // Very subtle crumbs: a few small specks of flesh, the odd fleck of
        // skin, flicked out from where the teeth went in.
        function spray(b) {
            const away = Math.atan2(b.cy - CENTRE.y, b.cx - CENTRE.x);
            const d = Math.hypot(CENTRE.x - b.cx, CENTRE.y - b.cy) || 1;
            const px = b.cx + ((CENTRE.x - b.cx) / d) * b.r * 0.92;
            const py = b.cy + ((CENTRE.y - b.cy) / d) * b.r * 0.92;
            const tl = gsap.timeline();
            const count = 6;
            for (let i = 0; i < count; i++) {
                const c = document.createElementNS(NS, "circle");
                c.setAttribute("cx", (px + (Math.random() - 0.5) * 10).toFixed(1));
                c.setAttribute("cy", (py + (Math.random() - 0.5) * 14).toFixed(1));
                c.setAttribute("r", (0.9 + Math.random() * 1.4).toFixed(1));
                if (i === 0) c.setAttribute("class", "is-skin");
                crumbs.appendChild(c);
                const a = away + (Math.random() - 0.5) * 1.4;
                const dist = 16 + Math.random() * 26;
                tl.fromTo(c, { opacity: 0.95 }, {
                    x: Math.cos(a) * dist,
                    y: Math.sin(a) * dist + 14 + Math.random() * 16,
                    opacity: 0,
                    duration: 0.45 + Math.random() * 0.2,
                    ease: "power2.out",
                    onComplete: function () { c.remove(); }
                }, 0);
            }
            return tl;
        }

        // One chomp. The bite snaps in, and the apple takes the hit: a punch
        // of zoom, a short shake, and a tilt away from the side that was
        // bitten, then an easy return. Joey: "rotate back and forth per bite,
        // not always by the same amount, a bit of asymmetry", and then "its
        // not meant to swing back past centre before settling". So each bite
        // is one tilt (a fresh random size) and one smooth return that never
        // crosses upright: it settles leaning slightly towards the side it
        // tilted to, by a different small amount each time. As the bites swap
        // sides the tilts alternate, which gives the back and forth. It also
        // settles at its new, bigger size (level), so it grows bite by bite.
        const between = function (a, b) { return a + Math.random() * (b - a); };
        function chomp(b, bite, level) {
            const away = b.cx > CENTRE.x ? -1 : 1;
            const tilt = away * between(5.5, 10);
            const rest = away * between(0.3, 2.4);
            const shake = [between(2.2, 4.4), between(1.4, 3.4), between(0.5, 1.6)];
            return gsap.timeline()
                // a bite never overshoots: on the big ones a springy ease made
                // the apple look as if it grew back after each bite
                .to(bite, { scale: 1, duration: 0.2, ease: "power3.out" }, 0)
                .fromTo(svg, { scale: level * PUNCH }, { scale: level, duration: 0.62, ease: "elastic.out(1, 0.45)", overwrite: "auto" }, 0)
                .to(svg, {
                    keyframes: [
                        { rotation: tilt, duration: 0.12, ease: "power3.out" },
                        { rotation: rest, duration: 0.6, ease: "power2.out" }
                    ],
                    overwrite: "auto"
                }, 0)
                .to(svg, { keyframes: { x: [0, -away * shake[0], away * shake[1], -away * shake[2], 0] }, duration: 0.32, ease: "none", overwrite: "auto" }, 0)
                .add(spray(b), 0.04);
        }

        const bites = BITES.map(makeBite);
        const last = BITES.length - 1;
        const STEP = 0.6;   // between bites
        const FIRST = 0.55; // after the apple lands
        const level = function (i) { return Math.pow(GROW, i + 1); };

        appleReady().then(function () {
            const meal = gsap.timeline();
            meal.to(svg, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)", transformOrigin: "50% 55%" }, 0);
            for (let i = 0; i < last; i++) meal.add(chomp(BITES[i], bites[i], level(i)), FIRST + i * STEP);

            // The last bite is due one beat after the one before it. Waiting
            // for the whole timeline would also wait for the crumbs to land,
            // which left the core sitting there doing nothing.
            const mealDone = new Promise(function (res) { meal.call(res, null, FIRST + last * STEP); });

            Promise.all([mealDone, heroReady()]).then(function () {
                const drop = Math.round(window.innerHeight * 0.55);
                gsap.timeline()
                    .add(chomp(BITES[last], bites[last], level(last)), 0)
                    // core left, a beat, then it drops away
                    // it falls the way it is leaning, rather than swinging
                    // back across upright to fall the other way
                    .to(svg, { y: drop, rotation: function () { return gsap.getProperty(svg, "rotation") < 0 ? -16 : 16; }, duration: 0.7, ease: "power2.in", overwrite: "auto" }, 0.4)
                    .to(svg, { opacity: 0, duration: 0.25, ease: "none" }, 0.85)
                    .add(openUp(), 0.6);
            });
        });
    })();

    /*----------------------------------------*/
    /*  02. Smooth scroll (pointer devices only)
    /*----------------------------------------*/
    // ScrollSmoother drives scrolling with a CSS transform on #smooth-content.
    // On touch devices that fights the platform's own scrolling and leaves
    // anything position-dependent (lazy loading, scroll triggers) reading
    // stale geometry, so phones and tablets get native scrolling instead.
    const useSmoother = window.matchMedia("(min-width: 1200px) and (pointer: fine)").matches;

    if (useSmoother && document.querySelector("#smooth-wrapper") && document.querySelector("#smooth-content")) {
        ScrollSmoother.create({
            smooth: 1.35,
            effects: true,
            ignoreMobileResize: true
        });
    }

    /*----------------------------------------*/
    /*  03. Fade-in animation
    /*----------------------------------------*/
    // The reveal is a plain CSS transition toggled by a class, not a GSAP
    // tween. GSAP runs on requestAnimationFrame, so a throttled frame loop
    // (backgrounded tab, low power mode) can leave an element stuck at
    // opacity 0 with no way back. A CSS transition cannot fail that way.
    //
    // The hidden state also only applies once JS has marked the document, so
    // if any of this breaks the page simply renders fully visible.
    (function fadeIns() {
        // Tells the inline head failsafe that a current main.js is in charge,
        // so it leaves the hidden state alone.
        window.gaFadesReady = true;

        let pending = Array.prototype.slice.call(document.querySelectorAll(".px-fade-anim"));
        if (!pending.length) return;

        // Text blocks reveal line by line instead of fading (section 18 of
        // the CSS). Every word is wrapped in a mask (.ga-w) around a mover
        // (.ga-wi); the words are then grouped into lines by where they sit,
        // and each line gets a delay a beat after the one above. Splitting
        // into word masks rather than rebuilding lines keeps links, <br>s and
        // centred text intact, and on a resize only the delays change.
        // Image blocks are left on the fade.
        const NOT_TEXT = ".ga-work-item, .ga-g, .ga-case-shot";
        const textBlocks = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? [] :
            pending.filter(function (el) { return !el.matches(NOT_TEXT) && el.textContent.trim(); });

        function splitWords(root) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
            const nodes = [];
            while (walker.nextNode()) {
                const n = walker.currentNode;
                if (n.nodeValue.trim() && !n.parentElement.closest(".ga-w, svg, script, style")) nodes.push(n);
            }
            nodes.forEach(function (node) {
                const frag = document.createDocumentFragment();
                node.nodeValue.split(/(\s+)/).forEach(function (part) {
                    if (!part) return;
                    if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
                    const w = document.createElement("span");
                    w.className = "ga-w";
                    const i = document.createElement("span");
                    i.className = "ga-wi";
                    i.textContent = part;
                    w.appendChild(i);
                    frag.appendChild(w);
                });
                node.parentNode.replaceChild(frag, node);
            });
        }

        function lineDelays(block) {
            const base = parseFloat(block.getAttribute("data-delay")) || 0;
            let line = -1, lastTop = null;
            block.querySelectorAll(".ga-w").forEach(function (w) {
                const top = w.getBoundingClientRect().top;
                if (lastTop === null || Math.abs(top - lastTop) > 4) { line++; lastTop = top; }
                w.firstChild.style.setProperty("--d", (base + Math.min(line, 14) * 0.075).toFixed(3) + "s");
            });
        }

        textBlocks.forEach(function (block) {
            splitWords(block);
            // the block itself no longer fades, so its own delay moves onto
            // the words (lineDelays) instead of the container
            block.classList.add("ga-lines");
        });
        function allDelays() { textBlocks.forEach(lineDelays); }
        allDelays();
        // line breaks only settle once the web fonts are in
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(allDelays);
        let delayTimer = null;
        window.addEventListener("resize", function () {
            clearTimeout(delayTimer);
            delayTimer = setTimeout(allDelays, 200);
        });

        function showAllNow() {
            document.documentElement.classList.remove("ga-fades");
            pending = [];
            window.removeEventListener("scroll", sweep);
            window.removeEventListener("resize", sweep);
            if (window.gsap && gsap.ticker) gsap.ticker.remove(sweep);
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            showAllNow();
            return;
        }

        pending.forEach(function (item) {
            if (item.classList.contains("ga-lines")) return;
            const delay = parseFloat(item.getAttribute("data-delay"));
            if (delay) item.style.transitionDelay = delay + "s";
        });

        function sweep() {
            if (!pending.length) return;
            const fold = window.innerHeight * 0.92;
            pending = pending.filter(function (item) {
                // top < fold catches both "just entered" and "already scrolled
                // past", so a fast flick cannot skip anything
                if (item.getBoundingClientRect().top < fold) {
                    item.classList.add("is-in");
                    return false;
                }
                return true;
            });
            if (!pending.length) {
                window.removeEventListener("scroll", sweep);
                window.removeEventListener("resize", sweep);
                if (window.gsap && gsap.ticker) gsap.ticker.remove(sweep);
            }
        }

        // Two drivers, because neither covers both cases on its own.
        // ScrollSmoother hijacks scrolling and drives it from GSAP's ticker, so
        // the window fires no scroll events while it is running and a
        // scroll-only sweep would stall after the first screen. The ticker
        // covers that; the scroll listener covers phones, where the smoother is
        // off. Both call the same idempotent sweep and both detach once the
        // pending list is empty, so nothing runs for the rest of the visit.
        window.addEventListener("scroll", sweep, { passive: true });
        window.addEventListener("resize", sweep);
        if (window.gsap && gsap.ticker) gsap.ticker.add(sweep);
        sweep();

        window.addEventListener("load", function () {
            sweep();
            setTimeout(sweep, 300);
        });

        // Hard backstop. Whatever happens, nothing stays invisible: if anything
        // is still waiting well after load, drop the hidden state altogether.
        setTimeout(function () {
            if (pending.length) {
                const fold = window.innerHeight;
                const offscreen = pending.filter(function (item) {
                    return item.getBoundingClientRect().top >= fold;
                });
                if (offscreen.length !== pending.length) showAllNow();
            }
        }, 6000);
    })();

    // Fonts and images settling after first paint shift the layout, which
    // leaves every ScrollTrigger pointing at a stale scroll position.
    window.addEventListener("load", function () {
        ScrollTrigger.refresh();
    });

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            ScrollTrigger.refresh();
        });
    }

    // Without the smoother the banner gets no data-speed parallax, which is
    // fine: its frame box is taller than the band at every breakpoint, so it
    // still fills correctly, just without the drift.

    /*----------------------------------------*/
    /*  04. Hero flipbook, GIF-style frame cycle
    /*----------------------------------------*/
    (function bannerFlipbook() {
        // Pace. It read fine at 175 as a mid-page band, but the hero fills the
        // whole screen now, so the same rate felt frantic. 220 was still "too
        // fast" (Joey, 1 Dec 2026), so each frame held twice as long; 450 was still too fast for Martin
        // (2 Dec 2026), so twice again.
        const FRAME_MS = 900;

        const wrap = document.querySelector(".ga-banner-frames");
        if (!wrap) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const frames = Array.from(wrap.querySelectorAll(".ga-banner-frame"));
        if (frames.length < 2) return;

        let index = 0;
        let timer = null;
        let inView = false;

        function step() {
            frames[index].classList.remove("is-active");
            index = (index + 1) % frames.length;
            frames[index].classList.add("is-active");
        }

        function start() {
            if (timer === null) timer = setInterval(step, FRAME_MS);
        }

        function stop() {
            if (timer !== null) {
                clearInterval(timer);
                timer = null;
            }
        }

        // Hold until every frame has decoded, otherwise the first pass through
        // the loop stutters while the later images are still downloading
        Promise.all(frames.map(function (img) {
            if (img.complete) return Promise.resolve();
            return new Promise(function (res) {
                img.addEventListener("load", res, { once: true });
                img.addEventListener("error", res, { once: true });
                // never let a stalled frame hold the whole cycle hostage
                setTimeout(res, 8000);
            });
        })).then(function () {
            // only run while the band is actually on screen
            if ("IntersectionObserver" in window) {
                new IntersectionObserver(function (entries) {
                    inView = entries[0].isIntersecting;
                    inView ? start() : stop();
                }, { rootMargin: "200px 0px" }).observe(wrap);
            } else {
                inView = true;
                start();
            }
        });

        // pause in a background tab, and pick up again on return (it used to stay frozen until you scrolled)
        document.addEventListener("visibilitychange", function () {
            if (document.hidden) stop();
            else if (inView) start();
        });
    })();

    /*----------------------------------------*/
    /*  05. Hero parallax without the smoother
    /*----------------------------------------*/
    // ScrollSmoother's data-speed only exists where the smoother runs, which is
    // pointer devices. Everywhere else the band would sit flat, so the drift is
    // done here instead. It stays inside the frame box's overhang, so the band
    // is always covered no matter where the drift sits.
    if (!useSmoother) {
        (function bannerDrift() {
            const band = document.querySelector(".ga-banner-img");
            const frames = document.querySelector(".ga-banner-frames");
            if (!band || !frames) return;

            function update() {
                const r = band.getBoundingClientRect();
                if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
                const slack = (frames.offsetHeight - band.offsetHeight) / 2;
                if (slack <= 0) return;
                // -1 once the band has passed above, +1 while still below
                const progress = ((r.top + r.height / 2) - window.innerHeight / 2) /
                    ((window.innerHeight + r.height) / 2);
                const clamped = Math.max(-1, Math.min(1, progress));
                frames.style.transform = "translate3d(0," + (-clamped * slack).toFixed(1) + "px,0)";
            }

            window.addEventListener("scroll", update, { passive: true });
            window.addEventListener("resize", update);
            window.addEventListener("load", update);
            update();
        })();
    }

    /*----------------------------------------*/
    /*  06. Magic cursor
    /*----------------------------------------*/
    (function magicCursor() {
        if (!document.body.classList.contains("tp-magic-cursor")) return;

        const ball = document.getElementById("ball");
        if (!ball) return;

        const mouse = { x: 0, y: 0 };
        const pos = { x: 0, y: 0 };
        const ratio = 0.15;
        let active = false;

        const ballWidth = 14;
        const ballHeight = 14;
        const ballScale = 1;
        const ballOpacity = 1;
        const ballBorderWidth = 1;

        gsap.set(ball, {
            xPercent: -50,
            yPercent: -50,
            width: ballWidth,
            height: ballHeight,
            borderWidth: ballBorderWidth,
            opacity: ballOpacity
        });

        document.addEventListener("mousemove", function (e) {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        gsap.ticker.add(function () {
            if (active) return;
            pos.x += (mouse.x - pos.x) * ratio;
            pos.y += (mouse.y - pos.y) * ratio;
            gsap.set(ball, { x: pos.x, y: pos.y });
        });

        // Hide on hover over links and buttons
        document.querySelectorAll("a, button").forEach(function (el) {
            if (el.classList.contains("cursor-hide")) return;
            el.addEventListener("mouseenter", function () {
                gsap.to(ball, { duration: 0.3, scale: 0, opacity: 0 });
            });
            el.addEventListener("mouseleave", function () {
                gsap.to(ball, { duration: 0.3, scale: ballScale, opacity: ballOpacity });
            });
        });

        document.addEventListener("mouseleave", function () {
            gsap.to("#magic-cursor", { duration: 0.3, autoAlpha: 0 });
        });

        document.addEventListener("mouseenter", function () {
            gsap.to("#magic-cursor", { duration: 0.3, autoAlpha: 1 });
        });

        document.addEventListener("mousemove", function () {
            gsap.to("#magic-cursor", { duration: 0.3, autoAlpha: 1 });
        });
    })();

    /*----------------------------------------*/
    /*  07. Back to top
    /*----------------------------------------*/
    const backToTopWrapper = document.querySelector(".back-to-top-wrapper");
    const backToTopBtn = document.getElementById("back_to_top");

    if (backToTopWrapper && backToTopBtn) {
        ScrollTrigger.create({
            start: "top -200",
            end: 99999,
            onUpdate: function (self) {
                backToTopWrapper.classList.toggle("back-to-top-btn-show", self.scroll() > 200);
            }
        });

        backToTopBtn.addEventListener("click", function () {
            const smoother = ScrollSmoother.get();
            if (smoother) smoother.scrollTo(0, true);
            else window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    /*----------------------------------------*/
    /*  08. Header reveal
    /*----------------------------------------*/
    (function headerReveal() {
        const header = document.querySelector(".px-header-2-area.header-fixed");
        if (!header) return;

        // On the home page the header's first screen is now the full bleed
        // hero, which is dark, so the black wordmark disappears into it. While
        // the header is still over the hero it inverts to cream; the moment it
        // picks up its own cream band it goes back to black.
        const heroEl = document.querySelector(".ga-hero");
        const overDark = !!heroEl;
        if (overDark) header.classList.add("over-hero");

        // Three states, and only one change at a time (Joey, 18 Nov: the
        // sticky header "seems a bit glitchy" - it used to show its cream
        // band, swap the logo to black and drop its padding all at once, with
        // the ticker visible underneath, then slide away a moment later):
        //   1. at the top, or while the hero is still under it (or the hero
        //      wordmark is still flying in, section 11): transparent, cream
        //      logo, never hidden;
        //   2. past that and scrolling down: it slides away, looking exactly
        //      as it did, and only takes its cream band once it is off screen;
        //   3. scrolling back up: it returns already on its band, black logo.
        // It reads the hero's real position on screen every frame (GSAP's
        // ticker), so it cannot lag behind ScrollSmoother's easing the way a
        // scroll event can.
        const BAND = 140;           // a little more than the header itself, so it starts tucking away just before the ticker reaches it
        let over = true, lastY = window.scrollY, dir = 0, bandTimer = null;

        function setOver() {
            clearTimeout(bandTimer);
            header.classList.remove("is-stuck", "is-hidden");
            if (overDark) header.classList.add("over-hero");
        }

        function update() {
            const y = window.scrollY;
            if (Math.abs(y - lastY) > 4) { dir = y > lastY ? 1 : -1; lastY = y; }

            if (heroEl) {
                // a few px of hysteresis so it cannot flicker at the edge
                const bottom = heroEl.getBoundingClientRect().bottom;
                over = over ? bottom > BAND - 4 : bottom > BAND + 4;
            } else {
                over = false;
            }
            if (header.classList.contains("logo-pending") || over || y < 60) {
                if (!header.classList.contains("over-hero") || header.classList.contains("is-stuck") || header.classList.contains("is-hidden")) setOver();
                return;
            }

            if (dir > 0) {
                if (!header.classList.contains("is-hidden")) {
                    header.classList.add("is-hidden");
                    // swap to the band only once it has slid out of view
                    clearTimeout(bandTimer);
                    bandTimer = setTimeout(function () {
                        if (header.classList.contains("is-hidden")) {
                            header.classList.remove("over-hero");
                            header.classList.add("is-stuck");
                        }
                    }, 460);
                }
            } else if (dir < 0) {
                if (header.classList.contains("is-hidden") || !header.classList.contains("is-stuck")) {
                    clearTimeout(bandTimer);
                    header.classList.remove("over-hero");
                    header.classList.add("is-stuck");
                    header.classList.remove("is-hidden");
                }
            }
        }

        if (window.gsap && gsap.ticker) gsap.ticker.add(update);
        window.addEventListener("scroll", update, { passive: true });
        update();
    })();

    /*----------------------------------------*/
    /*  09. Menu
    /*----------------------------------------*/
    (function menu() {
        const btn = document.getElementById("hamburger-open-btn");
        const panel = document.getElementById("ga_menu");
        const header = document.querySelector(".px-header-2-area.header-fixed");
        if (!btn || !panel) return;

        let open = false;

        function setOpen(next) {
            if (next === open) return;
            open = next;

            panel.classList.toggle("is-open", open);
            panel.setAttribute("aria-hidden", open ? "false" : "true");
            btn.classList.toggle("active", open);
            btn.setAttribute("aria-expanded", open ? "true" : "false");
            if (header) header.classList.toggle("menu-open", open);

            // Freeze the page underneath. With ScrollSmoother running the body
            // does not scroll at all, so pausing the smoother is what actually
            // stops it; without it, the body does, so lock that instead.
            const smoother = window.ScrollSmoother && ScrollSmoother.get();
            if (smoother) smoother.paused(open);
            else document.body.style.overflow = open ? "hidden" : "";
        }

        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", "ga_menu");

        btn.addEventListener("click", function () {
            setOpen(!open);
        });

        // Closing on link click matters for the in-page anchors, where nothing
        // navigates and the panel would otherwise stay over the section.
        panel.addEventListener("click", function (e) {
            if (e.target.closest("a")) setOpen(false);
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && open) {
                setOpen(false);
                btn.focus();
            }
        });
    })();

    /*----------------------------------------*/
    /*  10. (hero rotator, removed 18 Nov)
    /*----------------------------------------*/
    // Removed 18 Nov with the rest of the hero furniture (bar, tagline,
    // rotating line). The hero is now just the gif and the logo.

    /*----------------------------------------*/
    /*  11. Wordmark dock
    /*----------------------------------------*/
    (function wordmarkDock() {
        const dock = document.getElementById("ga_wordmark");
        const hero = document.querySelector(".ga-hero");
        const header = document.querySelector(".px-header-2-area.header-fixed");
        if (!dock || !hero || !header) return;

        const stage = dock.querySelector(".ga-wm-stage");
        const meta = hero.querySelector(".ga-hero-meta");
        const navLogo = header.querySelector(".ga-logo");
        if (!stage || !navLogo) return;

        // The header owns the slot the wordmark is flying into, so until the
        // handover its own logo stays hidden and the two never both show.
        header.classList.add("logo-pending");

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Reveal once the splash is out of the way. The preloader marks itself
        // loaded; if there is no preloader on the page, go straight away.
        const loader = document.getElementById("loader");
        function reveal() {
            dock.classList.add("is-revealed");
            if (meta) meta.classList.add("is-revealed");
        }
        if (!loader || loader.classList.contains("loaded")) {
            reveal();
        } else {
            new MutationObserver(function (m, obs) {
                if (loader.classList.contains("loaded")) { reveal(); obs.disconnect(); }
            }).observe(loader, { attributes: true, attributeFilter: ["class"] });
            // belt and braces: never leave the hero wordless if the splash stalls
            setTimeout(reveal, 10500);
        }

        // The hero lockup and the header logo are the same shape in em, so the
        // flight is one scale + translate from corner to corner. The target is
        // the logo as it sits while the header is still over the hero (not
        // stuck, not hidden), because section 08 holds it there until the hero
        // has gone, so that is where the hand-over happens. The header's
        // padding is transitioned, so transitions are off while measuring.
        function measure() {
            gsap.set(stage, { clearProps: "transform" });

            const wasStuck = header.classList.contains("is-stuck");
            const wasHidden = header.classList.contains("is-hidden");
            const prevTransition = header.style.transition;
            header.style.transition = "none";
            header.classList.remove("is-stuck", "is-hidden");
            void header.offsetHeight;

            const t = navLogo.getBoundingClientRect();

            if (wasStuck) header.classList.add("is-stuck");
            if (wasHidden) header.classList.add("is-hidden");
            void header.offsetHeight;
            header.style.transition = prevTransition;

            const s = stage.getBoundingClientRect();
            if (!s.width || !t.width) return null;
            return { x: t.left - s.left, y: t.top - s.top, scale: t.width / s.width };
        }

        if (reduced) {
            // No flight: hand straight over so the page still has exactly one
            // wordmark at any moment.
            ScrollTrigger.create({
                trigger: hero,
                start: "bottom 80%",
                onEnter: function () {
                    dock.classList.add("is-docked");
                    header.classList.remove("logo-pending");
                },
                onLeaveBack: function () {
                    dock.classList.remove("is-docked");
                    header.classList.add("logo-pending");
                }
            });
            return;
        }

        let tl;

        function build() {
            const d = measure();
            if (!d) return;

            if (tl) tl.scrollTrigger && tl.scrollTrigger.kill();
            if (tl) tl.kill();
            if (meta) gsap.set(meta, { clearProps: "opacity" });

            tl = gsap.timeline({
                scrollTrigger: {
                    trigger: hero,
                    start: "top top",
                    // parked a little before the hero clears, while the header
                    // is still transparent over it
                    end: "bottom 22%",
                    scrub: 0.6,
                    invalidateOnRefresh: true,
                    onUpdate: function (self) {
                        const done = self.progress > 0.985;
                        dock.classList.toggle("is-docked", done);
                        header.classList.toggle("logo-pending", !done);
                    }
                }
            });

            // Eased out, so it lifts off the bottom straight away (it never
            // sits over the ticker or the cream section rising underneath) and
            // settles gently into the slot.
            tl.to(stage, { x: d.x, y: d.y, scale: d.scale, ease: "power1.out", duration: 1 }, 0);

            // The context block scrolls up with the hero, so it has to be gone
            // before it reaches the header, or it slides under the menu
            // button. Below xl it sits right above the logo, in its flight
            // path, so it goes over the first ~30px of scroll. On a desktop it
            // sits bottom right, clear of the logo, and fades through the
            // middle of the flight, while it is still well down the screen.
            // (This fades the block; the entrance runs on its spans, so the
            // two never fight over the same opacity.)
            if (meta) {
                const narrow = window.matchMedia("(max-width: 1199px)").matches;
                tl.fromTo(meta, { opacity: 1 }, { opacity: 0, duration: narrow ? 0.05 : 0.2, ease: "none" }, narrow ? 0 : 0.5);
            }
        }

        // Fonts change the measured widths, so wait for them before measuring.
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(build);
        } else {
            build();
        }

        ScrollTrigger.addEventListener("refreshInit", function () {
            gsap.set(stage, { clearProps: "transform" });
        });

        let resizeTimer = null;
        window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(build, 180);
        });
    })();

    /*----------------------------------------*/
    /*  12. Project gallery video
    /*----------------------------------------*/
    // Gallery videos (site scroll-throughs, film loops) load nothing until
    // they come near the screen, play only while on it, and pause when they
    // leave. Reduced motion gets the poster and the player controls instead.
    (function galleryVideo() {
        const vids = Array.from(document.querySelectorAll(".ga-g-video"));
        if (!vids.length) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            vids.forEach(function (v) { v.controls = true; });
            return;
        }
        if (!("IntersectionObserver" in window)) {
            vids.forEach(function (v) { v.autoplay = true; v.play().catch(function () {}); });
            return;
        }
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                const v = e.target;
                if (e.isIntersecting) {
                    if (v.preload === "none") v.preload = "auto";
                    v.play().catch(function () {});
                } else {
                    v.pause();
                }
            });
        }, { threshold: 0.2 });
        vids.forEach(function (v) { io.observe(v); });
    })();

    /*----------------------------------------*/
    /*  14. Work card videos
    /*----------------------------------------*/
    // Joey, 24 Nov: ICONIC's logo animation plays on rollover, Pharmacy
    // Guild runs a square cut of the animation from a clean first frame, and
    // Fjord's tee mockups flip like a gif. "hover" cards play while the
    // pointer is on them (and while in view on touch screens, which can't
    // hover); "auto" cards play whenever they are on screen. The still image
    // underneath is the poster, so nothing changes until a frame is ready.
    (function workVideos() {
        const vids = Array.from(document.querySelectorAll(".ga-work-video"));
        if (!vids.length) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) return;
        const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

        function play(v) {
            v.preload = "auto";
            const p = v.play();
            if (p && p.catch) p.catch(function () {});
        }
        function stop(v, rewind) {
            v.pause();
            v.classList.remove("is-playing");
            if (rewind) { try { v.currentTime = 0; } catch (e) {} }
        }
        vids.forEach(function (v) {
            // only show the video once it is really moving, never a blank box
            v.addEventListener("playing", function () { v.classList.add("is-playing"); });
        });

        vids.filter(function (v) { return v.dataset.play === "hover" && canHover; }).forEach(function (v) {
            const card = v.closest(".ga-work-item");
            if (!card) return;
            card.addEventListener("mouseenter", function () { play(v); });
            card.addEventListener("mouseleave", function () { stop(v, true); });
        });

        const inView = vids.filter(function (v) { return v.dataset.play === "auto" || !canHover; });
        if (!inView.length || !("IntersectionObserver" in window)) return;
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) play(e.target); else stop(e.target, false);
            });
        }, { threshold: 0.6 });
        inView.forEach(function (v) { io.observe(v); });
    })();

    /*----------------------------------------*/
    /*  15. Fit text
    /*----------------------------------------*/
    // Each .ga-fit line is sized so its text fills the parent's width exactly
    // (the footer's big line). Measured with a Range so the block's own width
    // never skews it; re-run once the fonts land and on resize.
    (function fitText() {
        const lines = Array.from(document.querySelectorAll(".ga-fit"));
        if (!lines.length) return;
        function fit() {
            lines.forEach(function (el) {
                const box = el.parentElement;
                const cs = getComputedStyle(box);
                const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
                if (!avail) return;
                el.style.fontSize = "100px";
                const r = document.createRange();
                r.selectNodeContents(el);
                const w = r.getBoundingClientRect().width;
                if (!w) return;
                let size = 100 * avail / w * 0.995;
                // data-fit-max caps it at that share of the window height (short names)
                const cap = parseFloat(el.getAttribute("data-fit-max"));
                if (cap) size = Math.min(size, cap * window.innerHeight);
                el.style.fontSize = size.toFixed(2) + "px";
            });
            if (window.ScrollTrigger) ScrollTrigger.refresh();
        }
        fit();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
        let t = null;
        window.addEventListener("resize", function () {
            clearTimeout(t);
            t = setTimeout(fit, 150);
        });
    })();

    /*----------------------------------------*/
    /*  16. Footer apples
    /*----------------------------------------*/
    // Joey, 1 Dec 2026: apples "fall from the top of the viewport into the footer and roll around
    // and be draggable and thrown around", dropping "from centreish so they hit the good people
    // make text and bounce off/roll down to the right". Matter.js (assets/vendor/matter.min.js,
    // MIT) is only fetched once the footer is close, so it costs nothing on the first load.
    // The world is in footer coordinates; the apples are plain <img>s moved every frame, so they
    // ride along with the smooth scroll and stay sharp.
    (function footerApples() {
        const foot = document.querySelector(".ga-foot");
        const base = foot && foot.querySelector(".ga-foot-base");
        const lines = foot ? Array.from(foot.querySelectorAll(".ga-foot-line")) : [];
        if (!foot || !base || !lines.length || !("IntersectionObserver" in window)) return;

        const me = document.querySelector('script[src*="assets/js/main.js"]');
        const ROOT = me ? me.getAttribute("src").split("assets/js/main.js")[0] : "";
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const STEP = 1000 / 60;

        const layer = document.createElement("div");
        layer.className = "ga-apples";
        layer.setAttribute("aria-hidden", "true");
        foot.appendChild(layer);

        let M = null, engine = null, statics = [], textBodies = [], textTops = [], running = false, dropped = false, raf = 0, last = 0, acc = 0;
        const apples = [];

        function loadMatter(cb) {
            if (window.Matter) { cb(); return; }
            const s = document.createElement("script");
            s.src = ROOT + "assets/vendor/matter.min.js";
            s.onload = cb;
            document.head.appendChild(s);
        }

        function box(el, f) {
            const r = el.getBoundingClientRect();
            return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height };
        }

        // the caps of each footer line, from the text itself (the line box is twice as wide)
        function capsBox(line, f) {
            const range = document.createRange();
            range.selectNodeContents(line);
            const r = range.getBoundingClientRect();
            const fs = parseFloat(getComputedStyle(line).fontSize);
            const top = r.top - f.top + fs * 0.24;
            return { x: r.left - f.left, y: top, w: r.width, h: fs * 0.71 };
        }

        function radius() {
            const w = foot.clientWidth;
            return Math.max(24, Math.min(60, w * 0.031));
        }

        function buildStatics() {
            const f = foot.getBoundingClientRect();
            const W = foot.clientWidth;
            const floorY = box(base, f).y;
            if (statics.length) M.Composite.remove(engine.world, statics);
            const solid = { isStatic: true, friction: 0.5, restitution: 0.2 };
            statics = [
                M.Bodies.rectangle(W / 2, floorY + 100, W * 4, 200, solid),
                M.Bodies.rectangle(-100, floorY - 4000, 200, 8000, solid),
                M.Bodies.rectangle(W + 100, floorY - 4000, 200, 8000, solid)
            ];
            textTops = [];
            textBodies = lines.map(function (line) {
                const c = capsBox(line, f);
                textTops.push({ x0: c.x, x1: c.x + c.w, top: c.y });
                return M.Bodies.rectangle(c.x + c.w / 2, c.y + c.h / 2, c.w, c.h, {
                    isStatic: true, friction: 0.08, restitution: 0.4, chamfer: { radius: Math.min(10, c.h * 0.12) }
                });
            });
            statics = statics.concat(textBodies);
            M.Composite.add(engine.world, statics);
            // anything a resize left outside the walls comes back in
            apples.forEach(function (a) {
                const p = a.body.position;
                if (p.x < a.r || p.x > W - a.r || p.y > floorY) {
                    M.Body.setPosition(a.body, { x: Math.min(Math.max(p.x, a.r), W - a.r), y: Math.min(p.y, floorY - a.r) });
                }
            });
        }

        function place(a) {
            const p = a.body.position;
            a.el.style.transform = "translate3d(" + (p.x - a.w / 2).toFixed(1) + "px," + (p.y - a.h * 0.54).toFixed(1) + "px,0) rotate(" + a.body.angle.toFixed(3) + "rad)";
        }

        function makeApple(x, y, r) {
            const body = M.Bodies.circle(x, y, r, { restitution: 0.42, friction: 0.04, frictionAir: 0.006, density: 0.0018 });
            const el = document.createElement("img");
            el.src = ROOT + "assets/img/footer/apple.webp";
            el.alt = "";
            el.draggable = false;
            el.className = "ga-apple-body";
            const w = r * 2, h = r * 2 * 300 / 260;           // the sprite is 260 x 300, fruit fills the width
            el.style.width = w + "px";
            el.style.height = h + "px";
            layer.appendChild(el);
            const a = { body: body, el: el, r: r, w: w, h: h, hold: null, trail: [] };
            apples.push(a);
            M.Composite.add(engine.world, body);
            place(a);
            if (!reduced) grab(a);
            return a;
        }

        function toWorld(e) {
            const f = foot.getBoundingClientRect();
            return { x: e.clientX - f.left, y: e.clientY - f.top };
        }

        // pick up, drag, throw: a stiff spring to the pointer, and on release the pointer's own
        // speed goes into the apple so a flick actually throws it
        function grab(a) {
            a.el.addEventListener("pointerdown", function (e) {
                e.preventDefault();
                try { a.el.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
                const pt = toWorld(e);
                M.Sleeping.set(a.body, false);
                const c = M.Constraint.create({
                    pointA: pt, bodyB: a.body,
                    pointB: M.Vector.rotate({ x: pt.x - a.body.position.x, y: pt.y - a.body.position.y }, -a.body.angle),
                    stiffness: 0.3, damping: 0.08, length: 0
                });
                M.Composite.add(engine.world, c);
                a.hold = c;
                a.trail = [{ x: pt.x, y: pt.y, t: performance.now() }];
                a.el.classList.add("is-held");
                start();
            });
            a.el.addEventListener("pointermove", function (e) {
                if (!a.hold) return;
                const pt = toWorld(e);
                a.hold.pointA = pt;
                a.trail.push({ x: pt.x, y: pt.y, t: performance.now() });
                if (a.trail.length > 6) a.trail.shift();
            });
            function drop() {
                if (!a.hold) return;
                M.Composite.remove(engine.world, a.hold);
                a.hold = null;
                a.el.classList.remove("is-held");
                const t = a.trail;
                if (t.length > 1) {
                    const p0 = t[0], p1 = t[t.length - 1];
                    const dt = Math.max(16, p1.t - p0.t);
                    const vx = (p1.x - p0.x) / dt * STEP, vy = (p1.y - p0.y) / dt * STEP;
                    const cap = 45;
                    M.Body.setVelocity(a.body, { x: Math.max(-cap, Math.min(cap, vx)), y: Math.max(-cap, Math.min(cap, vy)) });
                }
            }
            a.el.addEventListener("pointerup", drop);
            a.el.addEventListener("pointercancel", drop);
            a.el.addEventListener("lostpointercapture", drop);
        }

        function frame(now) {
            acc += Math.min(100, now - last);
            last = now;
            let steps = 0;
            while (acc >= STEP && steps < 4) {
                // anything sitting on the type gets a gentle shove to the right, so they roll off
                // the line and down to the right rather than parking on top of it
                apples.forEach(function (a) {
                    if (a.hold || a.body.velocity.x > 2.5) return;
                    const p = a.body.position;
                    const onType = textTops.some(function (t) {
                        return p.x > t.x0 - a.r * 0.6 && p.x < t.x1 + a.r * 0.6 && Math.abs(p.y + a.r - t.top) < 8;
                    });
                    if (onType) {
                        M.Sleeping.set(a.body, false);
                        M.Body.applyForce(a.body, p, { x: a.body.mass * 0.00016, y: 0 });
                    }
                });
                M.Engine.update(engine, STEP);
                acc -= STEP;
                steps++;
            }
            if (steps === 4) acc = 0;
            apples.forEach(place);
            raf = running ? requestAnimationFrame(frame) : 0;
        }
        function start() {
            if (running || reduced || !engine) return;
            running = true;
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
        function stop() {
            running = false;
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
        }

        function init() {
            if (engine) return;
            M = window.Matter;
            engine = M.Engine.create({ enableSleeping: true });
            engine.gravity.y = 1.1;
            buildStatics();
            let t = null;
            window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(buildStatics, 200); });
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildStatics);
        }

        // centre-ish: over the right end of GOOD PEOPLE MAKE, from just above the top of the window,
        // nudged right so they skid off the line and roll down to the right
        function dropApples() {
            if (dropped) return;
            dropped = true;
            const f = foot.getBoundingClientRect();
            const W = foot.clientWidth;
            const r = radius();
            const n = W < 768 ? 4 : 7;
            const first = capsBox(lines[0], f);
            const cx = first.x + first.w * 0.8;
            if (reduced) {
                // no fall: they sit on the floor to the right
                const floorY = box(base, f).y;
                for (let i = 0; i < n; i++) makeApple(W - r * (1.2 + i * 2.1), floorY - r, r);
                return;
            }
            const topY = -f.top - r * 2.4;
            for (let i = 0; i < n; i++) {
                setTimeout(function () {
                    const a = makeApple(cx + (Math.random() - 0.35) * r * 2.4, topY - Math.random() * r, r);
                    M.Body.setVelocity(a.body, { x: 0.8 + Math.random() * 1.8, y: 1 + Math.random() });
                    M.Body.setAngularVelocity(a.body, (Math.random() - 0.3) * 0.12);
                }, i * 280);
            }
            start();
        }

        // fetch the engine while the footer is still a screen away; drop once a third of it shows
        new IntersectionObserver(function (es, obs) {
            if (es[0].isIntersecting) { loadMatter(init); obs.disconnect(); }
        }, { rootMargin: "900px 0px" }).observe(foot);

        new IntersectionObserver(function (es) {
            const e = es[0];
            if (e.isIntersecting && e.intersectionRatio >= 0.3) {
                loadMatter(function () { init(); dropApples(); start(); });
            } else if (!e.isIntersecting) {
                stop();
            }
        }, { threshold: [0, 0.3] }).observe(foot);

        document.addEventListener("visibilitychange", function () {
            if (document.hidden) stop(); else if (dropped) start();
        });
    })();

    /*----------------------------------------*/
    /*  17. Statement photos at their own speeds
    /*----------------------------------------*/
    // Measured off theperformancelab.ca: the statement scrolls normally and the photos round it
    // move at 1.03x to 1.35x the scroll, so they slide past the type and the layout keeps changing.
    // data-rate is that multiple. Only transforms move, so nothing reflows.
    (function statementFloats() {
        const floats = Array.from(document.querySelectorAll(".ga-float[data-rate]"));
        if (!floats.length) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let ticking = false;
        function update() {
            ticking = false;
            const vh = window.innerHeight;
            floats.forEach(function (el) {
                if (el.offsetParent === null) return;           // hidden on phones
                const stage = el.parentElement.getBoundingClientRect();
                const centre = stage.top + stage.height / 2 - vh / 2;   // 0 when the stage is centred
                const rate = parseFloat(el.getAttribute("data-rate")) || 1;
                el.style.transform = "translate3d(0," + (centre * (rate - 1)).toFixed(1) + "px,0)";
            });
        }
        function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        if (window.ScrollTrigger) ScrollTrigger.addEventListener("refresh", update);
        // ScrollSmoother moves the content with a transform rather than the window, so follow its ticker too
        if (window.gsap) gsap.ticker.add(update);
        update();
    })();

    /*----------------------------------------*/
    /*  18. Work cards rise into place
    /*----------------------------------------*/
    // Measured off theperformancelab.ca: a card sits at scale 0.90 and 320px low while its top is
    // ~1.5 window heights down, and eases to 1 / 0px by the time its top reaches the middle of the
    // window (0.954 at 0.98vh, 0.984 at 0.76vh, 0.997 at 0.61vh: an ease-out). Cards later in a row
    // trail by a fraction of a window, so a row lands one card after another.
    (function workCardsRise() {
        const cards = Array.from(document.querySelectorAll(".ga-work-grid .ga-work-item"));
        if (!cards.length) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // fitted to their samples (scale 0.954 at 0.98vh, 0.984 at 0.76vh, 0.997 at 0.61vh, settled at
        // 0.5vh): starts at 1.25 window heights with an ease-out quad; later columns trail 0.1vh
        const START = 1.25, END = 0.5;          // card top, in window heights
        let ticking = false, cols = 4;
        function columns() {
            const grid = cards[0].parentElement;
            const t = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
            cols = Math.max(1, t);
        }
        function update() {
            ticking = false;
            const vh = window.innerHeight;
            cards.forEach(function (c, i) {
                const col = i % cols;
                const st = START - col * 0.1, en = END - col * 0.05;   // later columns trail
                const top = c.parentElement.getBoundingClientRect().top + c.offsetTop;   // untransformed top
                let p = (st - top / vh) / (st - en);
                p = Math.min(1, Math.max(0, p));
                const e = 1 - Math.pow(1 - p, 2);          // ease-out
                const s = 0.9 + 0.1 * e;
                // their 320px drop is 43% of a 752px card; keep that ratio for our smaller cards
                const y = c.offsetHeight * 0.43 * (1 - e);
                c.style.transform = p >= 1 ? "" : "translate3d(0," + y.toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
            });
        }
        function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
        columns();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", function () { columns(); onScroll(); });
        if (window.gsap) gsap.ticker.add(update);
        update();
    })();

    /*----------------------------------------*/
    /*  19. Services A: the row in view leads
    /*----------------------------------------*/
    // reconnectmethod.fr, measured: the row whose top has passed the middle of the window is in full colour
    // (the others sit at 15%), and the photo on the right, held near the top of the window, swaps to that
    // row's image. Joey asked for something other than their colour-bar wipe, so it's a soft zoom
    // dissolve (CSS). The photo is pinned with ScrollTrigger, since CSS sticky can't work inside the
    // smoother's moving content.
    (function servicesA() {
        const wrap = document.querySelector(".ga-svcA");
        if (!wrap) return;
        // The About page's values: on a desktop with a mouse they follow the mouse, not the scroll (Joey,
        // 2 Dec 2026: lighting by scroll position is "weird on desktop"). All lit at rest; the row under the
        // mouse leads and the rest dim (CSS, .is-hover). Phones and tablets keep the scroll version below.
        if (wrap.classList.contains("ga-values") && window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 992px)").matches) {
            wrap.classList.add("is-hover");
            wrap.querySelectorAll(".ga-svcA-row").forEach(function (r) { r.classList.remove("is-on"); });
            return;
        }
        const rows = Array.from(wrap.querySelectorAll(".ga-svcA-row"));
        const fig = wrap.querySelector(".ga-svcA-fig");
        const imgs = fig ? Array.from(fig.querySelectorAll("img")) : [];
        let cur = 0, ticking = false;
        function set(i) {
            if (i === cur) return;
            cur = i;
            rows.forEach(function (r, k) { r.classList.toggle("is-on", k === i); });
            imgs.forEach(function (im, k) { im.classList.toggle("is-on", k === i); });
        }
        function pick() {
            ticking = false;
            if (wrap.offsetParent === null) return;           // version B is showing
            const line = window.innerHeight * 0.55;
            let best = 0;
            rows.forEach(function (r, k) { if (r.getBoundingClientRect().top < line) best = k; });
            set(best);
        }
        function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(pick); } }
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        if (window.gsap) gsap.ticker.add(pick);
        pick();

        // hold the photo 120px from the top while the list scrolls past it (desktop layout only)
        if (fig && window.ScrollTrigger && window.matchMedia("(min-width: 992px)").matches) {
            const TOP = 120;
            ScrollTrigger.create({
                trigger: wrap,
                start: "top top+=" + TOP,
                end: function () { return "bottom top+=" + (TOP + fig.offsetHeight); },
                pin: fig,
                pinSpacing: false,
                invalidateOnRefresh: true
            });
        }
    })();

    /*----------------------------------------*/
    /*  20. Smooth, eased jumps to sections
    /*----------------------------------------*/
    // Joey, 2 Dec 2026: "when you hit work in nav it just jump cuts to work section. a nicer smooth scroll
    // would be nice, with some easing". Any link to a section on the same page (Work, Services, the menu)
    // glides there with easing: ScrollSmoother's own smoothing on desktop, a 1.4s ease-in-out elsewhere.
    // Arriving from another page with a #hash glides there once the page has settled.
    (function smoothAnchors() {
        const DURATION = 1.4;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        function samePage(url) {
            const strip = function (p) { return p.replace(/index\.html$/, ""); };
            return url.origin === location.origin && strip(url.pathname) === strip(location.pathname);
        }
        function targetOf(a) {
            const href = a.getAttribute("href");
            if (!href || href.indexOf("#") < 0) return null;
            const url = new URL(href, location.href);
            if (!samePage(url) || url.hash.length < 2) return null;
            return document.getElementById(decodeURIComponent(url.hash.slice(1)));
        }
        function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
        function go(el) {
            const smoother = window.ScrollSmoother && ScrollSmoother.get();
            if (smoother) {
                // ScrollSmoother's own eased scroll (its 1.35s smoothing); tweening its scrollTop by hand
                // fought the smoother and snapped back
                smoother.scrollTo(el, !reduced, "top top");
                return;
            }
            const start = window.scrollY;
            const end = el.getBoundingClientRect().top + start;
            if (reduced) { window.scrollTo(0, end); return; }
            const t0 = performance.now();
            requestAnimationFrame(function step(now) {
                const p = Math.min(1, (now - t0) / (DURATION * 1000));
                window.scrollTo(0, start + (end - start) * easeInOut(p));
                if (p < 1) requestAnimationFrame(step);
            });
        }
        document.addEventListener("click", function (e) {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const a = e.target.closest && e.target.closest("a[href*='#']");
            if (!a) return;
            const el = targetOf(a);
            if (!el) return;
            e.preventDefault();
            go(el);
            if (history.replaceState) history.replaceState(null, "", "#" + el.id);
        });
        if (location.hash.length > 1) {
            const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (el) window.addEventListener("load", function () { setTimeout(function () { go(el); }, 500); });
        }
    })();


    /*----------------------------------------*/
    /*  21. About: the values strips
    /*----------------------------------------*/
    // One strip is open at a time. On a desktop the strip under the mouse opens (and stays open when the mouse
    // leaves); a tap or the keyboard opens one anywhere. Opening a strip replays its icon. The icons wait undrawn
    // until the row is a third on screen, then draw in (CSS transitions, staggered per strip and per stroke).
    (function valueStrips() {
        const list = document.querySelector(".ga-vals");
        if (!list) return;
        const items = Array.from(list.querySelectorAll(".ga-val"));
        const desk = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 992px)");
        // phones show the strips as a row of icon squares, with the open one's name and line in a panel underneath
        const panel = list.parentNode.querySelector(".ga-vals-panel");
        function fill(li) {
            if (!panel) return;
            const colour = (li.className.match(/ga-val--(\w+)/) || [])[1];
            panel.className = "ga-vals-panel ga-val--" + colour;
            panel.innerHTML = "";
            const name = li.querySelector(".ga-val-name"), copy = li.querySelector(".ga-val-copy");
            if (name) panel.appendChild(name.cloneNode(true));
            if (copy) panel.appendChild(copy.cloneNode(true));
            void panel.offsetWidth;
            panel.classList.add("is-in");
        }
        function open(li, replay) {
            fill(li);
            items.forEach(function (x) {
                const on = x === li;
                x.classList.toggle("is-open", on);
                x.setAttribute("aria-expanded", on ? "true" : "false");
                if (!on) x.classList.remove("is-play");
            });
            if (replay && !li.classList.contains("is-play")) {
                void li.offsetWidth;
                li.classList.add("is-play");
            }
        }
        open(items[0], false);
        items.forEach(function (li) {
            li.addEventListener("mouseenter", function () { if (desk.matches && !li.classList.contains("is-open")) open(li, true); });
            li.addEventListener("click", function () { if (!li.classList.contains("is-open")) open(li, true); });
            li.addEventListener("focus", function () { if (!li.classList.contains("is-open")) open(li, true); });
            li.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(li, true); }
            });
        });
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
        list.classList.add("is-waiting");
        const io = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            list.classList.remove("is-waiting");
            io.disconnect();
        }, { threshold: 0.3 });
        io.observe(list);
    })();

})();
