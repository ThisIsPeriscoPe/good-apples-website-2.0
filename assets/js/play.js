/*  Take five: Good Apples 2000 (Joey, 2 Dec 2026).
    A small desktop in the page: the three games are icons that open as windows, with a menu bar, a status bar, a
    taskbar, a Start menu and a Gold Coast clock dated 2000. Modern-retro, from the references on the board in
    Assets/Site previews/Take five references (2 Dec).png (Poolsuite, PostHog, ryOS, Playdate, Nothing); the
    measurements are in Claude tools/play-spec.md, the pixel icons come from Claude tools/play_pixels.py.
    1. Noughts and crosses: the bot plays perfect minimax, so a person can only draw or lose. Minesweeper's head:
       two counters and the brand's smiling apple as the face button (it goes "o" while you press, sunglasses when
       we win). Proven: every human line against it, 0 human wins (scratchpad/xo_exhaustive.js).
    2. Mate in two: r4r1k/pp4pp/1q5N/8/2Q5/8/5PPP/3R2K1 w. Checked with python-chess: Qg8+ is the only winning first
       move, Rxg8 is forced, Nf7 mates. Legal moves only (a move that leaves the king in check is refused), drag or
       tap, dots show where a piece can go; a legal wrong move plays, then slides back.
    3. Bad apples: thirty seconds catching pixel apples in a basket; a bad one costs three. */
(function () {
    "use strict";
    const os = document.getElementById("ga-os");
    if (!os) return;

    const me = document.querySelector('script[src*="assets/js/play.js"]');
    const ROOT = me ? me.getAttribute("src").split("assets/js/play.js")[0] : "";
    const IMG = function (n) { return ROOT + "assets/img/play/" + n + ".png"; };
    const NS = "http://www.w3.org/2000/svg";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.matchMedia("(max-width: 767px)");
    const store = {
        get: function (k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
        set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
    };

    function h(tag, props) {
        const e = document.createElement(tag);
        const p = props || {};
        Object.keys(p).forEach(function (k) {
            const v = p[k];
            if (v === null || v === undefined || v === false) return;
            if (k === "class") e.className = v;
            else if (k === "text") e.textContent = v;
            else if (k === "html") e.innerHTML = v;
            else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
            else e.setAttribute(k, v === true ? "" : v);
        });
        for (let i = 2; i < arguments.length; i++) {
            [].concat(arguments[i]).forEach(function (c) { if (c !== null && c !== undefined) e.append(c); });
        }
        return e;
    }
    function img(name, size, cls) {
        return h("img", { src: IMG(name), width: size, height: size, alt: "", class: cls || null, draggable: "false" });
    }
    // window control glyphs, pixel for pixel from 98.css
    const GLYPH = {
        min: '<svg width="8" height="2" viewBox="0 0 8 2" aria-hidden="true"><path d="M0 0h8v2H0z"/></svg>',
        close: '<svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true"><path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0V0z"/></svg>'
    };

    const iconsEl = os.querySelector(".ga-os-icons");
    const winsEl = os.querySelector(".ga-os-wins");
    const startBtn = os.querySelector(".ga-os-start");
    const startMenu = os.querySelector(".ga-os-startmenu");
    const tasksEl = os.querySelector(".ga-os-tasks");
    const clockEl = os.querySelector(".ga-os-clock");

    const APPS = {
        xo: { title: "Noughts and crosses", icon: "xo", build: buildXO, pos: [0.11, 0.05] },
        chess: { title: "Mate in two", icon: "knight", build: buildChess, pos: [0.42, 0.04] },
        apples: { title: "Bad apples", icon: "apple", build: buildApples, pos: [0.26, 0.09] }
    };
    const LINKS = [
        { label: "Work", icon: "folder-32", href: ROOT + "index.html#work" },
        { label: "Contact", icon: "contact-32", href: ROOT + "contact.html" }
    ];

    /* ---------- desktop icons ---------- */
    Object.keys(APPS).forEach(function (id) {
        const a = APPS[id];
        iconsEl.append(h("li", null, h("button", { class: "ga-os-icon", type: "button", onclick: function () { openApp(id); } }, img(a.icon + "-32", 32), h("span", { text: a.title }))));
    });
    LINKS.forEach(function (l) {
        iconsEl.append(h("li", null, h("a", { class: "ga-os-icon", href: l.href }, img(l.icon, 32), h("span", { text: l.label }))));
    });

    /* ---------- windows ---------- */
    const wins = {};
    let z = 10, active = null;

    function openApp(id) {
        closeStart();
        closeMenus();
        if (wins[id]) { showWin(id); focusWin(id); return; }
        const a = APPS[id];
        const titleId = "ga-os-t-" + id;
        const bar = h("div", { class: "ga-os-bar" },
            img(a.icon + "-16", 16),
            h("span", { class: "ga-os-bar-title", id: titleId, text: a.title }),
            h("button", { class: "ga-os-ctrl", type: "button", "aria-label": "Minimise", html: GLYPH.min, onclick: function (e) { e.stopPropagation(); hideWin(id); } }),
            h("button", { class: "ga-os-ctrl", type: "button", "aria-label": "Close", html: GLYPH.close, onclick: function (e) { e.stopPropagation(); closeWin(id); } }));
        const menu = h("div", { class: "ga-os-menu" });
        const body = h("div", { class: "ga-os-body" });
        const status = h("div", { class: "ga-os-status" });
        const el = h("section", { class: "ga-os-win", role: "dialog", "aria-labelledby": titleId, "data-app": id }, bar, menu, body, status);
        winsEl.append(el);
        const W = { id: id, el: el, bar: bar, fields: [], game: null };
        wins[id] = W;
        W.task = h("button", { class: "ga-os-taskbtn", type: "button", "aria-label": a.title, onclick: function () { taskClick(id); } }, img(a.icon + "-16", 16), h("span", { text: a.title }));
        tasksEl.append(W.task);
        const api = {
            field: function (i, text) {
                while (W.fields.length <= i) { const s = h("span"); W.fields.push(s); status.append(s); }
                if (text !== undefined) W.fields[i].textContent = text;
                return W.fields[i];
            },
            msg: msgbox,
            close: function () { closeWin(id); },
            isActive: function () { return active === id && !el.hidden; }
        };
        W.game = a.build(body, api) || {};
        buildMenus(menu, W.game.menus || {});
        place(W, a.pos);
        el.addEventListener("pointerdown", function () { focusWin(id); }, true);
        draggable(W);
        if (narrow.matches) Object.keys(wins).forEach(function (k) { if (k !== id) hideWin(k); });
        focusWin(id);
    }
    function place(W, pos) {
        const dw = winsEl.clientWidth, dh = winsEl.clientHeight;
        const ww = W.el.offsetWidth, wh = W.el.offsetHeight;
        const left = Math.max(8, Math.min(dw - ww - 8, Math.round(pos[0] * dw)));
        const top = Math.max(8, Math.min(dh - wh - 8, Math.round(pos[1] * dh)));
        W.el.style.left = left + "px";
        W.el.style.top = top + "px";
    }
    function focusWin(id) {
        const W = wins[id];
        if (!W) return;
        active = id;
        W.el.style.zIndex = String(++z);
        Object.keys(wins).forEach(function (k) {
            wins[k].el.classList.toggle("is-active", k === id);
            wins[k].task.classList.toggle("is-active", k === id && !wins[k].el.hidden);
        });
    }
    function topVisible(except) {
        let best = null, bz = -1;
        Object.keys(wins).forEach(function (k) {
            const zi = +wins[k].el.style.zIndex || 0;
            if (k !== except && !wins[k].el.hidden && zi > bz) { bz = zi; best = k; }
        });
        return best;
    }
    function hideWin(id) {
        const W = wins[id];
        if (!W || W.el.hidden) return;
        W.el.hidden = true;
        if (W.game.onHide) W.game.onHide();
        W.task.classList.remove("is-active");
        if (active === id) { active = null; const t = topVisible(id); if (t) focusWin(t); }
    }
    function showWin(id) {
        const W = wins[id];
        if (!W || !W.el.hidden) return;
        if (narrow.matches) Object.keys(wins).forEach(function (k) { if (k !== id) hideWin(k); });
        W.el.hidden = false;
        if (W.game.onShow) W.game.onShow();
    }
    function closeWin(id) {
        const W = wins[id];
        if (!W) return;
        if (W.game.destroy) W.game.destroy();
        W.el.remove();
        W.task.remove();
        delete wins[id];
        if (active === id) { active = null; const t = topVisible(); if (t) focusWin(t); }
    }
    function taskClick(id) {
        const W = wins[id];
        if (W.el.hidden) { showWin(id); focusWin(id); }
        else if (active === id) hideWin(id);
        else focusWin(id);
    }
    function draggable(W) {
        let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
        W.bar.addEventListener("pointerdown", function (e) {
            if (narrow.matches || e.button !== 0 || e.target.closest(".ga-os-ctrl")) return;
            on = true; sx = e.clientX; sy = e.clientY; ox = W.el.offsetLeft; oy = W.el.offsetTop;
            W.bar.setPointerCapture(e.pointerId);
            e.preventDefault();
        });
        W.bar.addEventListener("pointermove", function (e) {
            if (!on) return;
            const maxL = winsEl.clientWidth - 70, maxT = winsEl.clientHeight - 34;
            W.el.style.left = Math.min(maxL, Math.max(70 - W.el.offsetWidth, ox + e.clientX - sx)) + "px";
            W.el.style.top = Math.min(maxT, Math.max(0, oy + e.clientY - sy)) + "px";
        });
        const stop = function () { on = false; };
        W.bar.addEventListener("pointerup", stop);
        W.bar.addEventListener("pointercancel", stop);
    }

    /* ---------- menus ---------- */
    function buildMenus(menuEl, menus) {
        Object.keys(menus).forEach(function (name) {
            const btn = h("button", { class: "ga-os-menu-btn", type: "button", "aria-haspopup": "true", "aria-expanded": "false", text: name });
            const drop = h("div", { class: "ga-os-drop", role: "menu", hidden: true });
            menus[name].forEach(function (item) {
                if (!item) { drop.append(h("hr")); return; }
                drop.append(h("button", { type: "button", role: "menuitem", onclick: function () { closeMenus(); item[1](); } }, h("span", { text: item[0] }), item[2] ? h("kbd", { text: item[2] }) : null));
            });
            btn.addEventListener("click", function (e) {
                e.stopPropagation();
                const opening = drop.hidden;
                closeMenus();
                closeStart();
                if (opening) { drop.hidden = false; btn.setAttribute("aria-expanded", "true"); }
            });
            menuEl.append(h("div", null, btn, drop));
        });
    }
    function closeMenus() {
        os.querySelectorAll(".ga-os-drop").forEach(function (d) { d.hidden = true; });
        os.querySelectorAll(".ga-os-menu-btn").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    }

    /* ---------- message box ---------- */
    function msgbox(opts) {
        return new Promise(function (resolve) {
            closeMenus();
            const prev = document.activeElement;
            const modal = h("div", { class: "ga-os-modal" });
            const labels = opts.buttons || ["OK"];
            const btns = labels.map(function (label, i) {
                return h("button", { class: "ga-os-btn" + (i === 0 ? " is-primary" : ""), type: "button", text: label, onclick: function () { done(i); } });
            });
            modal.append(h("div", { class: "ga-os-msg", role: "alertdialog", "aria-modal": "true", "aria-label": opts.title },
                h("div", { class: "ga-os-bar" }, img("apple-16", 16), h("span", { class: "ga-os-bar-title", text: opts.title })),
                h("div", { class: "ga-os-msg-body" }, img(opts.icon || "face-32", 32), h("p", { text: opts.text })),
                h("div", { class: "ga-os-msg-btns" }, btns)));
            os.append(modal);
            btns[0].focus({ preventScroll: true });
            function key(e) { if (e.key === "Escape") { e.preventDefault(); done(labels.length - 1); } }
            document.addEventListener("keydown", key);
            function done(i) {
                document.removeEventListener("keydown", key);
                modal.remove();
                if (prev && prev.focus && document.contains(prev)) prev.focus({ preventScroll: true });
                resolve(i);
            }
        });
    }

    /* ---------- Start menu ---------- */
    const smList = h("div", { class: "ga-os-sm-list", role: "menu" });
    startMenu.append(h("div", { class: "ga-os-banner", "aria-hidden": "true" }, h("span", null, "Good Apples ", h("em", { text: "2000" }))), smList);
    Object.keys(APPS).forEach(function (id) {
        smList.append(h("button", { class: "ga-os-sm-item", type: "button", role: "menuitem", onclick: function () { openApp(id); } }, img(APPS[id].icon + "-32", 32), h("span", { text: APPS[id].title })));
    });
    smList.append(h("hr"));
    [{ label: "Work", icon: "folder-32", href: ROOT + "index.html#work" }, { label: "Studio", icon: "folder-32", href: ROOT + "studio.html" }, { label: "Contact", icon: "contact-32", href: ROOT + "contact.html" }].forEach(function (l) {
        smList.append(h("a", { class: "ga-os-sm-item", role: "menuitem", href: l.href }, img(l.icon, 32), h("span", { text: l.label })));
    });
    smList.append(h("hr"));
    smList.append(h("button", { class: "ga-os-sm-item", type: "button", role: "menuitem", onclick: function () {
        closeStart();
        msgbox({ title: "About Good Apples 2000", text: "Three small games from Good Apples, a creative studio on the Gold Coast. Say hello at hello@good-apples.com.au.", buttons: ["OK"] });
    } }, img("face-32", 32), h("span", { text: "About Good Apples 2000" })));
    startBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (startMenu.hidden) openStart(); else closeStart();
    });
    function openStart() {
        closeMenus();
        startMenu.hidden = false;
        startBtn.setAttribute("aria-expanded", "true");
        const first = startMenu.querySelector(".ga-os-sm-item");
        if (first) first.focus({ preventScroll: true });
    }
    function closeStart() {
        if (startMenu.hidden) return;
        startMenu.hidden = true;
        startBtn.setAttribute("aria-expanded", "false");
    }
    document.addEventListener("click", function (e) {
        if (!e.target.closest(".ga-os-menu")) closeMenus();
        if (!e.target.closest(".ga-os-startmenu") && !e.target.closest(".ga-os-start")) closeStart();
    });

    /* ---------- clock: Gold Coast time, the year is 2000 ---------- */
    function tick() {
        const p = {};
        try {
            new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Brisbane", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })
                .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        } catch (e) { const d = new Date(); p.hour = d.getHours(); p.minute = String(d.getMinutes()).padStart(2, "0"); }
        clockEl.innerHTML = "";
        clockEl.append(h("span", { class: "d", text: [p.weekday, p.day, p.month, "2000"].filter(Boolean).join(" ") }), h("span", { text: p.hour + ":" + p.minute + (p.dayPeriod ? " " + p.dayPeriod.toLowerCase() : "") }));
        clockEl.parentNode.title = "Gold Coast time";
    }
    tick();
    setInterval(tick, 20000);

    /* ---------- keys go to the window in front ---------- */
    function frontGame() {
        if (!active || !wins[active] || wins[active].el.hidden || os.querySelector(".ga-os-modal")) return null;
        return wins[active].game;
    }
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { closeStart(); closeMenus(); }
        if (e.target.closest && e.target.closest("input, textarea, select")) return;
        const g = frontGame();
        if (g && g.onKey && g.onKey(e)) e.preventDefault();
    });
    document.addEventListener("keyup", function (e) {
        const g = frontGame();
        if (g && g.onKeyUp) g.onKeyUp(e);
    });

    /* ---------- 7-segment counter ---------- */
    function led(digits) {
        const SEG = { a: [2, 0, 9, 2], b: [11, 2, 2, 8], c: [11, 13, 2, 8], d: [2, 21, 9, 2], e: [0, 13, 2, 8], f: [0, 2, 2, 8], g: [2, 10, 9, 2] };
        const MAP = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
        const n = digits || 2, width = n * 13 + (n - 1) * 3;
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 " + width + " 23");
        svg.setAttribute("width", String(Math.round(width * 1.15)));
        svg.setAttribute("height", String(Math.round(23 * 1.15)));
        svg.setAttribute("shape-rendering", "crispEdges");
        svg.setAttribute("aria-hidden", "true");
        const segs = [];
        for (let d = 0; d < n; d++) {
            const set = {};
            Object.keys(SEG).forEach(function (k) {
                const s = SEG[k], r = document.createElementNS(NS, "rect");
                r.setAttribute("x", String(d * 16 + s[0])); r.setAttribute("y", String(s[1]));
                r.setAttribute("width", String(s[2])); r.setAttribute("height", String(s[3]));
                svg.append(r);
                set[k] = r;
            });
            segs.push(set);
        }
        const wrap = h("span", { class: "ga-led", role: "img" });
        wrap.append(svg);
        return {
            el: wrap,
            set: function (v, label) {
                const s = String(Math.min(v, Math.pow(10, n) - 1)).padStart(n, "0");
                segs.forEach(function (set, d) {
                    const on = MAP[+s[d]];
                    Object.keys(set).forEach(function (k) { set[k].setAttribute("fill", on.indexOf(k) >= 0 ? "#9DC93B" : "rgba(157,201,59,0.12)"); });
                });
                wrap.setAttribute("aria-label", (label || "") + " " + v);
            }
        };
    }

    /* ================= 1. Noughts and crosses ================= */
    function buildXO(body, api) {
        const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
        const tally = Object.assign({ you: 0, draw: 0, us: 0 }, store.get("ga-xo-tally", {}));
        let games = store.get("ga-xo-games", 0), board = [], turn = "x", over = false, gen = 0;
        const ledYou = led(2), ledUs = led(2);
        const faceImg = img("face-smile", 48);
        const face = h("button", { class: "ga-xo-face", type: "button", "aria-label": "New game", title: "New game", onclick: function () { reset(); } }, faceImg);
        const grid = h("div", { class: "ga-xo-grid", role: "group", "aria-label": "Board" });
        const cells = [];
        for (let i = 0; i < 9; i++) {
            const c = h("button", { class: "ga-xo-cell", type: "button", onclick: function () { play(i); } });
            c.addEventListener("pointerdown", function () { if (turn === "x" && !over && !board[i]) setFace("o"); });
            cells.push(c);
            grid.append(c);
        }
        grid.addEventListener("pointerup", function () { if (turn === "x" && !over) setFace("smile"); });
        grid.addEventListener("pointerleave", function () { if (turn === "x" && !over) setFace("smile"); });
        body.append(h("div", { class: "ga-xo" },
            h("div", { class: "ga-xo-head" },
                h("div", { class: "ga-xo-score" }, ledYou.el, h("span", { text: "You" })),
                face,
                h("div", { class: "ga-xo-score" }, h("span", { text: "Us" }), ledUs.el)),
            grid));
        api.field(0); api.field(1);

        function setFace(f) { faceImg.src = IMG("face-" + f); }
        function paint() { ledYou.set(tally.you, "Your wins"); ledUs.set(tally.us, "Our wins"); api.field(1, "Draws " + tally.draw); }
        function winner(bd) {
            for (let k = 0; k < LINES.length; k++) {
                const l = LINES[k];
                if (bd[l[0]] && bd[l[0]] === bd[l[1]] && bd[l[0]] === bd[l[2]]) return { who: bd[l[0]], line: l };
            }
            return bd.every(Boolean) ? { who: "draw" } : null;
        }
        // perfect play: win as soon as possible, lose as late as possible; at the top, the centre then a corner
        function best(bd, t, depth) {
            const w = winner(bd);
            if (w) return { score: w.who === "o" ? 10 - depth : w.who === "x" ? depth - 10 : 0 };
            let top = null, moves = [];
            for (let i = 0; i < 9; i++) {
                if (bd[i]) continue;
                bd[i] = t;
                const s = best(bd, t === "o" ? "x" : "o", depth + 1).score;
                bd[i] = null;
                if (top === null || (t === "o" ? s > top : s < top)) { top = s; moves = [i]; }
                else if (s === top) moves.push(i);
            }
            let move = moves[0];
            if (depth === 0) {
                const pref = [4, 0, 2, 6, 8].filter(function (i) { return moves.indexOf(i) >= 0; });
                const pool = pref.length ? (pref[0] === 4 ? [4] : pref) : moves;
                move = pool[Math.floor(Math.random() * pool.length)];
            }
            return { score: top, move: move };
        }
        function label(i) {
            const r = Math.floor(i / 3) + 1, c = (i % 3) + 1;
            cells[i].setAttribute("aria-label", "Row " + r + ", column " + c + (board[i] ? (board[i] === "x" ? ", yours" : ", ours") : ", empty"));
        }
        function mark(i, who) {
            board[i] = who;
            cells[i].innerHTML = "";
            cells[i].append(img(who === "x" ? "mark-x" : "mark-o", 48));
            cells[i].disabled = true;
            label(i);
        }
        function finish(w) {
            over = true;
            grid.classList.remove("is-turn");
            cells.forEach(function (c) { c.disabled = true; });
            if (w.line) cells.forEach(function (c, i) { c.classList.add(w.line.indexOf(i) >= 0 ? "is-win" : "is-dim"); });
            if (w.who === "o") { tally.us++; setFace("cool"); api.field(0, "We win. Click the apple to go again."); }
            else if (w.who === "x") { tally.you++; setFace("dizzy"); api.field(0, "You won. That shouldn't happen."); }
            else { tally.draw++; setFace("flat"); api.field(0, "Draw. As good as it gets."); }
            store.set("ga-xo-tally", tally);
            paint();
        }
        function bot() {
            const g = gen;
            setFace("o");
            api.field(0, "Thinking.");
            setTimeout(function () {
                if (g !== gen) return;
                mark(best(board.slice(), "o", 0).move, "o");
                const w = winner(board);
                if (w) { finish(w); return; }
                turn = "x";
                grid.classList.add("is-turn");
                setFace("smile");
                api.field(0, "Your move.");
            }, reduced ? 60 : 420);
        }
        function play(i) {
            if (over || turn !== "x" || board[i]) return;
            mark(i, "x");
            const w = winner(board);
            if (w) { finish(w); return; }
            turn = "o";
            grid.classList.remove("is-turn");
            bot();
        }
        function reset() {
            gen++;
            board = Array(9).fill(null);
            over = false;
            cells.forEach(function (c, i) {
                c.innerHTML = "";
                c.disabled = false;
                c.classList.remove("is-win", "is-dim");
                c.append(img("mark-x", 48, "ghost"));
                label(i);
            });
            const youFirst = games % 2 === 0;
            games++;
            store.set("ga-xo-games", games);
            setFace("smile");
            if (youFirst) { turn = "x"; grid.classList.add("is-turn"); api.field(0, "You're X. Your move."); }
            else { turn = "o"; grid.classList.remove("is-turn"); bot(); }
        }
        paint();
        reset();
        return {
            menus: {
                Game: [["New game", reset, "F2"], ["Reset scores", function () { tally.you = tally.draw = tally.us = 0; store.set("ga-xo-tally", tally); paint(); }], null, ["Close", api.close]],
                Help: [["How to play", function () { api.msg({ title: "Noughts and crosses", text: "Three in a row wins. You're X, and you start every other game. We don't lose, so a draw is a good result. Keys 1 to 9 play the squares.", buttons: ["OK"] }); }]]
            },
            onKey: function (e) {
                if (/^[1-9]$/.test(e.key)) { play(+e.key - 1); return true; }
                if (e.key === "F2") { reset(); return true; }
                return false;
            },
            destroy: function () { gen++; }
        };
    }

    /* ================= 2. Mate in two ================= */
    function buildChess(body, api) {
        const F = "abcdefgh";
        const START = "r4r1k/pp4pp/1q5N/8/2Q5/8/5PPP/3R2K1";
        const STEPS = [{ from: "c4", to: "g8", san: "Qg8+" }, { from: "f8", to: "g8", san: "Rxg8" }, { from: "h6", to: "f7", san: "Nf7#" }];
        const FILL = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
        const LINE = { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" };
        const NAME = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
        const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
        const KG = [[1, 1], [1, 0], [1, -1], [0, 1], [0, -1], [-1, 1], [-1, 0], [-1, -1]];
        const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

        const board = h("div", { class: "ga-ch-board" });
        const sqGrid = h("div", { class: "ga-ch-sq-grid", role: "group", "aria-label": "Chess board" });
        const layer = h("div", { class: "ga-ch-pieces", "aria-hidden": "true" });
        board.append(sqGrid, layer);
        const ranks = h("div", { class: "ga-ch-ranks", "aria-hidden": "true" });
        for (let r = 8; r >= 1; r--) ranks.append(h("span", { text: String(r) }));
        const files = h("div", { class: "ga-ch-files", "aria-hidden": "true" });
        for (let f = 0; f < 8; f++) files.append(h("span", { text: F[f] }));
        const hintBtn = h("button", { class: "ga-os-btn", type: "button", text: "Hint", onclick: function () { hint(); } });
        const resetBtn = h("button", { class: "ga-os-btn", type: "button", text: "Start again", onclick: function () { reset(); } });
        body.append(h("div", { class: "ga-ch" }, ranks, board, files), h("div", { class: "ga-ch-btns" }, hintBtn, resetBtn));
        api.field(0); api.field(1);

        const sq = {};
        for (let r = 8; r >= 1; r--) {
            for (let f = 0; f < 8; f++) {
                const name = F[f] + r;
                const b = h("button", { class: "ga-ch-sq " + ((f + r) % 2 ? "is-dark" : "is-light"), type: "button", tabindex: "-1", "data-sq": name });
                sqGrid.append(b);
                sq[name] = b;
            }
        }
        let pos = {}, els = {}, stage = "first", sel = null, targets = [], busy = false, misses = 0, hints = 0, moves = [], lastMove = null, mateSq = null, focusSq = "e1", gen = 0;
        const xy = function (s) { return [F.indexOf(s[0]), +s[1]]; };
        const at = function (f, r) { return f >= 0 && f < 8 && r >= 1 && r <= 8 ? F[f] + r : null; };
        const isW = function (p) { return !!p && p === p.toUpperCase(); };

        function parse(fen) {
            const p = {};
            fen.split("/").forEach(function (row, i) {
                let f = 0;
                for (const ch of row) {
                    if (/\d/.test(ch)) f += +ch;
                    else { p[F[f] + (8 - i)] = ch; f++; }
                }
            });
            return p;
        }
        function put(e, s) { const c = xy(s); e.style.transform = "translate(" + c[0] * 100 + "%, " + (8 - c[1]) * 100 + "%)"; }
        function pieceEl(s, p) {
            const w = isW(p), t = p.toLowerCase();
            const e = h("span", { class: "ga-pc " + (w ? "ga-pc--w" : "ga-pc--b") }, h("span", { class: "ga-pc-fill", text: FILL[t] }), w ? h("span", { class: "ga-pc-line", text: LINE[t] }) : null);
            put(e, s);
            layer.append(e);
            return e;
        }
        function render() {
            layer.innerHTML = "";
            els = {};
            Object.keys(pos).forEach(function (s) { els[s] = pieceEl(s, pos[s]); });
            marks();
        }
        function marks() {
            Object.keys(sq).forEach(function (s) {
                const p = pos[s], b = sq[s];
                b.classList.toggle("is-own", isW(p));
                b.classList.toggle("is-sel", s === sel);
                b.classList.toggle("is-target", targets.indexOf(s) >= 0);
                b.classList.toggle("has-piece", !!p);
                b.classList.toggle("is-last", !!lastMove && lastMove.indexOf(s) >= 0);
                b.classList.toggle("is-mate", s === mateSq);
                b.setAttribute("aria-label", s + (p ? ", " + (isW(p) ? "white " : "black ") + NAME[p.toLowerCase()] : "") + (targets.indexOf(s) >= 0 ? ", can move here" : ""));
                b.tabIndex = s === focusSq ? 0 : -1;
            });
        }
        // white's moves from s, ignoring check
        function pseudo(p, s) {
            const c = p[s], at0 = xy(s), f = at0[0], r = at0[1], out = [];
            const add = function (ff, rr) {
                const t = at(ff, rr);
                if (!t || isW(p[t])) return false;
                out.push(t);
                return !p[t];
            };
            const slide = function (dirs) { dirs.forEach(function (d) { let ff = f + d[0], rr = r + d[1]; while (add(ff, rr)) { ff += d[0]; rr += d[1]; } }); };
            if (c === "N") KN.forEach(function (d) { add(f + d[0], r + d[1]); });
            if (c === "K") KG.forEach(function (d) { add(f + d[0], r + d[1]); });
            if (c === "B") slide(DIAG);
            if (c === "R") slide(ORTH);
            if (c === "Q") slide(DIAG.concat(ORTH));
            if (c === "P") {
                const one = at(f, r + 1);
                if (one && !p[one]) { out.push(one); const two = at(f, r + 2); if (r === 2 && two && !p[two]) out.push(two); }
                [-1, 1].forEach(function (d) { const t = at(f + d, r + 1); if (t && p[t] && !isW(p[t])) out.push(t); });
            }
            return out;
        }
        function attackedByBlack(p, s) {
            const c = xy(s), f = c[0], r = c[1];
            const is = function (t, chars) { return !!t && !!p[t] && chars.indexOf(p[t]) >= 0; };
            if (KN.some(function (d) { return is(at(f + d[0], r + d[1]), "n"); })) return true;
            if (KG.some(function (d) { return is(at(f + d[0], r + d[1]), "k"); })) return true;
            if (is(at(f - 1, r + 1), "p") || is(at(f + 1, r + 1), "p")) return true;
            const ray = function (dirs, chars) {
                return dirs.some(function (d) {
                    let ff = f + d[0], rr = r + d[1];
                    for (;;) {
                        const t = at(ff, rr);
                        if (!t) return false;
                        if (p[t]) return chars.indexOf(p[t]) >= 0;
                        ff += d[0]; rr += d[1];
                    }
                });
            };
            return ray(ORTH, "rq") || ray(DIAG, "bq");
        }
        function legal(p, s) {
            return pseudo(p, s).filter(function (t) {
                const q = Object.assign({}, p);
                q[t] = q[s];
                delete q[s];
                const k = Object.keys(q).find(function (x) { return q[x] === "K"; });
                return !attackedByBlack(q, k);
            });
        }
        function select(s) { sel = s; targets = s ? legal(pos, s) : []; marks(); }
        function clearHints() { Object.keys(sq).forEach(function (k) { sq[k].classList.remove("is-hint"); }); }
        function doMove(a, b) {
            const cap = els[b];
            if (cap) { cap.classList.add("is-gone"); setTimeout(function () { cap.remove(); }, 260); }
            els[b] = els[a];
            delete els[a];
            put(els[b], b);
            pos[b] = pos[a];
            delete pos[a];
            lastMove = [a, b];
            sel = null;
            targets = [];
            clearHints();
            marks();
        }
        function showMoves() {
            let out = "";
            for (let i = 0; i < moves.length; i += 2) out += (i / 2 + 1) + ". " + moves[i] + (moves[i + 1] ? " " + moves[i + 1] : "") + "  ";
            api.field(1, out.trim() || "No moves yet");
        }
        function tryMove(a, b) {
            if (busy || (stage !== "first" && stage !== "second")) return;
            const step = STEPS[stage === "first" ? 0 : 2];
            if (a === step.from && b === step.to) { doMove(a, b); right(); return; }
            // legal, but not the answer: play it, then take it back
            const snap = Object.assign({}, pos), prevLast = lastMove, g = gen;
            busy = true;
            misses++;
            doMove(a, b);
            api.field(0, "Black has an answer to that.");
            setTimeout(function () {
                if (g !== gen) return;
                if (els[b]) put(els[b], a);
                setTimeout(function () {
                    if (g !== gen) return;
                    pos = snap;
                    lastMove = prevLast;
                    render();
                    busy = false;
                    api.field(0, misses >= 2 && hints === 0 ? "Try again. Hint's there if you want it." : "Try again.");
                }, reduced ? 0 : 240);
            }, reduced ? 250 : 900);
        }
        function right() {
            const g = gen;
            if (stage === "first") {
                moves.push(STEPS[0].san);
                showMoves();
                stage = "wait";
                busy = true;
                api.field(0, "Check.");
                setTimeout(function () {
                    if (g !== gen) return;
                    doMove(STEPS[1].from, STEPS[1].to);
                    moves.push(STEPS[1].san);
                    showMoves();
                    stage = "second";
                    busy = false;
                    hints = 0;
                    api.field(0, "Rook takes. Your move.");
                }, reduced ? 200 : 750);
            } else {
                moves.push(STEPS[2].san);
                showMoves();
                stage = "done";
                mateSq = "h8";
                marks();
                hintBtn.disabled = true;
                api.field(0, "Checkmate.");
                setTimeout(function () {
                    if (g !== gen) return;
                    api.msg({ title: "Mate in two", text: "Checkmate, smothered: 1. Qg8+ Rxg8 2. Nf7#. The queen goes so the knight can finish it.", buttons: ["Play again", "OK"] }).then(function (i) { if (i === 0) reset(); });
                }, reduced ? 100 : 550);
            }
        }
        function hint() {
            if (busy || (stage !== "first" && stage !== "second")) return;
            const step = STEPS[stage === "first" ? 0 : 2];
            hints++;
            clearHints();
            sq[step.from].classList.add("is-hint");
            if (hints > 1) sq[step.to].classList.add("is-hint");
            api.field(0, stage === "first" ? (hints > 1 ? "Queen to g8, with check." : "Start with the queen.") : (hints > 1 ? "Knight to f7." : "The knight."));
        }
        function reset() {
            gen++;
            pos = parse(START);
            stage = "first"; sel = null; targets = []; busy = false; misses = 0; hints = 0; moves = []; lastMove = null; mateSq = null;
            hintBtn.disabled = false;
            clearHints();
            render();
            api.field(0, "White to move and mate in two.");
            showMoves();
        }

        // drag a piece, or tap it and then a square
        let drag = null;
        sqGrid.addEventListener("pointerdown", function (e) {
            const b = e.target.closest(".ga-ch-sq");
            if (!b || busy || (stage !== "first" && stage !== "second")) return;
            const s = b.dataset.sq;
            focusSq = s;
            if (sel && targets.indexOf(s) >= 0) { tryMove(sel, s); return; }
            if (isW(pos[s])) {
                select(s);
                drag = { s: s, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, el: els[s] };
                sqGrid.setPointerCapture(e.pointerId);
            } else {
                select(null);
            }
        });
        sqGrid.addEventListener("pointermove", function (e) {
            if (!drag || e.pointerId !== drag.id) return;
            if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
            drag.moved = true;
            const r = board.getBoundingClientRect(), size = r.width / 8;
            drag.el.classList.add("is-drag");
            drag.el.style.transform = "translate(" + (e.clientX - r.left - size / 2) + "px, " + (e.clientY - r.top - size / 2) + "px)";
        });
        sqGrid.addEventListener("pointerup", function (e) {
            if (!drag || e.pointerId !== drag.id) return;
            const d = drag;
            drag = null;
            if (!d.moved) return;
            d.el.classList.remove("is-drag");
            const r = board.getBoundingClientRect(), size = r.width / 8;
            const s = at(Math.floor((e.clientX - r.left) / size), 8 - Math.floor((e.clientY - r.top) / size));
            if (s && targets.indexOf(s) >= 0) {
                d.el.style.transition = "none";
                put(d.el, s);
                requestAnimationFrame(function () { d.el.style.transition = ""; });
                tryMove(d.s, s);
            } else {
                put(d.el, d.s);
            }
        });
        sqGrid.addEventListener("pointercancel", function () {
            if (!drag) return;
            drag.el.classList.remove("is-drag");
            put(drag.el, drag.s);
            drag = null;
        });
        sqGrid.addEventListener("keydown", function (e) {
            const c = xy(focusSq);
            const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
            if (mv) {
                e.preventDefault();
                const n = at(c[0] + mv[0], c[1] + mv[1]);
                if (n) { focusSq = n; marks(); sq[n].focus(); }
                return;
            }
            if ((e.key === "Enter" || e.key === " ") && !busy && (stage === "first" || stage === "second")) {
                e.preventDefault();
                const s = focusSq;
                if (sel && targets.indexOf(s) >= 0) tryMove(sel, s);
                else if (isW(pos[s])) select(s);
                else select(null);
            }
        });
        reset();
        return {
            menus: {
                Game: [["New game", reset], ["Hint", hint], null, ["Close", api.close]],
                Help: [["How to play", function () { api.msg({ title: "Mate in two", text: "White to move and checkmate in two. Drag a piece, or click it and then a square. The dots show where it can go.", buttons: ["OK"] }); }]]
            },
            destroy: function () { gen++; }
        };
    }

    /* ================= 3. Bad apples ================= */
    function buildApples(body, api) {
        const W = 384, H = 288, SECONDS = 30, BW = 48, BH = 26, BY = H - BH - 14;
        const cv = h("canvas", { width: W, height: H, "aria-label": "Bad apples" });
        const startBtn = h("button", { class: "ga-os-btn is-primary ga-ap-start", type: "button", text: "Start", onclick: function () { start(); } });
        body.append(h("div", { class: "ga-ap" }, cv, startBtn));
        const ctx = cv.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        const sprite = { good: new Image(), bad: new Image(), basket: new Image() };
        sprite.good.src = IMG("apple-32");
        sprite.bad.src = IMG("bad-apple-32");
        sprite.basket.src = IMG("basket");
        // the ground: a 2px dither strip, drawn once
        const ground = document.createElement("canvas");
        ground.width = W; ground.height = 10;
        const gx = ground.getContext("2d");
        gx.fillStyle = "rgba(13,59,1,0.22)";
        for (let y = 0; y < 10; y += 2) for (let x = (y / 2) % 2 ? 0 : 2; x < W; x += 4) gx.fillRect(x, y, 2, 2);

        let best = store.get("ga-apples-best", 0), running = false, paused = false, count = 0, list = [], score = 0;
        let t0 = 0, prev = 0, pausedAt = 0, spawnIn = 0, raf = 0, bx = W / 2, tx = W / 2, bump = 0, gen = 0;
        const keys = { l: false, r: false };
        api.field(0, "Score 0"); api.field(1, "Best " + best); api.field(2, SECONDS + "s");

        function draw(now) {
            ctx.clearRect(0, 0, W, H);
            ctx.drawImage(ground, 0, H - 10);
            if (running) {
                const left = Math.max(0, 1 - (now - t0) / (SECONDS * 1000));
                ctx.fillStyle = "#0A0A0A";
                ctx.fillRect(0, 0, Math.round(W * left), 3);
            }
            list.forEach(function (a) { ctx.drawImage(a.bad ? sprite.bad : sprite.good, Math.round(a.x - 16), Math.round(a.y - 16)); });
            ctx.drawImage(sprite.basket, Math.round(bx - BW / 2), BY + (bump > 0 ? 2 : 0));
            if (count > 0) {
                ctx.fillStyle = "#0A0A0A";
                ctx.font = "600 72px 'Pixelify Sans', sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(String(count), W / 2, H / 2 - 12);
            }
        }
        function spawn(el) {
            list.push({ x: 20 + Math.random() * (W - 40), y: -16, v: (96 + el * 3.2) * (0.85 + Math.random() * 0.3), bad: Math.random() < 0.27 + el / 120 });
        }
        function frame(now) {
            if (paused || !running) return;
            const dt = Math.min(0.05, (now - prev) / 1000);
            prev = now;
            const el = (now - t0) / 1000;
            if (el >= SECONDS) { end(); return; }
            api.field(2, Math.ceil(SECONDS - el) + "s");
            spawnIn -= dt;
            if (spawnIn <= 0) { spawn(el); spawnIn = Math.max(0.32, 0.85 - el * 0.017); }
            if (keys.l) tx -= 280 * dt;
            if (keys.r) tx += 280 * dt;
            tx = Math.max(BW / 2, Math.min(W - BW / 2, tx));
            bx += (tx - bx) * Math.min(1, dt * 16);
            bump = Math.max(0, bump - dt);
            list = list.filter(function (a) {
                a.y += a.v * dt;
                if (a.y + 12 >= BY && a.y - 12 <= BY + 10 && Math.abs(a.x - bx) <= BW / 2) {
                    score = a.bad ? Math.max(0, score - 3) : score + 1;
                    bump = 0.08;
                    api.field(0, "Score " + score);
                    return false;
                }
                return a.y - 16 < H;
            });
            draw(now);
            raf = requestAnimationFrame(frame);
        }
        function start() {
            const g = ++gen;
            cancelAnimationFrame(raf);
            running = false; paused = false; list = []; score = 0;
            api.field(0, "Score 0"); api.field(2, SECONDS + "s");
            startBtn.hidden = true;
            count = 3;
            draw(performance.now());
            const step = function () {
                if (g !== gen) return;
                count--;
                if (count > 0) { draw(performance.now()); setTimeout(step, reduced ? 250 : 600); return; }
                running = true;
                cv.classList.add("is-running");
                t0 = prev = performance.now();
                spawnIn = 0;
                raf = requestAnimationFrame(frame);
            };
            setTimeout(step, reduced ? 250 : 600);
        }
        function end() {
            running = false;
            cv.classList.remove("is-running");
            list = [];
            draw(performance.now());
            const isBest = score > best;
            if (isBest) { best = score; store.set("ga-apples-best", best); }
            api.field(1, "Best " + best);
            api.field(2, "0s");
            startBtn.textContent = "Play again";
            startBtn.hidden = false;
            api.msg({ title: "Bad apples", text: score + " good apple" + (score === 1 ? "" : "s") + "." + (isBest && score > 0 ? " Your best yet." : " Your best is " + best + "."), buttons: ["Play again", "OK"] })
                .then(function (i) { if (i === 0) start(); });
        }
        function pause() { if (running && !paused) { paused = true; pausedAt = performance.now(); cancelAnimationFrame(raf); } }
        function resume() { if (running && paused) { paused = false; const n = performance.now(); t0 += n - pausedAt; prev = n; raf = requestAnimationFrame(frame); } }
        const aim = function (e) { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) * (W / r.width); };
        cv.addEventListener("pointermove", aim);
        cv.addEventListener("pointerdown", aim);
        const onVis = function () { if (document.hidden) pause(); else if (!cv.closest(".ga-os-win").hidden) resume(); };
        document.addEventListener("visibilitychange", onVis);
        let loaded = 0;
        [sprite.good, sprite.bad, sprite.basket].forEach(function (s) { s.onload = function () { if (++loaded === 3) draw(performance.now()); }; });
        if (document.fonts && document.fonts.load) document.fonts.load("600 72px 'Pixelify Sans'");
        return {
            menus: {
                Game: [["New game", start], null, ["Close", api.close]],
                Help: [["How to play", function () { api.msg({ title: "Bad apples", text: "Catch the good apples in the basket for thirty seconds. A bad one costs three. Move with your mouse, a finger or the arrow keys.", buttons: ["OK"] }); }]]
            },
            onKey: function (e) {
                if (!running) return false;
                if (e.key === "ArrowLeft") { keys.l = true; return true; }
                if (e.key === "ArrowRight") { keys.r = true; return true; }
                return false;
            },
            onKeyUp: function (e) {
                if (e.key === "ArrowLeft") keys.l = false;
                if (e.key === "ArrowRight") keys.r = false;
            },
            onHide: pause,
            onShow: resume,
            destroy: function () { gen++; running = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onVis); }
        };
    }

    /* ---------- routing: play.html#xo, #chess, #apples, and the footer links ---------- */
    function scrollToOs() {
        const target = os.closest(".ga-os-area") || os;
        const sm = window.ScrollSmoother && window.ScrollSmoother.get && window.ScrollSmoother.get();
        if (sm) { sm.scrollTo(target, !reduced, "top 90px"); return; }
        const y = target.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    }
    function route(hash, scroll) {
        const id = String(hash || "").replace("#", "");
        if (!APPS[id]) return false;
        openApp(id);
        if (scroll) scrollToOs();
        return true;
    }
    document.addEventListener("click", function (e) {
        const a = e.target.closest && e.target.closest('a[href*="play.html#"]');
        if (!a) return;
        const url = new URL(a.getAttribute("href"), location.href);
        if (url.pathname !== location.pathname) return;
        if (route(url.hash, true)) { e.preventDefault(); e.stopPropagation(); history.replaceState(null, "", url.hash); }
    }, true);
    window.addEventListener("hashchange", function () { route(location.hash, false); });
    if (!route(location.hash, false)) openApp("xo");
})();
