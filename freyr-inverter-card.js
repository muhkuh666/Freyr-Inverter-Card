/*
 * Freyr Inverter Card – Home Assistant Lovelace card
 * for Growatt inverters running OpenInverterGateway (ShineWiFi-X stick).
 * MIT © muhkuh666 – https://buymeacoffee.com/muhkuh666
 */
const FREYR_VERSION = "1.2.0";

const FREYR_I18N = {
  en: {
    title: "Balcony PV", output: "Output", of: "of", today: "Today", total: "Total",
    peak: "Peak today", runtime: "Runtime today", pv_total: "PV total", eff: "Efficiency",
    pv: "PV1", inverter: "Inverter", grid: "Grid",
    status: "Status", derating: "Derating", fault: "Fault", code: "Code", online_since: "Online since",
    offline_since: "Offline since", inv_status: "Inverter status", chart: "Today's power curve", chart_bars: "Energy per hour",
    control: "Control", power_limit: "Power limit", restart: "Restart stick", sync: "Sync time",
    sure: "Sure?", done: "Sent ✓", diagnostics: "Stick diagnostics", wifi: "WiFi", uptime: "Uptime",
    modbus: "Modbus errors", firmware: "Firmware", ip: "IP address", memory: "Free memory",
    last_event: "Last event", last_restart: "Last restart", rate: "Active power rate",
    eff_total: "Efficiency total", sleeping: "Freyr is resting",
    producing: "Producing", waiting: "Waiting", normal: "Normal", faultst: "Fault", offline: "Offline",
    no_derating: "No derating", no_fault: "No fault", no_data: "No production yet today",
    not_found: "No OpenInverterGateway entities found. Pick the device in the card editor.",
  },
  de: {
    title: "Balkonkraftwerk", output: "Leistung", of: "von", today: "Heute", total: "Gesamt",
    peak: "Peak heute", runtime: "Laufzeit heute", pv_total: "PV gesamt", eff: "Wirkungsgrad",
    pv: "PV1", inverter: "Wechselrichter", grid: "Netz",
    status: "Status", derating: "Drosselung", fault: "Fehler", code: "Code", online_since: "Online seit",
    offline_since: "Offline seit", inv_status: "WR-Status", chart: "Leistungsverlauf heute", chart_bars: "Energie pro Stunde",
    control: "Steuerung", power_limit: "Leistungsgrenze", restart: "Stick neu starten", sync: "Zeit synchr.",
    sure: "Sicher?", done: "Gesendet ✓", diagnostics: "Stick-Diagnose", wifi: "WLAN", uptime: "Laufzeit",
    modbus: "Modbus-Fehler", firmware: "Firmware", ip: "IP-Adresse", memory: "Freier Speicher",
    last_event: "Letztes Ereignis", last_restart: "Letzter Neustart", rate: "Wirkleistungsrate",
    eff_total: "Wirkungsgrad gesamt", sleeping: "Freyr ruht",
    producing: "Produziert", waiting: "Wartend", normal: "Normal", faultst: "Fehler", offline: "Offline",
    no_derating: "Keine Drosselung", no_fault: "Kein Fehler", no_data: "Heute noch keine Produktion",
    not_found: "Keine OpenInverterGateway-Entitäten gefunden. Bitte im Karten-Editor das Gerät wählen.",
  },
};

// key -> entity names as published by OpenInverterGateway (lower case, without device prefix)
const FREYR_MAP = {
  output_power: ["output power"], input_power: ["input power"],
  pv1_voltage: ["pv1 voltage"], pv1_current: ["pv1 input current"], pv1_power: ["pv1 input power"],
  grid_voltage: ["l1 three phase grid voltage", "grid voltage"],
  grid_current: ["l1 three phase grid output current", "grid output current"],
  grid_power: ["l1 three phase grid output power", "grid output power"],
  temp: ["inverter temperature"], ipm_temp: ["temperature inside ipm"],
  today: ["today generate energy"], today_calc: ["energy today (calculated)"],
  total: ["total generate energy"], pv_total: ["pv energy total"],
  status: ["status"], inverter_status: ["inverter status"], active: ["inverter active"],
  online_since: ["inverter online since"], offline_since: ["inverter offline since"],
  derating: ["derating"], derating_mode: ["derating mode"],
  fault: ["fault"], fault_code: ["fault code"], fault_sub_code: ["fault sub code"],
  efficiency: ["efficiency"], efficiency_total: ["efficiency total"],
  peak_power: ["peak power today"], peak_time: ["peak power time"], prod_time: ["production time today"],
  power_limit: ["power limit"], restart: ["restart stick"], sync: ["sync inverter time"],
  active_power_rate: ["active power rate"], firmware: ["firmware"], free_memory: ["free memory"],
  ip: ["ip address"], last_event: ["last event"], last_restart: ["last restart"],
  modbus_errors: ["modbus errors"], online: ["online"], uptime: ["uptime"], wifi: ["wifi signal"],
};

const FREYR_THEMES = {
  gold: {
    bg: "radial-gradient(120% 70% at 50% 0%,#3a2410 0%,#1d140c 45%,#120d09 100%)", fg: "#fff4dc", mut: "rgba(255,236,200,.62)",
    a1: "#ffb938", a2: "#ff7a2f", hi: "#fff6d0", line: "rgba(255,200,120,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.18)",
    glow: "rgba(255,170,60,.28)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ff8f80", border: "rgba(255,185,56,.18)",
  },
  aurora: {
    bg: "radial-gradient(120% 70% at 50% 0%,#0d3433 0%,#0a1a22 50%,#070d14 100%)", fg: "#e6fff8", mut: "rgba(200,255,240,.6)",
    a1: "#3ee6b0", a2: "#3a8dff", hi: "#d9fff3", line: "rgba(120,255,220,.13)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(60,230,180,.22)", ok: "#7ff0b8", warn: "#ffd36a", bad: "#ff8f80", border: "rgba(62,230,176,.2)",
  },
  ember: {
    bg: "radial-gradient(120% 70% at 50% 0%,#40120b 0%,#1e0b08 48%,#100706 100%)", fg: "#ffece4", mut: "rgba(255,220,205,.6)",
    a1: "#ff5a36", a2: "#c2183a", hi: "#ffe0c2", line: "rgba(255,120,90,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(255,80,40,.28)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ffb0a0", border: "rgba(255,90,54,.2)",
  },
  frost: {
    bg: "linear-gradient(180deg,#ffffff 0%,#eef5fb 55%,#e3edf6 100%)", fg: "#1b2a38", mut: "rgba(27,42,56,.58)",
    a1: "#2f9bff", a2: "#6a5cff", hi: "#0d3f73", line: "rgba(30,80,140,.12)", tile: "rgba(255,255,255,.75)", sec: "rgba(255,255,255,.6)",
    glow: "rgba(80,170,255,.22)", ok: "#1f9d55", warn: "#c77700", bad: "#d93b2b", border: "rgba(47,155,255,.2)",
  },
  midnight: {
    bg: "#15171c", fg: "#e8eaf0", mut: "rgba(232,234,240,.55)",
    a1: "#f5c542", a2: "#e0a92a", hi: "#ffffff", line: "rgba(255,255,255,.08)", tile: "rgba(255,255,255,.035)", sec: "rgba(255,255,255,.025)",
    glow: "transparent", ok: "#8fd88f", warn: "#f5c542", bad: "#ff8f80", border: "rgba(255,255,255,.06)",
  },
  inferno: {
    bg: "radial-gradient(120% 70% at 50% 0%,#3d0a18 0%,#1a040b 48%,#100206 100%)", fg: "#ffe8ee", mut: "rgba(255,210,222,.6)",
    a1: "#ff2d55", a2: "#ff9f0a", hi: "#ffe0e8", line: "rgba(255,90,120,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(255,45,85,.26)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ffb0a0", border: "rgba(255,45,85,.2)",
  },
  muspel: {
    bg: "radial-gradient(120% 70% at 50% 0%,#33220a 0%,#170f05 48%,#0b0702 100%)", fg: "#fff4dc", mut: "rgba(255,236,200,.6)",
    a1: "#ff7a00", a2: "#ffd60a", hi: "#fff2c8", line: "rgba(255,180,60,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(255,140,0,.28)", ok: "#9be59b", warn: "#ffd60a", bad: "#ff8f80", border: "rgba(255,122,0,.2)",
  },
  glacier: {
    bg: "radial-gradient(120% 70% at 50% 0%,#0c2d47 0%,#06192a 48%,#020a12 100%)", fg: "#e6f6ff", mut: "rgba(200,235,255,.6)",
    a1: "#4fc3f7", a2: "#0288d1", hi: "#e0f6ff", line: "rgba(80,190,255,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(79,195,247,.24)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ff8f80", border: "rgba(79,195,247,.2)",
  },
  dark: {
    bg: "#1c2026", fg: "#e6e8eb", mut: "#9aa3ad",
    a1: "var(--accent-color,#ff9800)", a2: "var(--primary-color,#03a9f4)", hi: "#ffffff", line: "rgba(255,255,255,.12)", tile: "rgba(255,255,255,.045)", sec: "rgba(255,255,255,.03)",
    glow: "transparent", ok: "#8fd88f", warn: "#ffcf6a", bad: "#ff8f80", border: "rgba(255,255,255,.06)",
  },
  light: {
    bg: "#ffffff", fg: "#1d2229", mut: "#6b7480",
    a1: "var(--accent-color,#ff9800)", a2: "var(--primary-color,#03a9f4)", hi: "#1d2229", line: "rgba(0,0,0,.1)", tile: "rgba(0,0,0,.035)", sec: "rgba(0,0,0,.025)",
    glow: "transparent", ok: "#2e9d4f", warn: "#c77700", bad: "#d93b2b", border: "rgba(0,0,0,.08)",
  },
  ha: {
    bg: "var(--ha-card-background,var(--card-background-color,#fff))", fg: "var(--primary-text-color,#212121)", mut: "var(--secondary-text-color,#727272)",
    a1: "var(--accent-color,#ff9800)", a2: "var(--primary-color,#03a9f4)", hi: "var(--primary-text-color,#212121)", line: "var(--divider-color,rgba(127,127,127,.2))",
    tile: "rgba(127,127,127,.07)", sec: "rgba(127,127,127,.05)", glow: "transparent",
    ok: "var(--success-color,#43a047)", warn: "var(--warning-color,#ffa600)", bad: "var(--error-color,#db4437)", border: "var(--ha-card-border-color,var(--divider-color,transparent))",
  },
};

const FREYR_TILES = ["today", "total", "peak", "runtime", "pv_total", "efficiency"];

const FREYR_DEFAULTS = {
  max_power: 800,
  power_source: "auto",
  theme: "gold",
  gauge_style: "ring",
  chart_type: "area",
  chart_height: 130,
  compact: false,
  animations: true,
  show_rays: true,
  show_header: true,
  show_gauge: true,
  show_tiles: true,
  tiles: ["today", "total", "peak", "runtime"],
  show_flow: true,
  show_chart: true,
  show_status: true,
  show_control: true,
  show_diagnostics: true,
};

class FreyrInverterCard extends HTMLElement {
  static getConfigElement() { return document.createElement("freyr-inverter-card-editor"); }
  static getStubConfig() { return { max_power: 800 }; }

  setConfig(config) {
    this._config = { ...FREYR_DEFAULTS, ...(config || {}) };
    this._ents = null;
    this._sig = "";
    this._hist = null;
    this._histAt = 0;
    this._armed = {};
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
      this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
      this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
    }
    if (this._hass) this.hass = this._hass;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (!this._ents) this._resolve();
    const ents = this._ents || {};
    const sig = [hass.language, this._histAt, Object.values(ents).map((e) => {
      const s = hass.states[e]; return s ? s.state + "|" + s.last_changed : "-";
    }).join(";")].join("#");
    if (sig !== this._sig && !this._dragging) { this._sig = sig; this._render(); }
    this._loadHistory();
  }

  getCardSize() { return 9; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  /* ---------- entity discovery ---------- */
  _resolve() {
    const h = this._hass;
    const reg = h.entities || {};
    let dev = this._config.device;
    const fname = (eid) => ((h.states[eid] && h.states[eid].attributes.friendly_name) || "").toLowerCase().trim();
    if (!dev) {
      for (const eid of Object.keys(reg)) {
        const fn = fname(eid);
        if ((fn.endsWith("restart stick") || fn.endsWith("pv1 voltage") || fn.endsWith("total generate energy")) && reg[eid].device_id) {
          dev = reg[eid].device_id; break;
        }
      }
    }
    const devObj = dev && h.devices ? h.devices[dev] : null;
    const devName = devObj ? (devObj.name_by_user || devObj.name || "").toLowerCase().trim() : "";
    const cands = Object.keys(h.states).filter((eid) => (dev ? reg[eid] && reg[eid].device_id === dev : true));
    const ents = {};
    const best = {};
    for (const eid of cands) {
      let fn = fname(eid);
      if (devName && fn.startsWith(devName)) fn = fn.slice(devName.length).trim();
      let hitKey = null, hitLen = 0;
      for (const [key, names] of Object.entries(FREYR_MAP)) {
        for (const n of names) {
          if ((fn === n || fn.endsWith(" " + n)) && n.length > hitLen) { hitKey = key; hitLen = n.length; }
        }
      }
      if (hitKey && (!best[hitKey] || hitLen > best[hitKey])) { ents[hitKey] = eid; best[hitKey] = hitLen; }
    }
    // manual overrides – only if the entity really exists
    for (const [k, v] of Object.entries(this._config.entities || {})) {
      if (typeof v === "string" && h.states[v]) ents[k] = v;
    }
    this._deviceName = devObj ? devObj.name_by_user || devObj.name : null;
    if (Object.keys(ents).length >= 3) this._ents = ents;
  }

  /* ---------- helpers ---------- */
  _t(k) { const l = ((this._hass && this._hass.language) || "en").slice(0, 2); return (FREYR_I18N[l] || FREYR_I18N.en)[k] || FREYR_I18N.en[k] || k; }
  _st(k) { const e = this._ents && this._ents[k]; return e ? this._hass.states[e] : undefined; }
  _num(k) { const s = this._st(k); if (!s) return NaN; const v = parseFloat(s.state); return isNaN(v) ? NaN : v; }
  _unit(k) { const s = this._st(k); return (s && s.attributes.unit_of_measurement) || ""; }
  _valid(k) { const s = this._st(k); return !!s && !["unknown", "unavailable", ""].includes(s.state); }
  _fmt(v, d = 0) {
    if (isNaN(v)) return "–";
    return new Intl.NumberFormat(this._hass.language, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  }
  _val(k, d) {
    if (!this._valid(k)) return "–";
    const s = this._st(k);
    if (s.attributes.device_class === "duration" || ["h", "min", "s", "d"].includes(this._unit(k))) return this._dur(k);
    const n = this._num(k);
    return isNaN(n) || !/^-?[\d.]+(e-?\d+)?$/i.test(s.state.trim()) ? this._esc(s.state) : `${this._fmt(n, d)} ${this._unit(k)}`.trim();
  }
  // duration sensors: numeric value + unit (h/min/s/d) -> "5h 12m"; text stays as is
  _dur(k) {
    if (!this._valid(k)) return "–";
    const s = this._st(k);
    const n = parseFloat(s.state);
    if (isNaN(n) || !/^-?[\d.]+(e-?\d+)?$/i.test(s.state.trim())) return this._esc(s.state);
    const mult = { d: 86400, h: 3600, min: 60, s: 1, ms: 0.001 }[s.attributes.unit_of_measurement || "h"] ?? 3600;
    let sec = Math.round(n * mult);
    const d = Math.floor(sec / 86400); sec -= d * 86400;
    const h = Math.floor(sec / 3600); sec -= h * 3600;
    const m = Math.floor(sec / 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
    if (m > 0) return `${m}m`;
    return `${sec}s`;
  }
  _esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  _ent(k) { return this._ents && this._ents[k] ? `data-entity="${this._ents[k]}"` : ""; }
  _rel(k) {
    if (!this._valid(k)) return "–";
    const t = new Date(this._st(k).state).getTime();
    if (isNaN(t)) return this._esc(this._st(k).state);
    const diff = (Date.now() - t) / 1000;
    try {
      const rtf = new Intl.RelativeTimeFormat(this._hass.language, { numeric: "auto" });
      const a = Math.abs(diff);
      if (a < 3600) return rtf.format(-Math.round(diff / 60), "minute");
      if (a < 86400) return rtf.format(-Math.round(diff / 3600), "hour");
      return rtf.format(-Math.round(diff / 86400), "day");
    } catch (e) { return new Date(t).toLocaleString(); }
  }
  _tr(v) {
    const m = { waiting: "waiting", normal: "normal", fault: "faultst", "no derating": "no_derating", "no fault": "no_fault" };
    const k = m[String(v).toLowerCase()];
    return k ? this._t(k) : v;
  }

  // which entity drives the big number + chart
  _powerKey() {
    const src = this._config.power_source || "auto";
    if (src !== "auto" && this._ents[src]) return src;
    const out = this._num("output_power"), g = this._num("grid_power");
    if (this._ents.output_power && (out > 0 || !(g > 0))) return "output_power";
    if (this._ents.grid_power) return "grid_power";
    return this._ents.output_power ? "output_power" : "pv1_power";
  }
  _power() { const v = this._num(this._powerKey()); return isNaN(v) ? 0 : v; }

  _mode() {
    const online = this._st("online");
    if (online && online.state === "off") return "offline";
    const s = this._st("status");
    const st = s ? s.state.toLowerCase() : "";
    const fc = this._num("fault_code");
    if (st.includes("fault") || (!isNaN(fc) && fc > 0)) return "fault";
    if (this._power() > 0 || st === "normal") return "producing";
    return "waiting";
  }

  _themeVars() {
    const c = this._config;
    const th = { ...(FREYR_THEMES[c.theme === "auto" ? "ha" : c.theme] || FREYR_THEMES.gold) };
    const rgb = (v) => Array.isArray(v) && v.length === 3 ? `rgb(${v.join(",")})` : typeof v === "string" && v ? v : null;
    if (rgb(c.accent_color)) th.a1 = rgb(c.accent_color);
    if (rgb(c.accent_color_2)) th.a2 = rgb(c.accent_color_2);
    return Object.entries(th).map(([k, v]) => `--${k}:${v}`).join(";");
  }

  /* ---------- history ---------- */
  async _loadHistory() {
    if (!this._config.show_chart || !this._ents) return;
    const keys = (this._config.power_source || "auto") === "auto" ? ["output_power", "grid_power"] : [this._config.power_source];
    const ids = keys.map((k) => this._ents[k]).filter(Boolean);
    if (!ids.length) return;
    if (this._histBusy || Date.now() - this._histAt < 5 * 60 * 1000) return;
    this._histBusy = true;
    try {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const res = await this._hass.callWS({
        type: "history/history_during_period", start_time: start.toISOString(),
        entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      let bestPts = [], bestMax = -1;
      for (const id of ids) {
        const pts = [];
        for (const p of res[id] || []) {
          const v = parseFloat(p.s); const t = (p.lu || p.lc) * 1000;
          if (!isNaN(v) && t) pts.push([Math.max(t, start.getTime()), v]);
        }
        const mx = pts.reduce((a, p) => Math.max(a, p[1]), 0);
        if (mx > bestMax) { bestMax = mx; bestPts = pts; }
      }
      this._hist = bestPts;
    } catch (e) { this._hist = this._hist || []; }
    this._histAt = Date.now();
    this._histBusy = false;
    this._sig = ""; this.hass = this._hass;
  }

  /* ---------- events ---------- */
  _onClick(e) {
    const btn = e.target.closest("[data-action]");
    if (btn) {
      const a = btn.dataset.action;
      if (!this._armed[a]) {
        this._armed[a] = true; btn.classList.add("armed"); btn.querySelector("span").textContent = this._t("sure");
        clearTimeout(this["_arm" + a]);
        this["_arm" + a] = setTimeout(() => { this._armed[a] = false; this._sig = ""; this.hass = this._hass; }, 4000);
        return;
      }
      this._armed[a] = false;
      this._hass.callService("button", "press", { entity_id: this._ents[a] });
      btn.classList.remove("armed"); btn.classList.add("done"); btn.querySelector("span").textContent = this._t("done");
      setTimeout(() => { this._sig = ""; this.hass = this._hass; }, 2500);
      return;
    }
    if (e.target.closest("input") || e.target.closest("a")) return;
    const el = e.target.closest("[data-entity]");
    if (el) {
      const ev = new Event("hass-more-info", { bubbles: true, composed: true });
      ev.detail = { entityId: el.dataset.entity };
      this.dispatchEvent(ev);
    }
  }
  _onInput(e) {
    if (e.target.id !== "limit") return;
    this._dragging = true;
    const o = this.shadowRoot.getElementById("limitval"); if (o) o.textContent = e.target.value + " %";
  }
  _onChange(e) {
    if (e.target.id !== "limit") return;
    this._dragging = false;
    this._hass.callService("number", "set_value", { entity_id: this._ents.power_limit, value: Number(e.target.value) });
  }

  /* ---------- render parts ---------- */
  _stateLabel(mode) {
    return mode === "producing" ? this._t("producing") : mode === "waiting" ? this._t("sleeping") : this._t(mode === "fault" ? "faultst" : "offline");
  }

  _gauge(mode) {
    const c = this._config;
    const p = this._power();
    const max = Number(c.max_power) || 800;
    const r = Math.max(0, Math.min(1, p / max));
    const lim = this._num("power_limit");
    const center = `
      <div class="big">${this._fmt(p)}<small> W</small></div>
      <div class="sub">${this._t("of")} ${this._fmt(max)} W · ${this._fmt(r * 100)} %</div>
      <div class="state">${this._stateLabel(mode)}</div>`;
    const grad = `<linearGradient id="fg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a1)"/></linearGradient>
      <radialGradient id="core"><stop offset="0" style="stop-color:var(--glow)"/><stop offset="1" stop-color="transparent" stop-opacity="0"/></radialGradient>`;

    if (c.gauge_style === "bar") {
      return `<div class="gbar ${mode}" ${this._ent(this._powerKey())}>
        <div class="gbtop"><div class="big">${this._fmt(p)}<small> W</small></div>
          <div class="gbr"><div class="state">${this._stateLabel(mode)}</div><div class="sub">${this._t("of")} ${this._fmt(max)} W · ${this._fmt(r * 100)} %</div></div></div>
        <div class="track2"><div class="fill" style="width:${r * 100}%"></div>
          ${!isNaN(lim) && lim < 100 ? `<div class="lim" style="left:${lim}%"></div>` : ""}</div>
      </div>`;
    }

    if (c.gauge_style === "half") {
      const rays = c.show_rays ? Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (i / 10) * Math.PI; const l = i % 2 ? 8 : 13;
        return `<line x1="${110 + Math.cos(a) * 104}" y1="${112 + Math.sin(a) * 104}" x2="${110 + Math.cos(a) * (104 + l)}" y2="${112 + Math.sin(a) * (104 + l)}"/>`;
      }).join("") : "";
      const limMark = !isNaN(lim) && lim < 100 ? (() => {
        const a = Math.PI + Math.PI * lim / 100;
        return `<line class="limmark" x1="${110 + Math.cos(a) * 76}" y1="${112 + Math.sin(a) * 76}" x2="${110 + Math.cos(a) * 100}" y2="${112 + Math.sin(a) * 100}"/>`;
      })() : "";
      return `<div class="gauge half ${mode}" style="--r:${r}">
        <svg viewBox="-12 -10 244 130"><defs>${grad}</defs>
          <g class="rays still">${rays}</g>
          <path d="M22 112 A88 88 0 0 1 198 112" class="track" pathLength="100"/>
          ${r > 0.005 ? `<path d="M22 112 A88 88 0 0 1 198 112" class="bar" stroke="url(#fg)" pathLength="100" stroke-dasharray="${r * 100} 100"/>` : ""}
          ${limMark}
        </svg>
        <div class="center low" ${this._ent(this._powerKey())}>${center}</div>
      </div>`;
    }

    const R = 88, C = 2 * Math.PI * R, arc = C * 0.75;
    const rays = c.show_rays ? Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2; const l = i % 2 ? 10 : 16;
      return `<line x1="${110 + Math.cos(a) * 104}" y1="${110 + Math.sin(a) * 104}" x2="${110 + Math.cos(a) * (104 + l)}" y2="${110 + Math.sin(a) * (104 + l)}"/>`;
    }).join("") : "";
    const limMark = !isNaN(lim) && lim < 100 ? (() => {
      const a = (135 + 270 * lim / 100) * Math.PI / 180;
      return `<line class="limmark" x1="${110 + Math.cos(a) * 76}" y1="${110 + Math.sin(a) * 76}" x2="${110 + Math.cos(a) * 100}" y2="${110 + Math.sin(a) * 100}"/>`;
    })() : "";
    return `<div class="gauge ${mode}" style="--r:${r}">
      <svg viewBox="-20 -20 260 260"><defs>${grad}</defs>
        <g class="rays">${rays}</g>
        <circle cx="110" cy="110" r="80" fill="url(#core)" class="core"/>
        <circle cx="110" cy="110" r="${R}" class="track" stroke-dasharray="${arc} ${C}" transform="rotate(135 110 110)"/>
        ${r > 0.005 ? `<circle cx="110" cy="110" r="${R}" class="bar" stroke="url(#fg)" stroke-dasharray="${arc * r} ${C}" transform="rotate(135 110 110)"/>` : ""}
        ${limMark}
      </svg>
      <div class="center" ${this._ent(this._powerKey())}>${center}</div>
    </div>`;
  }

  _tiles() {
    const list = (Array.isArray(this._config.tiles) && this._config.tiles.length ? this._config.tiles : FREYR_DEFAULTS.tiles).filter((t) => FREYR_TILES.includes(t));
    const today = this._valid("today") ? this._val("today", 2) : this._valid("today_calc") ? this._val("today_calc", 0) : "–";
    const peakT = this._valid("peak_time") ? ` · ${this._esc(this._st("peak_time").state)}` : "";
    const effK = this._valid("efficiency") && !isNaN(this._num("efficiency")) ? "efficiency" : "efficiency_total";
    const def = {
      today: ["today", "mdi:white-balance-sunny", today, this._t("today")],
      total: ["total", "mdi:sigma", this._val("total", this._num("total") >= 1000 ? 0 : 1), this._t("total")],
      peak: ["peak_power", "mdi:summit", this._val("peak_power", 0), this._t("peak") + peakT],
      runtime: ["prod_time", "mdi:timer-sand", this._dur("prod_time"), this._t("runtime")],
      pv_total: ["pv_total", "mdi:solar-power-variant", this._val("pv_total", this._num("pv_total") >= 1000 ? 0 : 1), this._t("pv_total")],
      efficiency: [effK, "mdi:percent-circle-outline", this._val(effK, 1), this._t("eff")],
    };
    return `<div class="tiles" style="--n:${Math.min(list.length, 4)}">${list.map((t) => {
      const [k, icon, v, l] = def[t];
      return `<div class="tile" ${this._ent(k)}><ha-icon icon="${icon}"></ha-icon><b>${v}</b><span>${l}</span></div>`;
    }).join("")}</div>`;
  }

  _flow(mode) {
    const on = mode === "producing" && this._power() > 0;
    const eff = this._valid("efficiency") && !isNaN(this._num("efficiency")) ? this._val("efficiency", 1) : this._val("efficiency_total", 1);
    return `<div class="flow ${on ? "on" : ""}">
      <div class="node" ${this._ent("pv1_power")}>
        <ha-icon icon="mdi:solar-panel"></ha-icon><div class="nt">${this._t("pv")}</div>
        <div class="nv">${this._val("pv1_power", 0)}</div>
        <div class="ns">${this._val("pv1_voltage", 0)} · ${this._val("pv1_current", 2)}</div>
      </div>
      <div class="pipe"><i></i><i></i><i></i></div>
      <div class="node" ${this._ent("temp")}>
        <ha-icon icon="mdi:sine-wave"></ha-icon><div class="nt">${this._t("inverter")}</div>
        <div class="nv">${this._val("temp", 1)}</div>
        <div class="ns">η ${eff}</div>
      </div>
      <div class="pipe"><i></i><i></i><i></i></div>
      <div class="node" ${this._ent("grid_voltage")}>
        <ha-icon icon="mdi:transmission-tower"></ha-icon><div class="nt">${this._t("grid")}</div>
        <div class="nv">${this._val("grid_voltage", 0)}</div>
        <div class="ns">${this._val("grid_current", 2)} · ${this._val("grid_power", 0)}</div>
      </div>
    </div>`;
  }

  _chart() {
    const c = this._config;
    const pts = this._hist;
    const W = 600, H = Math.max(60, Number(c.chart_height) || 130), P = 18;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const t0 = start.getTime(), t1 = t0 + 86400000, now = Date.now();
    const x = (t) => P + ((t - t0) / (t1 - t0)) * (W - 2 * P);
    let body = "";
    const empty = !pts || !pts.length || pts.every((p) => p[1] === 0);
    if (empty) {
      body = `<text x="${W / 2}" y="${H / 2}" class="empty" text-anchor="middle">${this._t("no_data")}</text>`;
    } else if (c.chart_type === "bars") {
      // time-weighted average power per hour = Wh in that hour
      const series = [...pts, [now, pts[pts.length - 1][1]]];
      const wh = new Array(24).fill(0);
      for (let i = 0; i < series.length - 1; i++) {
        let a = series[i][0]; const b = Math.min(series[i + 1][0], now); const v = series[i][1];
        while (a < b) {
          const hIdx = Math.floor((a - t0) / 3600000); if (hIdx < 0 || hIdx > 23) break;
          const hEnd = t0 + (hIdx + 1) * 3600000; const seg = Math.min(b, hEnd) - a;
          wh[hIdx] += v * seg / 3600000; a += seg;
        }
      }
      const maxV = Math.max(...wh, 1);
      const bw = (W - 2 * P) / 24;
      const pk = wh.indexOf(Math.max(...wh));
      body = wh.map((v, i) => {
        const hgt = (v / maxV) * (H - 2 * P);
        return v > 0 ? `<rect x="${P + i * bw + 2}" y="${H - P - hgt}" width="${bw - 4}" height="${hgt}" rx="3" class="barh ${i === pk ? "pkb" : ""}"/>` : "";
      }).join("") + `<text x="${P + pk * bw + bw / 2}" y="${Math.max(12, H - P - (wh[pk] / maxV) * (H - 2 * P) - 6)}" text-anchor="middle" class="pkt">${this._fmt(wh[pk])} Wh</text>`;
    } else {
      const series = [...pts, [now, pts[pts.length - 1][1]]];
      const maxV = Math.max(20, ...series.map((p) => p[1])) * 1.18;
      const y = (v) => H - P - (v / maxV) * (H - 2 * P);
      let d = "";
      series.forEach((p, i) => { d += i === 0 ? `M${x(p[0])},${y(p[1])}` : `H${x(p[0])}V${y(p[1])}`; });
      const area = `${d}V${H - P}H${x(series[0][0])}Z`;
      const pk = series.reduce((a, b) => (b[1] > a[1] ? b : a));
      body = `${c.chart_type === "line" ? "" : `<path d="${area}" class="area"/>`}<path d="${d}" class="line"/>
        <line x1="${x(now)}" x2="${x(now)}" y1="${P}" y2="${H - P}" class="now"/>
        <circle cx="${x(pk[0])}" cy="${y(pk[1])}" r="4.5" class="pk"/>
        <text x="${Math.min(W - 40, Math.max(40, x(pk[0])))}" y="${Math.max(12, y(pk[1]) - 10)}" text-anchor="middle" class="pkt">${this._fmt(pk[1])} W</text>`;
    }
    const ticks = [0, 6, 12, 18, 24].map((hh) => {
      const xx = P + (hh / 24) * (W - 2 * P);
      return `<line x1="${xx}" x2="${xx}" y1="${P}" y2="${H - P}" class="grid"/><text x="${xx}" y="${H - 3}" text-anchor="middle" class="tick">${String(hh).padStart(2, "0")}:00</text>`;
    }).join("");
    return `<div class="sec" ${this._ent(this._powerKey())}>
      <div class="h"><ha-icon icon="${c.chart_type === "bars" ? "mdi:chart-bar" : "mdi:chart-bell-curve-cumulative"}"></ha-icon>${this._t(c.chart_type === "bars" ? "chart_bars" : "chart")}</div>
      <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">
        <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a1);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--a2);stop-opacity:0"/></linearGradient></defs>
        ${ticks}${body}
      </svg></div>`;
  }

  _status(mode) {
    const fc = this._valid("fault_code") ? this._st("fault_code").state : "–";
    const fs = this._valid("fault_sub_code") ? this._st("fault_sub_code").state : "–";
    const since = mode === "offline" ? ["offline_since", this._t("offline_since")] : ["online_since", this._t("online_since")];
    const der = this._valid("derating") ? this._tr(this._st("derating").state) : "–";
    const derBad = this._valid("derating") && !/^no/i.test(this._st("derating").state);
    const flt = this._valid("fault") ? this._tr(this._st("fault").state) : "–";
    return `<div class="sec"><div class="h"><ha-icon icon="mdi:heart-pulse"></ha-icon>${this._t("status")}</div>
      <div class="kv">
        <div ${this._ent("status")}><span>${this._t("status")}</span><b class="pill ${mode}">${this._valid("status") ? this._esc(this._tr(this._st("status").state)) : this._t(mode === "fault" ? "faultst" : mode)}</b></div>
        <div ${this._ent("inverter_status")}><span>${this._t("inv_status")}</span><b>${this._val("inverter_status")}</b></div>
        <div ${this._ent("derating")}><span>${this._t("derating")}</span><b class="${derBad ? "warn" : "ok"}">${this._esc(der)}${this._valid("derating_mode") && this._num("derating_mode") > 0 ? ` (${this._st("derating_mode").state})` : ""}</b></div>
        <div ${this._ent("fault")}><span>${this._t("fault")}</span><b class="${mode === "fault" ? "bad" : "ok"}">${this._esc(flt)}</b></div>
        <div ${this._ent("fault_code")}><span>${this._t("fault")} ${this._t("code")}</span><b>${this._esc(fc)} / ${this._esc(fs)}</b></div>
        <div ${this._ent(since[0])}><span>${since[1]}</span><b>${this._rel(since[0])}</b></div>
      </div></div>`;
  }

  _control() {
    const n = this._st("power_limit");
    if (!n && !this._ents.restart && !this._ents.sync) return "";
    const min = n ? n.attributes.min ?? 0 : 0, max = n ? n.attributes.max ?? 100 : 100, step = n ? n.attributes.step ?? 1 : 1;
    const v = n ? parseFloat(n.state) : NaN;
    const cur = isNaN(v) ? max : v;
    const btn = (a, icon, label) => this._ents[a] ? `<button data-action="${a}" class="${this._armed[a] ? "armed" : ""}"><ha-icon icon="${icon}"></ha-icon><span>${this._armed[a] ? this._t("sure") : label}</span></button>` : "";
    return `<div class="sec"><div class="h"><ha-icon icon="mdi:tune-variant"></ha-icon>${this._t("control")}</div>
      ${n ? `<div class="limit"><span ${this._ent("power_limit")}>${this._t("power_limit")}</span>
        <input id="limit" type="range" min="${min}" max="${max}" step="${step}" value="${cur}" style="--p:${(cur - min) / (max - min || 1) * 100}%">
        <b id="limitval">${isNaN(v) ? "–" : this._fmt(v)} %</b></div>
        <div class="limhint">≈ ${isNaN(v) ? "–" : this._fmt((Number(this._config.max_power) || 800) * v / 100)} W</div>` : ""}
      <div class="btns">${btn("restart", "mdi:restart", this._t("restart"))}${btn("sync", "mdi:clock-check-outline", this._t("sync"))}</div>
    </div>`;
  }

  _diag() {
    const w = this._num("wifi");
    const bars = isNaN(w) ? 0 : w > -55 ? 4 : w > -65 ? 3 : w > -75 ? 2 : 1;
    const wifiSvg = `<svg viewBox="0 0 20 14" class="wifi">${[0, 1, 2, 3].map((i) => `<rect x="${i * 5}" y="${10 - i * 3}" width="3.5" height="${4 + i * 3}" rx="1" class="${i < bars ? "on" : ""}"/>`).join("")}</svg>`;
    const me = this._num("modbus_errors");
    const ip = this._valid("ip") ? this._esc(this._st("ip").state) : null;
    const online = this._st("online");
    const txt = (k) => (this._valid(k) ? this._esc(this._st(k).state) : "–");
    return `<div class="sec"><div class="h"><ha-icon icon="mdi:router-wireless"></ha-icon>${this._t("diagnostics")}
        ${online ? `<em class="dot ${online.state === "on" ? "up" : "down"}"></em>` : ""}</div>
      <div class="kv two">
        <div ${this._ent("wifi")}><span>${this._t("wifi")}</span><b>${wifiSvg} ${this._val("wifi", 0)}</b></div>
        <div ${this._ent("uptime")}><span>${this._t("uptime")}</span><b>${this._dur("uptime")}</b></div>
        <div ${this._ent("modbus_errors")}><span>${this._t("modbus")}</span><b class="${me > 50 ? "warn" : ""}">${this._val("modbus_errors", 0)}</b></div>
        <div ${this._ent("firmware")}><span>${this._t("firmware")}</span><b>${txt("firmware")}</b></div>
        <div><span>${this._t("ip")}</span><b>${ip ? `<a href="http://${ip}" target="_blank" rel="noopener">${ip}</a>` : "–"}</b></div>
        <div ${this._ent("free_memory")}><span>${this._t("memory")}</span><b>${this._val("free_memory", 0)}</b></div>
        <div ${this._ent("active_power_rate")}><span>${this._t("rate")}</span><b>${this._val("active_power_rate", 0)}</b></div>
        <div ${this._ent("efficiency_total")}><span>${this._t("eff_total")}</span><b>${this._val("efficiency_total", 1)}</b></div>
        <div class="wide" ${this._ent("last_event")}><span>${this._t("last_event")}</span><b>${txt("last_event")}</b></div>
        <div class="wide" ${this._ent("last_restart")}><span>${this._t("last_restart")}</span><b>${txt("last_restart")}</b></div>
      </div></div>`;
  }

  _render() {
    const c = this._config;
    const vars = this._themeVars();
    if (!this._ents) {
      this.shadowRoot.innerHTML = `<style>${FREYR_CSS}</style><ha-card style="${vars}"><div class="nf"><ha-icon icon="mdi:solar-power-variant"></ha-icon>${this._t("not_found")}</div></ha-card>`;
      return;
    }
    const mode = this._mode();
    const title = c.name || this._t("title");
    const cls = [mode, `t-${c.theme}`, c.compact ? "compact" : "", c.animations ? "" : "noanim"].join(" ");
    this.shadowRoot.innerHTML = `<style>${FREYR_CSS}</style>
    <ha-card class="${cls}" style="${vars}">
      <div class="glow"></div>
      ${c.show_header ? `<div class="head">
        <div><div class="title">${this._esc(title)}</div><div class="subt">Freyr · ${this._esc(this._deviceName || "Growatt")}</div></div>
        <div class="pill ${mode}" ${this._ent("status")}>${this._t(mode === "fault" ? "faultst" : mode)}</div>
      </div>` : ""}
      ${c.show_gauge ? this._gauge(mode) : ""}
      ${c.show_tiles ? this._tiles() : ""}
      ${c.show_flow ? this._flow(mode) : ""}
      ${c.show_chart ? this._chart() : ""}
      ${c.show_status ? this._status(mode) : ""}
      ${c.show_control ? this._control() : ""}
      ${c.show_diagnostics ? this._diag() : ""}
    </ha-card>`;
  }
}

const FREYR_CSS = `
ha-card{container-type:inline-size;display:block;position:relative;overflow:hidden;isolation:isolate;border-radius:var(--ha-card-border-radius,16px);
  padding:16px 16px 6px;color:var(--fg);background:var(--bg);border:1px solid var(--border)}
ha-card.compact{padding:10px 10px 2px}
.glow{position:absolute;inset:-40% -20% auto;height:70%;background:radial-gradient(closest-side,var(--glow),transparent);pointer-events:none;transition:opacity 1s;z-index:-1}
ha-card.waiting .glow,ha-card.offline .glow{opacity:.25}
.head{display:flex;justify-content:space-between;align-items:flex-start;position:relative;margin-bottom:4px}
.title{font-size:20px;font-weight:600;letter-spacing:.3px}
.compact .title{font-size:17px}
.subt{font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:1.6px;margin-top:2px}
.pill{font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--tile);cursor:pointer;white-space:nowrap}
.pill.producing{background:color-mix(in srgb,var(--a1) 20%,transparent);color:var(--a1);box-shadow:0 0 12px color-mix(in srgb,var(--a1) 35%,transparent)}
.pill.waiting{background:rgba(130,150,255,.15);color:#8d9cff}
.pill.fault{background:rgba(255,80,60,.2);color:var(--bad);animation:pulse 1.4s infinite}
.pill.offline{background:rgba(160,160,160,.18);color:var(--mut)}
@keyframes pulse{50%{box-shadow:0 0 14px rgba(255,80,60,.6)}}
.gauge{position:relative;width:min(240px,70%);margin:4px auto 6px;aspect-ratio:1}
.compact .gauge{width:min(190px,60%)}
.gauge.half{aspect-ratio:244/130;width:min(300px,86%)}
.gauge svg{width:100%;height:100%;overflow:visible}
.track{fill:none;stroke:color-mix(in srgb,var(--fg) 9%,transparent);stroke-width:13;stroke-linecap:round}
.bar{fill:none;stroke-width:13;stroke-linecap:round;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--a1) 70%,transparent));transition:stroke-dasharray 1s ease}
.limmark{stroke:var(--fg);stroke-width:2.5;opacity:.75;stroke-dasharray:3 3}
.rays{stroke:var(--a1);stroke-width:3;stroke-linecap:round;opacity:calc(.15 + var(--r) * .85);transform-origin:110px 110px;animation:spin 40s linear infinite}
.rays.still{animation:none}
.core{opacity:calc(.3 + var(--r) * .7)}
.gauge.waiting .rays,.gauge.offline .rays{opacity:.08;animation:none}
.gauge.waiting .core,.gauge.offline .core{opacity:.15}
.gauge.fault .rays{stroke:var(--bad)}
.noanim .rays,.noanim .pipe i,.noanim .pill{animation:none!important}
@keyframes spin{to{transform:rotate(360deg)}}
.center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer}
.center.low{justify-content:flex-end;padding-bottom:2%}
.big{font-size:44px;font-weight:700;line-height:1;background:linear-gradient(180deg,var(--hi),var(--a1));-webkit-background-clip:text;background-clip:text;color:transparent}
.compact .big{font-size:36px}
.big small{font-size:18px}
.sub{font-size:12px;color:var(--mut);margin-top:6px}
.state{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:var(--a1);margin-top:6px}
.waiting .state{color:#8d9cff}
.gbar{margin:10px 0 14px;cursor:pointer}
.gbtop{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px}
.gbr{text-align:right}.gbr .state{margin:0 0 2px}.gbr .sub{margin:0}
.track2{position:relative;height:12px;border-radius:6px;background:color-mix(in srgb,var(--fg) 9%,transparent);overflow:visible}
.track2 .fill{height:100%;border-radius:6px;background:linear-gradient(90deg,var(--a2),var(--a1));box-shadow:0 0 10px color-mix(in srgb,var(--a1) 60%,transparent);transition:width 1s}
.track2 .lim{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--fg);opacity:.7}
.tiles{display:grid;grid-template-columns:repeat(var(--n,4),1fr);gap:8px;margin:4px 0 12px}
.compact .tiles{gap:6px;margin-bottom:8px}
.tile{background:var(--tile);border:1px solid var(--line);border-radius:14px;padding:9px 6px;text-align:center;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
.compact .tile{padding:6px 4px}
.tile ha-icon{--mdc-icon-size:18px;color:var(--a1)}
.tile b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.tile span{font-size:10.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.flow{display:flex;align-items:center;gap:4px;margin-bottom:12px}
.compact .flow{margin-bottom:8px}
.node{flex:1;min-width:0;background:var(--tile);border:1px solid var(--line);border-radius:14px;padding:8px 6px;text-align:center;cursor:pointer}
.compact .node{padding:5px 4px}
.node ha-icon{--mdc-icon-size:22px;color:var(--a1)}
.nt{font-size:10.5px;color:var(--mut);text-transform:uppercase;letter-spacing:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nv{font-size:15px;font-weight:600;white-space:nowrap}
.ns{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pipe{width:30px;height:4px;border-radius:2px;background:color-mix(in srgb,var(--fg) 9%,transparent);position:relative;overflow:hidden;flex:none}
.flow.on .pipe i{position:absolute;top:0;width:6px;height:4px;border-radius:2px;background:var(--a1);box-shadow:0 0 6px var(--a1);animation:run 1.5s linear infinite}
.flow.on .pipe i:nth-child(2){animation-delay:.5s}.flow.on .pipe i:nth-child(3){animation-delay:1s}
@keyframes run{from{left:-6px}to{left:30px}}
.sec{background:var(--sec);border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin-bottom:10px}
.compact .sec{padding:8px 10px;margin-bottom:8px}
.h{display:flex;align-items:center;gap:6px;font-size:12px;text-transform:uppercase;letter-spacing:1.4px;color:var(--mut);margin-bottom:8px}
.h ha-icon{--mdc-icon-size:16px;color:var(--a1)}
.chart{width:100%;display:block}
.chart .area{fill:url(#ag)}.chart .line{fill:none;stroke:var(--a1);stroke-width:2;vector-effect:non-scaling-stroke}
.chart .grid{stroke:color-mix(in srgb,var(--fg) 7%,transparent);vector-effect:non-scaling-stroke}
.chart .tick{fill:var(--mut);font-size:10px}.chart .empty{fill:var(--mut);font-size:13px}
.chart .now{stroke:color-mix(in srgb,var(--fg) 35%,transparent);stroke-dasharray:3 3;vector-effect:non-scaling-stroke}
.chart .pk{fill:var(--hi);stroke:var(--a2);stroke-width:2}.chart .pkt{fill:var(--a1);font-size:11px;font-weight:600}
.chart .barh{fill:color-mix(in srgb,var(--a1) 55%,transparent)}.chart .barh.pkb{fill:var(--a1)}
.kv{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px}
.kv>div{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;padding:3px 0;border-bottom:1px dashed var(--line);cursor:pointer;min-width:0}
.kv>div.wide{grid-column:1/-1}
.kv span{color:var(--mut);white-space:nowrap}
.kv b{font-weight:500;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px;min-width:0}
.kv b.ok{color:var(--ok)}.kv b.warn{color:var(--warn)}.kv b.bad{color:var(--bad)}
.kv a{color:var(--a1);text-decoration:none}
.wifi{width:18px;height:13px;flex:none}.wifi rect{fill:color-mix(in srgb,var(--fg) 15%,transparent)}.wifi rect.on{fill:var(--a1)}
.dot{width:8px;height:8px;border-radius:50%;margin-left:auto}.dot.up{background:#5fd35f;box-shadow:0 0 8px #5fd35f}.dot.down{background:#e05050}
.limit{display:flex;align-items:center;gap:10px;font-size:13px}
.limit span{color:var(--mut);cursor:pointer;white-space:nowrap}
.limit b{min-width:48px;text-align:right}
input[type=range]{flex:1;min-width:0;-webkit-appearance:none;appearance:none;height:6px;border-radius:3px;
  background:linear-gradient(90deg,var(--a2),var(--a1) var(--p),color-mix(in srgb,var(--fg) 12%,transparent) var(--p))}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:var(--hi);border:3px solid var(--a1);box-shadow:0 0 10px color-mix(in srgb,var(--a1) 70%,transparent);cursor:pointer}
input[type=range]::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:var(--hi);border:3px solid var(--a1);cursor:pointer}
.limhint{font-size:11px;color:var(--mut);text-align:right;margin:2px 0 8px}
.btns{display:flex;gap:8px}
button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:13px;color:var(--fg);
  background:color-mix(in srgb,var(--a1) 10%,transparent);border:1px solid color-mix(in srgb,var(--a1) 30%,transparent);border-radius:12px;padding:8px;cursor:pointer;transition:.2s}
button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button ha-icon{--mdc-icon-size:18px;color:var(--a1);flex:none}
button:hover{background:color-mix(in srgb,var(--a1) 20%,transparent)}
button.armed{background:rgba(255,90,60,.25);border-color:#ff7a5c}
button.done{background:rgba(95,211,95,.2);border-color:#5fd35f}
.nf{padding:20px;display:flex;gap:10px;align-items:center;color:var(--mut)}
@container (max-width:360px){.tiles{grid-template-columns:repeat(2,1fr)}.kv{grid-template-columns:1fr}.pipe{width:12px}.big{font-size:36px}.nv{font-size:13px}.title{font-size:17px}}
@media (max-width:420px){.tiles{grid-template-columns:repeat(2,1fr)}.kv{grid-template-columns:1fr}.pipe{width:16px}@keyframes run{from{left:-6px}to{left:16px}}}
`;

/* ---------- graphical editor ---------- */
class FreyrInverterCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...FREYR_DEFAULTS, ...config }; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._render(); }
  _render() {
    if (!this._hass || !this._config) return;
    const de = (this._hass.language || "").startsWith("de");
    const L = (d, e) => (de ? d : e);
    const opt = (v, d, e) => ({ value: v, label: L(d, e) });
    if (!this._form) {
      this._form = document.createElement("ha-form");
      const labels = {
        device: L("Gerät (OpenInverterGateway) – leer = automatisch", "Device (OpenInverterGateway) – empty = auto"),
        name: L("Titel", "Title"),
        max_power: L("Max. Leistung des Wechselrichters", "Inverter max power"),
        power_source: L("Quelle für die große Leistungsanzeige", "Source for the main power value"),
        theme: L("Design", "Theme"),
        gauge_style: L("Anzeige-Stil", "Gauge style"),
        accent_color: L("Akzentfarbe 1 (optional)", "Accent colour 1 (optional)"),
        accent_color_2: L("Akzentfarbe 2 (optional)", "Accent colour 2 (optional)"),
        chart_type: L("Diagramm-Typ", "Chart type"),
        chart_height: L("Diagramm-Höhe", "Chart height"),
        compact: L("Kompakt", "Compact"),
        animations: L("Animationen", "Animations"),
        show_rays: L("Sonnenstrahlen", "Sun rays"),
        show_header: L("Kopfzeile", "Header"),
        show_gauge: L("Leistungsanzeige", "Power gauge"),
        show_tiles: L("Kacheln", "Tiles"),
        tiles: L("Welche Kacheln", "Which tiles"),
        show_flow: L("Energiefluss", "Energy flow"),
        show_chart: L("Tagesverlauf", "Daily chart"),
        show_status: L("Status & Fehler", "Status & faults"),
        show_control: L("Steuerung", "Controls"),
        show_diagnostics: L("Stick-Diagnose", "Stick diagnostics"),
      };
      this._form.computeLabel = (s) => labels[s.name] || s.title || s.name;
      this._form.addEventListener("value-changed", (e) => {
        const cfg = { ...e.detail.value };
        for (const k of ["device", "accent_color", "accent_color_2", "name"]) if (!cfg[k] || (Array.isArray(cfg[k]) && !cfg[k].length)) delete cfg[k];
        this._config = cfg;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = this._config;
    this._form.schema = [
      { name: "device", selector: { device: {} } },
      { type: "grid", name: "", schema: [
        { name: "name", selector: { text: {} } },
        { name: "max_power", selector: { number: { min: 100, max: 3000, step: 50, mode: "box", unit_of_measurement: "W" } } },
      ] },
      { type: "expandable", name: "design", flatten: true, title: L("Design", "Design"), icon: "mdi:palette", schema: [
        { type: "grid", name: "", schema: [
          { name: "theme", selector: { select: { mode: "dropdown", options: [
            opt("gold", "Freyr Gold", "Freyr Gold"), opt("aurora", "Nordlicht", "Aurora"), opt("ember", "Glut", "Ember"),
            opt("inferno", "Inferno", "Inferno"), opt("muspel", "Muspelheim", "Muspelheim"),
            opt("frost", "Frost (hell)", "Frost (light)"), opt("glacier", "Frost (blau)", "Frost (blue)"), opt("midnight", "Midnight (schlicht)", "Midnight (minimal)"),
            opt("ha", "Automatisch (HA-Theme)", "Automatic (HA theme)"), opt("light", "Hell", "Light"), opt("dark", "Dunkel", "Dark"),
          ] } } },
          { name: "gauge_style", selector: { select: { mode: "dropdown", options: [
            opt("ring", "Sonnenring", "Sun ring"), opt("half", "Halbkreis", "Half circle"), opt("bar", "Balken (flach)", "Bar (flat)"),
          ] } } },
          { name: "chart_type", selector: { select: { mode: "dropdown", options: [
            opt("area", "Fläche", "Area"), opt("line", "Linie", "Line"), opt("bars", "Balken je Stunde (Wh)", "Bars per hour (Wh)"),
          ] } } },
          { name: "chart_height", selector: { number: { min: 60, max: 300, step: 10, mode: "slider", unit_of_measurement: "px" } } },
          { name: "accent_color", selector: { color_rgb: {} } },
          { name: "accent_color_2", selector: { color_rgb: {} } },
        ] },
        { type: "grid", name: "", schema: [
          { name: "compact", selector: { boolean: {} } },
          { name: "animations", selector: { boolean: {} } },
          { name: "show_rays", selector: { boolean: {} } },
        ] },
      ] },
      { type: "expandable", name: "sections", flatten: true, title: L("Bereiche", "Sections"), icon: "mdi:view-dashboard-edit", schema: [
        { type: "grid", name: "", schema: [
          { name: "show_header", selector: { boolean: {} } },
          { name: "show_gauge", selector: { boolean: {} } },
          { name: "show_tiles", selector: { boolean: {} } },
          { name: "show_flow", selector: { boolean: {} } },
          { name: "show_chart", selector: { boolean: {} } },
          { name: "show_status", selector: { boolean: {} } },
          { name: "show_control", selector: { boolean: {} } },
          { name: "show_diagnostics", selector: { boolean: {} } },
        ] },
        { name: "tiles", selector: { select: { multiple: true, mode: "list", options: [
          opt("today", "Ertrag heute", "Yield today"), opt("total", "Ertrag gesamt", "Total yield"), opt("peak", "Peak heute", "Peak today"),
          opt("runtime", "Laufzeit heute", "Runtime today"), opt("pv_total", "PV-Energie gesamt", "PV energy total"), opt("efficiency", "Wirkungsgrad", "Efficiency"),
        ] } } },
      ] },
      { type: "expandable", name: "data", flatten: true, title: L("Daten", "Data"), icon: "mdi:database-cog", schema: [
        { name: "power_source", selector: { select: { mode: "dropdown", options: [
          opt("auto", "Automatisch (Output, sonst Netz)", "Auto (output, else grid)"), opt("output_power", "Output Power", "Output power"),
          opt("grid_power", "Netz-Ausgangsleistung (L1)", "Grid output power (L1)"), opt("pv1_power", "PV1-Eingangsleistung", "PV1 input power"),
          opt("input_power", "Eingangsleistung", "Input power"),
        ] } } },
      ] },
    ];
  }
}

if (!customElements.get("freyr-inverter-card")) customElements.define("freyr-inverter-card", FreyrInverterCard);
if (!customElements.get("freyr-inverter-card-editor")) customElements.define("freyr-inverter-card-editor", FreyrInverterCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "freyr-inverter-card")) {
  window.customCards.push({
    type: "freyr-inverter-card",
    name: "Freyr Inverter Card",
    description: "Golden inverter card for Growatt / OpenInverterGateway balcony PV",
    preview: true,
    documentationURL: "https://github.com/muhkuh666/Freyr-Inverter-Card",
  });
}
console.info(`%c FREYR-INVERTER-CARD %c v${FREYR_VERSION} `, "color:#1d140c;background:#ffb938;font-weight:700", "color:#ffb938;background:#1d140c");
