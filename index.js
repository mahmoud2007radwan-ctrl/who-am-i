 (() => {
    "use strict";

    const root = document.documentElement;
    root.classList.add("js");

    const $ = (sel, scope = document) => scope.querySelector(sel);
    const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* 1. Random accent colour on every visit -------------------------- */
    const accents = ["#ffe14d", "#7dffc4", "#ffa94d", "#8fd3ff", "#d6a8ff"];
    root.style.setProperty("--accent", accents[Math.floor(Math.random() * accents.length)]);

    /* 2. Random tilt for each project card ---------------------------- */
    $$(".project-card").forEach((card, i) => {
        const tilt = (Math.random() * 4 - 2).toFixed(2); // -2deg to +2deg
        card.style.setProperty("--tilt", `${tilt}deg`);
        card.style.marginTop = `${(i % 2) * 1.5 + Math.random() * 1.5}rem`; // uneven pinboard
    });

    /* 3. Mobile menu --------------------------------------------------- */
    const toggle = $(".menu-toggle");
    const menu = $(".nav-menu");
    const closeMenu = () => {
        menu.classList.remove("active");
        toggle.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
    };
    toggle.setAttribute("aria-label", "Toggle menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => {
        const open = menu.classList.toggle("active");
        toggle.classList.toggle("active", open);
        toggle.setAttribute("aria-expanded", String(open));
    });
    $$(".nav-link").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", e => e.key === "Escape" && closeMenu());

    /* 4. Header state + scroll progress bar ---------------------------- */
    const header = $(".site-header");
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.prepend(bar);

    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : "0";
            header.classList.toggle("scrolled", window.scrollY > 10);
            ticking = false;
        });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* 5. Highlight the nav link of the section in view ----------------- */
    const links = $$(".nav-link");
    const sections = links.map(l => $(l.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`));
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));

    /* 6. Colour the hero code and add a blinking caret ----------------- */
    const code = $(".code-content code");
    if (code) {
        const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        code.innerHTML = esc(code.textContent)
            .replace(/"[^"]*"/g, m => `<span class="str">${m}</span>`)
            .replace(/\b(public|string|class)\b/g, '<span class="kw">$1</span>')
            .replace(/\b(Developer)\b/g, '<span class="type">$1</span>')
            + '<span class="caret"></span>';
    }

    /* 7. Reveal on scroll (kept subtle, hero is excluded) --------------- */
    const revealTargets = $$(
        ".section-heading, .about-content, .focus-card, .skill-card, .project-card, " +
        ".architecture-layer, .journey-item, .focus-content, .contact-content"
    );
    revealTargets.forEach(el => el.classList.add("reveal"));

    const showObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            // stagger siblings a little
            const index = [...el.parentElement.children].indexOf(el);
            el.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
            el.classList.add("visible");
            obs.unobserve(el);
        });
    }, { threshold: 0.15 });
    revealTargets.forEach(el => showObserver.observe(el));

    /* 8. Cursor glow (desktop pointers only) --------------------------- */
    if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const glow = document.createElement("div");
        glow.className = "cursor-glow";
        document.body.prepend(glow);

        let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y;
        window.addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; }, { passive: true });
        (function follow() {
            gx += (x - gx) * 0.12;
            gy += (y - gy) * 0.12;
            glow.style.transform = `translate(${gx}px, ${gy}px)`;
            requestAnimationFrame(follow);
        })();
    }

    /* 9. Dead "#" links: stop the page jumping to the top -------------- */
    $$('a[href="#"]').forEach(a => a.addEventListener("click", e => e.preventDefault()));
})();