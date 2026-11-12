// Demos on the homepage and the Developers page: the typed command, the
// terminal, the gateway diagram and the small live illustrations. They decorate
// content that is already in the page, and each is skipped when its element
// isn't there.
(() => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /** Calls `onChange(true|false)` as the element enters and leaves the viewport. */
  const watch = (el, onChange, threshold = 0.15) => {
    new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), {
      threshold,
    }).observe(el);
  };

  const span = (className, text) => {
    const el = document.createElement("span");
    if (className) el.className = className;
    el.textContent = text;
    return el;
  };

  // ── Hero: a command that retypes itself ────────────────────────────────
  const typed = document.querySelector("[data-typed]");
  if (typed && !reducedMotion) {
    const phrases = JSON.parse(typed.dataset.typed);
    const prefix = "orionpod ".length;
    let index = 0;

    (async () => {
      await sleep(2600);
      for (;;) {
        const current = typed.textContent;
        for (let n = current.length; n >= prefix; n--) {
          typed.textContent = current.slice(0, n);
          await sleep(18);
        }
        index = (index + 1) % phrases.length;
        const next = phrases[index];
        for (let n = prefix; n <= next.length; n++) {
          typed.textContent = next.slice(0, n);
          await sleep(45 + Math.random() * 40);
        }
        await sleep(2400);
      }
    })();
  }

  // ── Terminal ───────────────────────────────────────────────────────────
  const demosEl = document.getElementById("cli-demos");
  const termBody = document.getElementById("term-body");
  if (demosEl && termBody) {
    const demos = JSON.parse(demosEl.textContent).flatMap((g) => g.items);
    const buttons = [...document.querySelectorAll(".cmd[data-demo]")];
    const tour = [
      "serve",
      "ps",
      "launch",
      "gateway",
      "check",
      "pull",
      "run",
      "fit",
    ];
    let current = "serve";
    let run = 0;
    let touring = !reducedMotion;
    let inView = false;

    const progressBar = async (line, total, isCurrent, instant) => {
      const amount = parseFloat(total);
      const unit = total.replace(/[\d.\s]/g, "");
      const fill = span("bar-fill", "");
      const rest = span("bar-rest", "");
      const stats = span("", "");
      line.append(fill, rest, stats);
      const width = 40;
      for (let done = instant ? width : 0; done <= width; done++) {
        fill.textContent = "━".repeat(done);
        rest.textContent = "─".repeat(width - done);
        const eta = Math.ceil(((width - done) / width) * 16);
        stats.textContent = ` ${((amount * done) / width).toFixed(1)} ${unit}/${total} 48.2 MB/s eta ${eta}s`;
        if (!instant) await sleep(38);
        if (!isCurrent()) return;
      }
    };

    const play = async (id, instant = reducedMotion) => {
      const demo = demos.find((d) => d.id === id);
      if (!demo) return;
      const me = ++run;
      const isCurrent = () => me === run;
      current = id;
      buttons.forEach((b) =>
        b.setAttribute("aria-selected", b.dataset.demo === id),
      );

      termBody.textContent = "";
      const command = span("cmdtext", "");
      const caret = span("caret", "");
      termBody.append(span("prompt", "$ "), command, caret);

      if (instant) {
        command.textContent = demo.command;
      } else {
        for (const char of demo.command) {
          command.textContent += char;
          await sleep(14 + Math.random() * 24);
          if (!isCurrent()) return;
        }
        await sleep(340);
        if (!isCurrent()) return;
      }
      caret.remove();
      termBody.append("\n");

      for (const line of demo.lines) {
        if (typeof line === "string") {
          termBody.append(`${line}\n`);
        } else if (line.stream) {
          const out = span("", "");
          termBody.append(out);
          for (const word of line.stream.match(/\S+\s*/g)) {
            out.textContent += word;
            if (!instant) await sleep(45 + Math.random() * 55);
            if (!isCurrent()) return;
          }
          termBody.append("\n");
        } else if (line.progress) {
          const out = span("", "");
          termBody.append(out, "\n");
          await progressBar(out, line.progress, isCurrent, instant);
          if (!isCurrent()) return;
        } else {
          termBody.append(span(line.cls, line.text), "\n");
        }
        if (!instant) await sleep(65);
        if (!isCurrent()) return;
      }
      termBody.append(span("prompt", "$ "), span("caret", ""));
    };

    // Until someone picks a command, the terminal tours the main ones
    const startTour = async () => {
      while (touring) {
        if (!inView || document.hidden) {
          await sleep(400);
          continue;
        }
        await play(current, false);
        if (!touring) return;
        await sleep(3600);
        if (touring && inView) {
          current = tour[(tour.indexOf(current) + 1) % tour.length];
        }
      }
    };

    buttons.forEach((button) =>
      button.addEventListener("click", () => {
        touring = false;
        play(button.dataset.demo);
      }),
    );

    document.getElementById("term-replay")?.addEventListener("click", () => {
      touring = false;
      play(current);
    });

    document.getElementById("term-copy")?.addEventListener("click", (e) => {
      const demo = demos.find((d) => d.id === current);
      window.orionpodCopy?.(demo.command, e.currentTarget);
    });

    watch(
      document.getElementById("term"),
      (visible) => (inView = visible),
      0.4,
    );
    startTour();
  }

  // ── Instances: requests flowing through the gateway ────────────────────
  const flow = document.getElementById("flow");
  if (flow) {
    const SVG = "http://www.w3.org/2000/svg";
    const svg = flow.querySelector(".flow-wires");
    const gateway = document.getElementById("flow-gw");
    const log = document.getElementById("flow-log");
    const clients = [...flow.querySelectorAll("[data-client]")];
    const narrow = window.matchMedia("(max-width: 767px)");
    const wires = new Map();
    let inView = false;

    const instances = [...flow.querySelectorAll("[data-inst]")].map((el) => ({
      el,
      model: el.dataset.model,
      port: el.dataset.port,
      baseTps: parseFloat(el.dataset.tps),
      tps: parseFloat(el.dataset.tps),
      requests: Number(el.dataset.requests),
      uptime: Number(el.dataset.uptime),
      origin: el.querySelector("[data-inst-state]").textContent.split("· ")[1],
      state: "idle",
      active: 0,
      onDemand: false,
      ready: Promise.resolve(),
    }));

    const formatUptime = (secs) => {
      if (secs < 60) return `${secs}s`;
      if (secs < 3600) return `${Math.floor(secs / 60)}m ${secs % 60}s`;
      return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
    };

    const render = (inst) => {
      const { el } = inst;
      const stopped = inst.state === "stopped";
      el.dataset.state = inst.state;
      el.querySelector("[data-inst-state]").textContent = {
        idle: `idle · ${inst.origin}`,
        busy: `busy (${inst.active}) · ${inst.origin}`,
        loading: inst.onDemand ? "starting on demand" : "loading",
        stopped: "stopped",
      }[inst.state];
      el.querySelector("[data-inst-requests]").textContent = inst.requests;
      el.querySelector("[data-inst-tps]").textContent =
        inst.baseTps && !stopped ? inst.tps.toFixed(1) : "-";
      el.querySelector("[data-inst-uptime]").textContent = stopped
        ? "-"
        : formatUptime(inst.uptime);
      const toggle = el.querySelector("[data-inst-toggle]");
      toggle.title = stopped ? "Start" : "Stop";
      toggle.setAttribute("aria-label", `${toggle.title} ${inst.model}`);
      toggle
        .querySelector("iconify-icon")
        .setAttribute("icon", stopped ? "lucide:play" : "lucide:square");
    };

    // Wires are drawn from where the boxes actually are, so the diagram
    // works side by side on a wide screen and stacked on a narrow one
    const layout = () => {
      const box = flow.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      const place = (el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - box.left,
          right: r.right - box.left,
          top: r.top - box.top,
          bottom: r.bottom - box.top,
          cx: r.left - box.left + r.width / 2,
          cy: r.top - box.top + r.height / 2,
        };
      };
      const wire = (key, d) => {
        let path = wires.get(key);
        if (!path) {
          path = document.createElementNS(SVG, "path");
          svg.prepend(path);
          wires.set(key, path);
        }
        path.setAttribute("d", d);
      };

      const g = place(gateway);
      clients.forEach((client, i) => {
        const c = place(client);
        if (narrow.matches) {
          const bend = (g.top - c.bottom) / 2;
          wire(
            `client-${i}`,
            `M${c.cx} ${c.bottom} C${c.cx} ${c.bottom + bend} ${g.cx} ${g.top - bend} ${g.cx} ${g.top}`,
          );
        } else {
          const bend = (g.left - c.right) / 2;
          wire(
            `client-${i}`,
            `M${c.right} ${c.cy} C${c.right + bend} ${c.cy} ${g.left - bend} ${g.cy} ${g.left} ${g.cy}`,
          );
        }
      });
      instances.forEach((inst, i) => {
        const t = place(inst.el);
        if (narrow.matches) {
          const rail = t.left - 10;
          const drop = g.bottom + 16;
          wire(
            `inst-${i}`,
            `M${g.cx} ${g.bottom} L${g.cx} ${drop} L${rail} ${drop} L${rail} ${t.cy} L${t.left} ${t.cy}`,
          );
        } else {
          const bend = (t.left - g.right) / 2;
          wire(
            `inst-${i}`,
            `M${g.right} ${g.cy} C${g.right + bend} ${g.cy} ${t.left - bend} ${t.cy} ${t.left} ${t.cy}`,
          );
        }
      });
    };

    /** Moves a packet along a wire. */
    const travel = (key, ms) =>
      new Promise((resolve) => {
        const path = wires.get(key);
        if (!path || reducedMotion) return resolve();
        const packet = document.createElementNS(SVG, "circle");
        packet.setAttribute("r", "3.5");
        packet.setAttribute("class", "packet");
        svg.append(packet);
        path.classList.add("on");
        const length = path.getTotalLength();
        const started = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - started) / ms);
          const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
          const point = path.getPointAtLength(length * eased);
          packet.setAttribute("cx", point.x);
          packet.setAttribute("cy", point.y);
          if (t < 1) return requestAnimationFrame(step);
          packet.remove();
          setTimeout(() => path.classList.remove("on"), 260);
          resolve();
        };
        requestAnimationFrame(step);
      });

    const logLine = (html) => {
      const line = document.createElement("div");
      line.innerHTML = html;
      log.append(line);
      while (log.children.length > 4) log.firstChild.remove();
      return line;
    };

    const start = (inst, onDemand) => {
      inst.state = "loading";
      inst.onDemand = onDemand;
      render(inst);
      inst.ready = sleep(reducedMotion ? 0 : 1100).then(() => {
        if (inst.state !== "loading") return;
        inst.state = "idle";
        inst.uptime = 0;
        inst.origin = onDemand ? "gateway" : "app";
        render(inst);
      });
      return inst.ready;
    };

    const stop = (inst) => {
      inst.state = "stopped";
      inst.active = 0;
      render(inst);
    };

    const send = async (client) => {
      const inst = instances.find((i) => i.model === client.dataset.model);
      client.classList.add("sent");
      setTimeout(() => client.classList.remove("sent"), 520);
      const line = logLine(
        `<b>POST ${client.dataset.route}</b>  model=${inst.model}`,
      );

      await travel(`client-${clients.indexOf(client)}`, 620);
      gateway.classList.add("hit");
      setTimeout(() => gateway.classList.remove("hit"), 320);

      if (inst.state === "stopped") {
        line.innerHTML += `  <u>starting :${inst.port} on demand</u>`;
        await start(inst, true);
      } else if (inst.state === "loading") {
        await inst.ready;
      }
      await travel(`inst-${instances.indexOf(inst)}`, 520);
      if (inst.state === "stopped" || inst.state === "loading") return;

      inst.active += 1;
      inst.state = "busy";
      if (inst.baseTps) inst.tps = inst.baseTps * (0.94 + Math.random() * 0.1);
      render(inst);

      const took = 700 + Math.random() * 1100;
      await sleep(took);
      if (inst.state !== "busy") return;
      inst.active = Math.max(0, inst.active - 1);
      inst.requests += 1;
      if (inst.active === 0) inst.state = "idle";
      render(inst);
      // Embeddings come back in milliseconds; the card just stays lit long enough to see
      const shown = inst.baseTps ? took : 30 + Math.random() * 60;
      line.innerHTML +=
        `  → :${inst.port}  <i>200</i>  ${(shown / 1000).toFixed(2)} s` +
        (inst.baseTps ? `  ${inst.tps.toFixed(1)} tok/s` : "");
    };

    clients.forEach((client) =>
      client.addEventListener("click", () => send(client)),
    );

    instances.forEach((inst) => {
      inst.el
        .querySelector("[data-inst-toggle]")
        .addEventListener("click", () => {
          if (inst.state === "stopped") start(inst, false);
          else stop(inst);
        });
      render(inst);
    });

    new ResizeObserver(layout).observe(flow);
    layout();

    setInterval(() => {
      if (!inView) return;
      instances.forEach((inst) => {
        if (inst.state === "stopped") return;
        inst.uptime += 1;
        inst.el.querySelector("[data-inst-uptime]").textContent = formatUptime(
          inst.uptime,
        );
      });
    }, 1000);

    // Background traffic while the demo is on screen
    const traffic = () => {
      if (inView && !document.hidden) {
        send(clients[Math.floor(Math.random() * clients.length)]);
      }
      setTimeout(traffic, 1500 + Math.random() * 1700);
    };

    watch(flow, (visible) => (inView = visible));
    if (!reducedMotion) setTimeout(traffic, 900);
  }

  // ── Request inspector: what else the model considered for a token ──────
  const tokens = document.getElementById("tokens");
  const tip = document.getElementById("tok-tip");
  if (tokens && tip) {
    const host = tip.parentElement;

    const hide = () => {
      tip.classList.remove("show");
      tokens.querySelector(".tok.on")?.classList.remove("on");
    };

    const show = (token) => {
      hide();
      tip.replaceChildren();
      const title = document.createElement("div");
      title.className = "panel-label";
      title.style.marginBottom = "0.4rem";
      title.textContent = "Likeliest tokens";
      tip.append(title);
      for (const [text, percent] of JSON.parse(token.dataset.alts)) {
        const row = document.createElement("div");
        row.className = "tok-tip-row";
        const bar = document.createElement("s");
        const fill = document.createElement("i");
        fill.style.width = `${percent}%`;
        bar.append(fill);
        const share = span("", `${percent}%`);
        share.style.textAlign = "right";
        row.append(span("", JSON.stringify(text)), bar, share);
        tip.append(row);
      }
      const box = host.getBoundingClientRect();
      const at = token.getBoundingClientRect();
      const left = at.left - box.left + at.width / 2 - tip.offsetWidth / 2;
      tip.style.left = `${clamp(left, 0, box.width - tip.offsetWidth)}px`;
      tip.style.top = `${at.bottom - box.top + 8}px`;
      tip.classList.add("show");
      token.classList.add("on");
    };

    const tokenAt = (e) => e.target.closest?.(".tok");
    tokens.addEventListener(
      "pointerover",
      (e) => tokenAt(e) && show(tokenAt(e)),
    );
    tokens.addEventListener("pointerleave", hide);
    tokens.addEventListener("focusin", (e) => tokenAt(e) && show(tokenAt(e)));
    tokens.addEventListener("focusout", hide);
    tokens.addEventListener("click", (e) => tokenAt(e) && show(tokenAt(e)));

    // Show one once, so it's clear the tokens can be explored
    if (!reducedMotion) {
      let hinted = false;
      watch(
        tokens,
        async (visible) => {
          if (!visible || hinted) return;
          hinted = true;
          await sleep(900);
          const unsure = tokens.querySelector('.tok[data-c="mid"]');
          if (!unsure || tokens.matches(":hover")) return;
          show(unsure);
          await sleep(2600);
          if (!tokens.matches(":hover")) hide();
        },
        0.9,
      );
    }
  }

  // ── Features: live tokens/s chart ──────────────────────────────────────
  const spark = document.getElementById("spark");
  if (spark) {
    const line = spark.querySelector(".line");
    const area = spark.querySelector(".area");
    const readout = document.getElementById("spark-value");
    const points = 28;
    const data = Array.from(
      { length: points },
      (_, i) => 42 + Math.sin(i / 2.5) * 3.5 + Math.random() * 2,
    );
    let inView = false;

    const draw = () => {
      const xy = data.map((value, i) => [
        (i * 200) / (points - 1),
        42 - ((clamp(value, 30, 54) - 30) / 24) * 38,
      ]);
      let d = `M${xy[0][0]} ${xy[0][1]}`;
      for (let i = 1; i < xy.length - 1; i++) {
        const midX = (xy[i][0] + xy[i + 1][0]) / 2;
        const midY = (xy[i][1] + xy[i + 1][1]) / 2;
        d += ` Q${xy[i][0]} ${xy[i][1]} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
      }
      const last = xy[xy.length - 1];
      d += ` L${last[0]} ${last[1].toFixed(1)}`;
      line.setAttribute("d", d);
      area.setAttribute("d", `${d} L200 44 L0 44 Z`);
      readout.textContent = data[points - 1].toFixed(1);
    };

    draw();
    watch(spark, (visible) => (inView = visible));
    if (!reducedMotion) {
      setInterval(() => {
        if (!inView || document.hidden) return;
        const next = data[points - 1] + (Math.random() - 0.5) * 5;
        data.push(clamp(next, 34, 52));
        data.shift();
        draw();
      }, 700);
    }
  }

  // ── Numbers that count up when they come into view ─────────────────────
  if (!reducedMotion) {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      let done = false;
      watch(el, (visible) => {
        if (!visible || done) return;
        done = true;
        const started = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - started) / 1300);
          el.textContent = (target * (1 - (1 - t) ** 3)).toFixed(decimals);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    });
  }

  // ── Model lab: a quantize job working through its tensors ──────────────
  const jobMeter = document.getElementById("job-meter");
  const jobDone = document.getElementById("job-done");
  if (jobMeter && jobDone && !reducedMotion) {
    const total = 339;
    let done = Number(jobDone.textContent);
    let rest = 0;
    let inView = false;
    watch(jobMeter, (visible) => (inView = visible));
    setInterval(() => {
      if (!inView || document.hidden) return;
      if (done >= total) {
        rest += 1;
        if (rest < 4) return;
        rest = 0;
        done = 0;
      } else {
        done = Math.min(total, done + 3 + Math.floor(Math.random() * 6));
      }
      jobDone.textContent = done;
      jobMeter.firstElementChild.style.setProperty(
        "--w",
        `${(done / total) * 100}%`,
      );
    }, 400);
  }
})();
