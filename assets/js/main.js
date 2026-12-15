/* Portfolio — Djibo Hamidou. JavaScript sans dépendance. */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Thème clair / sombre ---------- */
  const setTheme = (theme) => {
    if (theme === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const light = theme === "light";
      btn.setAttribute("aria-pressed", String(light));
      btn.setAttribute("aria-label", light ? "Passer au thème sombre" : "Passer au thème clair");
      btn.title = btn.getAttribute("aria-label");
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f6f7fb" : "#0b1020");
  };
  setTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      setTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) { /* stockage indisponible */ }
    });
  });

  /* ---------- Navigation : section active ---------- */
  const tocLinks = [...document.querySelectorAll(".toc a[href^='#']")];
  if (tocLinks.length) {
    const sections = tocLinks
      .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
      .filter(Boolean);
    let ticking = false;
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.35;
      let current = sections[0];
      sections.forEach((sec) => { if (sec.getBoundingClientRect().top <= line) current = sec; });
      // en bas de page, la dernière section devient active
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
      tocLinks.forEach((a) => {
        if (a.getAttribute("href") === "#" + current.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- Barre mobile : apparaît après l'intro ---------- */
  const bar = document.querySelector(".mobile-bar");
  const intro = document.querySelector(".intro__actions");
  if (bar && intro) {
    let shown = null;
    let pending = false;
    const sync = () => {
      pending = false;
      const show = intro.getBoundingClientRect().bottom < 0;
      if (show === shown) return;
      shown = show;
      bar.classList.toggle("is-visible", show);
      bar.toggleAttribute("inert", !show);
    };
    window.addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(sync); } }, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  /* ---------- Copier l'email ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const label = btn.querySelector("[data-copy-label]");
    const original = label ? label.textContent : "";
    let timer;
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      let ok = false;
      try {
        await navigator.clipboard.writeText(value);
        ok = true;
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        ta.remove();
      }
      const live = document.getElementById("copy-live");
      if (ok) {
        btn.classList.add("is-copied");
        if (label) label.textContent = "Adresse copiée";
        if (live) live.textContent = "Adresse email copiée dans le presse-papiers.";
      } else if (live) {
        live.textContent = "Copie impossible. L'adresse est : " + value;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove("is-copied");
        if (label) label.textContent = original;
      }, 2200);
    });
  });

  /* ---------- Étincelles sur la distinction Data Tour ---------- */
  const SPARK = '<svg viewBox="0 0 160 160" aria-hidden="true"><path fill="currentColor" d="M80 0c3 44 36 77 80 80-44 3-77 36-80 80-3-44-36-77-80-80C44 77 77 44 80 0Z"/></svg>';
  document.querySelectorAll("[data-sparkle]").forEach((host) => {
    let running = null;
    const burst = () => {
      if (reduceMotion.matches) return;
      for (let i = 0; i < 3; i++) {
        const s = document.createElement("span");
        s.className = "sparkle";
        s.innerHTML = SPARK;
        const size = 8 + Math.random() * 10;
        s.style.width = s.style.height = size + "px";
        s.style.left = Math.random() * 100 + "%";
        s.style.top = Math.random() * 100 + "%";
        s.style.animationDelay = i * 120 + "ms";
        host.appendChild(s);
        setTimeout(() => s.remove(), 1200);
      }
    };
    const start = () => { if (!running) { burst(); running = setInterval(burst, 650); } };
    const stop = () => { clearInterval(running); running = null; };
    const target = host.closest(".moment") || host;
    target.addEventListener("pointerenter", start);
    target.addEventListener("pointerleave", stop);
    target.addEventListener("focusin", start);
    target.addEventListener("focusout", stop);
  });

  /* ---------- Formulaire de contact (prépare un email) ---------- */
  const form = document.getElementById("contact-form");
  if (form) {
    const status = form.querySelector(".form__status");
    const messages = {
      name: "Indiquez votre nom.",
      email: "Indiquez une adresse email valide, par exemple nom@entreprise.com.",
      message: "Écrivez quelques mots sur votre besoin.",
    };
    const check = (input) => {
      const field = input.closest(".field");
      const error = field && field.querySelector(".field__error");
      const valid = input.checkValidity() && input.value.trim() !== "" || !input.required;
      if (field) field.toggleAttribute("data-invalid", !valid);
      input.setAttribute("aria-invalid", String(!valid));
      if (error) error.textContent = valid ? "" : (messages[input.name] || "Champ requis.");
      return valid;
    };
    form.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("blur", () => { if (input.value) check(input); });
      input.addEventListener("input", () => {
        if (input.closest(".field").hasAttribute("data-invalid")) check(input);
      });
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = [...form.querySelectorAll("input[required], textarea[required]")];
      const results = fields.map(check);
      const firstInvalid = fields[results.indexOf(false)];
      if (firstInvalid) {
        firstInvalid.focus();
        if (status) status.textContent = "Certains champs sont à compléter.";
        return;
      }
      const data = new FormData(form);
      const to = form.getAttribute("data-to");
      const subject = (data.get("subject") || "").toString().trim() || "Prise de contact depuis le portfolio";
      const body = [
        data.get("message"),
        "",
        "—",
        data.get("name") + " · " + data.get("email"),
      ].join("\n");
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (status) status.textContent = "Votre messagerie s'ouvre avec le message prêt à envoyer. Rien ne s'ouvre ? Écrivez directement à " + to + ".";
    });
  }

  /* ---------- Galerie et visionneuse (pages projet) ---------- */
  const dialog = document.querySelector(".lightbox");
  const shots = [...document.querySelectorAll("[data-shot]")];
  if (dialog && shots.length && typeof dialog.showModal === "function") {
    const img = dialog.querySelector("img");
    const caption = dialog.querySelector(".lightbox__caption");
    const prev = dialog.querySelector("[data-prev]");
    const next = dialog.querySelector("[data-next]");
    let index = 0;
    let opener = null;
    const show = (i) => {
      index = (i + shots.length) % shots.length;
      const s = shots[index];
      img.src = s.getAttribute("data-full");
      img.alt = s.querySelector("img").alt;
      caption.textContent = s.getAttribute("data-caption") || img.alt;
    };
    if (shots.length < 2) { prev.hidden = true; next.hidden = true; }
    shots.forEach((s, i) => s.addEventListener("click", () => {
      opener = s;
      show(i);
      dialog.showModal();
    }));
    prev.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => { if (opener) opener.focus(); });
  }

  /* ---------- Année du pied de page ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
