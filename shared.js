// ===== NOEL DIVISION — shared script (nav, lights, snow, countdown) =====
(function () {
  const $ = id => document.getElementById(id);

  // ---- pages in the menu ----
  const PAGES = [
    ["home.html",        "Home"],
    ["list-engine.html", "List Engine", "alert"],
    ["vault.html",       "Frost Vault"],
    ["staff.html",       "Staff Directory"],
    ["news.html",        "Workshop News"],
    ["sleigh.html",      "Sleigh Ops"],
    ["helpdesk.html",    "IT Helpdesk"]
  ];

  // ---- decorations ----
  document.body.insertAdjacentHTML("afterbegin",
    '<canvas id="snow"></canvas><div class="lights" id="lights"></div><div class="drift"></div>');

  const colours = ["r", "g", "y", "b"];
  const n = Math.max(10, Math.floor(window.innerWidth / 48));
  for (let i = 0; i < n; i++) {
    const b = document.createElement("span");
    b.className = "bulb " + colours[i % 4];
    $("lights").appendChild(b);
  }

  (function snow() {
    const c = $("snow"), ctx = c.getContext("2d");
    let W, H, flakes = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function size() {
      W = c.width = window.innerWidth; H = c.height = window.innerHeight;
      const count = Math.min(140, Math.floor(W / 9));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 2.2 + 0.6, s: Math.random() * 0.6 + 0.3, d: Math.random() * Math.PI * 2
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(234,246,255,0.8)";
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (!reduce) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.4;
          if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
        }
      }
      ctx.fill();
      if (!reduce) requestAnimationFrame(draw);
    }
    size(); draw();
    window.addEventListener("resize", () => { size(); if (reduce) draw(); });
  })();

  // ---- header + menu (on every page except the login page) ----
  const slot = $("topbar");
  if (slot) {
    let user = "GUEST ELF";
    try { user = sessionStorage.getItem("noelUser") || user; } catch (e) {}
    const here = location.pathname.split("/").pop() || "home.html";
    const links = PAGES.map(([href, label, cls]) =>
      `<a href="${href}" class="${href === here ? "active" : ""} ${cls || ""}">${label}</a>`).join("");
    slot.innerHTML =
      `<div class="candy"><div class="header">
         <span class="brand">❄ NOEL DIVISION</span>
         <span class="user">LOGGED IN: ${user.replace(/[<>&"]/g, "")} · <a href="index.html" id="logout">log out</a></span>
       </div></div>
       <nav class="menu">${links}</nav>`;
    $("logout").addEventListener("click", () => { try { sessionStorage.removeItem("noelUser"); } catch (e) {} });
  }

  const foot = $("footer");
  if (foot) foot.innerHTML = "<footer>NOEL DIVISION INTRANET · North Pole Archives · Internal use only · Report suspicious activity to IT Helpdesk (ext. 2512)</footer>";

  // ---- Christmas Eve countdown (any element with class "countdown") ----
  const cds = document.querySelectorAll(".countdown");
  if (cds.length) {
    const now = new Date();
    let target = new Date(now.getFullYear(), 11, 24, 18, 0, 0); // 24 Dec, 6pm local
    if (now > new Date(now.getFullYear(), 11, 26)) target = new Date(now.getFullYear() + 1, 11, 24, 18, 0, 0);
    const tick = () => {
      let ms = target - new Date();
      const txt = ms <= 0 ? "SLEIGH HAS DEPARTED" : (() => {
        const d = Math.floor(ms / 864e5); ms -= d * 864e5;
        const h = Math.floor(ms / 36e5);  ms -= h * 36e5;
        const m = Math.floor(ms / 6e4);   ms -= m * 6e4;
        const s = Math.floor(ms / 1e3);
        const p = x => String(x).padStart(2, "0");
        return `${d}d ${p(h)}h ${p(m)}m ${p(s)}s`;
      })();
      cds.forEach(el => el.textContent = txt);
    };
    tick(); setInterval(tick, 1000);
  }
})();
