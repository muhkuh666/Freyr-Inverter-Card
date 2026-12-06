/*
 * Freyr Inverter Card – Home Assistant Lovelace card
 * for Growatt inverters running OpenInverterGateway (ShineWiFi-X stick).
 * MIT © muhkuh666 – https://buymeacoffee.com/muhkuh666
 */
const FREYR_VERSION = "1.0.0";

const FREYR_I18N = {
  en: {
    title: "Balcony PV", output: "Output", of: "of", today: "Today", total: "Total",
    peak: "Peak today", runtime: "Runtime today", pv: "PV1", inverter: "Inverter", grid: "Grid",
    status: "Status", derating: "Derating", fault: "Fault", code: "Code", online_since: "Online since",
    offline_since: "Offline since", inv_status: "Inverter status", chart: "Today's power curve",
    control: "Control", power_limit: "Power limit", restart: "Restart stick", sync: "Sync time",
    sure: "Sure?", done: "Sent ✓", diagnostics: "Stick diagnostics", wifi: "WiFi", uptime: "Uptime",
    modbus: "Modbus errors", firmware: "Firmware", ip: "IP address", memory: "Free memory",
    last_event: "Last event", last_restart: "Last restart", rate: "Active power rate",
    eff_total: "Efficiency total", efficiency: "Efficiency", temp: "Temp", sleeping: "Freyr is resting",
    producing: "Producing", waiting: "Waiting", normal: "Normal", faultst: "Fault", offline: "Offline",
    no_derating: "No derating", no_fault: "No fault", ago: "ago", in: "in", no_data: "No data yet today",
    not_found: "No OpenInverterGateway entities found. Pick the device in the card editor.",
  },
  de: {
    title: "Balkonkraftwerk", output: "Leistung", of: "von", today: "Heute", total: "Gesamt",
    peak: "Peak heute", runtime: "Laufzeit heute", pv: "PV1", inverter: "Wechselrichter", grid: "Netz",
    status: "Status", derating: "Drosselung", fault: "Fehler", code: "Code", online_since: "Online seit",
    offline_since: "Offline seit", inv_status: "WR-Status", chart: "Leistungsverlauf heute",
    control: "Steuerung", power_limit: "Leistungsgrenze", restart: "Stick neu starten", sync: "Zeit synchr.",
    sure: "Sicher?", done: "Gesendet ✓", diagnostics: "Stick-Diagnose", wifi: "WLAN", uptime: "Laufzeit",
    modbus: "Modbus-Fehler", firmware: "Firmware", ip: "IP-Adresse", memory: "Freier Speicher",
    last_event: "Letztes Ereignis", last_restart: "Letzter Neustart", rate: "Wirkleistungsrate",
    eff_total: "Wirkungsgrad gesamt", efficiency: "Wirkungsgrad", temp: "Temp", sleeping: "Freyr ruht",
    producing: "Produziert", waiting: "Wartend", normal: "Normal", faultst: "Fehler", offline: "Offline",
    no_derating: "Keine Drosselung", no_fault: "Kein Fehler", ago: "vor", in: "in", no_data: "Heute noch keine Daten",
    not_found: "Keine OpenInverterGateway-Entitäten gefunden. Bitte im Karten-Editor das Gerät wählen.",
  },
};

// key -> entity names as published by OpenInverterGateway (lower case, without device prefix)
const FREYR_MAP = {
  output_power: ["output power"],
  input_power: ["input power"],
  pv1_voltage: ["pv1 voltage"],
  pv1_current: ["pv1 input current"],
  pv1_power: ["pv1 input power"],
  grid_voltage: ["l1 three phase grid voltage", "grid voltage"],
  grid_current: ["l1 three phase grid output current", "grid output current"],
  grid_power: ["l1 three phase grid output power", "grid output power"],
  temp: ["inverter temperature"],
  ipm_temp: ["temperature inside ipm"],
  today: ["today generate energy"],
  today_calc: ["energy today (calculated)"],
  total: ["total generate energy"],
  pv_total: ["pv energy total"],
  status: ["status"],
  inverter_status: ["inverter status"],
  active: ["inverter active"],
  online_since: ["inverter online since"],
  offline_since: ["inverter offline since"],
  derating: ["derating"],
  derating_mode: ["derating mode"],
  fault: ["fault"],
  fault_code: ["fault code"],
  fault_sub_code: ["fault sub code"],
  efficiency: ["efficiency"],
  efficiency_total: ["efficiency total"],
  peak_power: ["peak power today"],
  peak_time: ["peak power time"],
  prod_time: ["production time today"],
  power_limit: ["power limit"],
  restart: ["restart stick"],
  sync: ["sync inverter time"],
  active_power_rate: ["active power rate"],
  firmware: ["firmware"],
  free_memory: ["free memory"],
  ip: ["ip address"],
  last_event: ["last event"],
  last_restart: ["last restart"],
  modbus_errors: ["modbus errors"],
  online: ["online"],
  uptime: ["uptime"],
  wifi: ["wifi signal"],
};

const FREYR_DEFAULTS = {
  max_power: 800,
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
    Object.assign(ents, this._config.entities || {});
    this._deviceName = devObj ? devObj.name_by_user || devObj.name : null;
    if (Object.keys(ents).length >= 3) this._ents = ents;
    else this._entsTmp = ents;
  }

  /* ---------- helpers ---------- */
  _t(k) { const l = (this._hass && this._hass.language || "en").slice(0, 2); return (FREYR_I18N[l] || FREYR_I18N.en)[k] || FREYR_I18N.en[k] || k; }
  _st(k) { const e = this._ents && this._ents[k]; return e ? this._hass.states[e] : undefined; }
  _num(k) { const s = this._st(k); if (!s) return NaN; const v = parseFloat(s.state); return isNaN(v) ? NaN : v; }
  _unit(k) { const s = this._st(k); return (s && s.attributes.unit_of_measurement) || ""; }
  _valid(k) { const s = this._st(k); return s && !["unknown", "unavailable", ""].includes(s.state); }
  _fmt(v, d = 0) {
    if (isNaN(v)) return "–";
    return new Intl.NumberFormat(this._hass.language, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  }
  _val(k, d) {
    if (!this._valid(k)) return "–";
    const n = this._num(k);
    return isNaN(n) ? this._esc(this._st(k).state) : `${this._fmt(n, d)} ${this._unit(k)}`.trim();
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

  _mode() {
    const online = this._st("online");
    if (online && online.state === "off") return "offline";
    const s = this._st("status");
    const st = s ? s.state.toLowerCase() : "";
    const fc = this._num("fault_code");
    if (st.includes("fault") || (!isNaN(fc) && fc > 0)) return "fault";
    const p = this._num("output_power");
    if (p > 0 || st === "normal") return "producing";
    return "waiting";
  }

  /* ---------- history ---------- */
  async _loadHistory() {
    if (!this._config.show_chart || !this._ents || !this._ents.output_power) return;
    if (this._histBusy || Date.now() - this._histAt < 5 * 60 * 1000) return;
    this._histBusy = true;
    try {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const eid = this._ents.output_power;
      const res = await this._hass.callWS({
        type: "history/history_during_period", start_time: start.toISOString(),
        entity_ids: [eid], minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      const pts = [];
      for (const p of res[eid] || []) {
        const v = parseFloat(p.s); const t = (p.lu || p.lc) * 1000;
        if (!isNaN(v) && t) pts.push([Math.max(t, start.getTime()), v]);
      }
      this._hist = pts;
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
      const key = a === "restart" ? "restart" : "sync";
      if (!this._armed[a]) {
        this._armed[a] = true; btn.classList.add("armed"); btn.querySelector("span").textContent = this._t("sure");
        clearTimeout(this["_arm" + a]);
        this["_arm" + a] = setTimeout(() => { this._armed[a] = false; this._sig = ""; this.hass = this._hass; }, 4000);
        return;
      }
      this._armed[a] = false;
      this._hass.callService("button", "press", { entity_id: this._ents[key] });
      btn.classList.remove("armed"); btn.classList.add("done"); btn.querySelector("span").textContent = this._t("done");
      setTimeout(() => { this._sig = ""; this.hass = this._hass; }, 2500);
      return;
    }
    if (e.target.closest("input")) return;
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
  _gauge(mode) {
    const p = this._num("output_power");
    const max = Number(this._config.max_power) || 800;
    const r = Math.max(0, Math.min(1, (isNaN(p) ? 0 : p) / max));
    const R = 88, C = 2 * Math.PI * R, arc = C * 0.75;
    const rays = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const l = i % 2 ? 10 : 16;
      return `<line x1="${110 + Math.cos(a) * 104}" y1="${110 + Math.sin(a) * 104}" x2="${110 + Math.cos(a) * (104 + l)}" y2="${110 + Math.sin(a) * (104 + l)}"/>`;
    }).join("");
    const lim = this._num("power_limit");
    const limMark = !isNaN(lim) && lim < 100 ? (() => {
      const a = (135 + 270 * lim / 100) * Math.PI / 180;
      return `<line class="limmark" x1="${110 + Math.cos(a) * 76}" y1="${110 + Math.sin(a) * 76}" x2="${110 + Math.cos(a) * 100}" y2="${110 + Math.sin(a) * 100}"/>`;
    })() : "";
    const label = mode === "producing" ? this._t("producing") : mode === "waiting" ? this._t("sleeping") : this._t(mode === "fault" ? "faultst" : "offline");
    return `
    <div class="gauge ${mode}" style="--r:${r}">
      <svg viewBox="-20 -20 260 260">
        <defs>
          <linearGradient id="fg" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stop-color="#ff7a2f"/><stop offset=".55" stop-color="#ffb938"/><stop offset="1" stop-color="#fff1a8"/>
          </linearGradient>
          <radialGradient id="core"><stop offset="0" stop-color="rgba(255,200,80,.35)"/><stop offset="1" stop-color="rgba(255,140,40,0)"/></radialGradient>
        </defs>
        <g class="rays">${rays}</g>
        <circle cx="110" cy="110" r="80" fill="url(#core)" class="core"/>
        <circle cx="110" cy="110" r="${R}" class="track" stroke-dasharray="${arc} ${C}" transform="rotate(135 110 110)"/>
        ${r > 0.005 ? `<circle cx="110" cy="110" r="${R}" class="bar" stroke="url(#fg)" stroke-dasharray="${arc * r} ${C}" transform="rotate(135 110 110)"/>` : ""}
        ${limMark}
      </svg>
      <div class="center" ${this._ent("output_power")}>
        <div class="big">${this._fmt(isNaN(p) ? 0 : p)}<small> W</small></div>
        <div class="sub">${this._t("of")} ${this._fmt(max)} W · ${this._fmt(r * 100)} %</div>
        <div class="state">${label}</div>
      </div>
    </div>`;
  }

  _tiles() {
    const today = this._valid("today") ? this._val("today", 2) : this._valid("today_calc") ? this._val("today_calc", 0) : "–";
    const peakT = this._valid("peak_time") ? ` · ${this._esc(this._st("peak_time").state)}` : "";
    return `<div class="tiles">
      <div class="tile" ${this._ent("today")}><ha-icon icon="mdi:white-balance-sunny"></ha-icon><b>${today}</b><span>${this._t("today")}</span></div>
      <div class="tile" ${this._ent("total")}><ha-icon icon="mdi:sigma"></ha-icon><b>${this._val("total", 1)}</b><span>${this._t("total")}</span></div>
      <div class="tile" ${this._ent("peak_power")}><ha-icon icon="mdi:summit"></ha-icon><b>${this._val("peak_power", 0)}</b><span>${this._t("peak")}${peakT}</span></div>
      <div class="tile" ${this._ent("prod_time")}><ha-icon icon="mdi:timer-sand"></ha-icon><b>${this._valid("prod_time") ? this._esc(this._st("prod_time").state) : "–"}</b><span>${this._t("runtime")}</span></div>
    </div>`;
  }

  _flow(mode) {
    const on = mode === "producing" && this._num("output_power") > 0;
    const eff = this._valid("efficiency") && !isNaN(this._num("efficiency")) ? this._val("efficiency", 1) : this._val("efficiency_total", 1);
    return `<div class="flow ${on ? "on" : ""}">
      <div class="node" ${this._ent("pv1_power")}>
        <ha-icon icon="mdi:solar-panel"></ha-icon><div class="nt">${this._t("pv")}</div>
        <div class="nv">${this._val("pv1_power", 0)}</div>
        <div class="ns"><span ${this._ent("pv1_voltage")}>${this._val("pv1_voltage", 0)}</span> · <span ${this._ent("pv1_current")}>${this._val("pv1_current", 2)}</span></div>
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
        <div class="ns"><span ${this._ent("grid_current")}>${this._val("grid_current", 2)}</span> · <span ${this._ent("grid_power")}>${this._val("grid_power", 0)}</span></div>
      </div>
    </div>`;
  }

  _chart() {
    const pts = this._hist;
    const W = 600, H = 150, P = 18;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const t0 = start.getTime(), t1 = t0 + 86400000, now = Date.now();
    let body = "";
    if (!pts || !pts.length || pts.every((p) => p[1] === 0)) {
      body = `<text x="${W / 2}" y="${H / 2}" class="empty" text-anchor="middle">${this._t("no_data")}</text>`;
    } else {
      const series = [...pts, [now, pts[pts.length - 1][1]]];
      const maxV = Math.max(Number(this._config.max_power) || 0, ...series.map((p) => p[1])) || 1;
      const x = (t) => P + ((t - t0) / (t1 - t0)) * (W - 2 * P);
      const y = (v) => H - P - (v / maxV) * (H - 2 * P);
      let d = "";
      series.forEach((p, i) => {
        if (i === 0) d += `M${x(p[0])},${y(p[1])}`;
        else d += `H${x(p[0])}V${y(p[1])}`;
      });
      const area = `${d}V${H - P}H${x(series[0][0])}Z`;
      const pk = series.reduce((a, b) => (b[1] > a[1] ? b : a));
      body = `<path d="${area}" class="area"/><path d="${d}" class="line"/>
        <line x1="${x(now)}" x2="${x(now)}" y1="${P}" y2="${H - P}" class="now"/>
        <circle cx="${x(pk[0])}" cy="${y(pk[1])}" r="4.5" class="pk"/>
        <text x="${Math.min(W - 60, Math.max(40, x(pk[0])))}" y="${Math.max(12, y(pk[1]) - 10)}" text-anchor="middle" class="pkt">${this._fmt(pk[1])} W</text>`;
    }
    const ticks = [0, 6, 12, 18, 24].map((hh) => {
      const xx = P + (hh / 24) * (W - 2 * P);
      return `<line x1="${xx}" x2="${xx}" y1="${P}" y2="${H - P}" class="grid"/><text x="${xx}" y="${H - 3}" text-anchor="middle" class="tick">${String(hh).padStart(2, "0")}:00</text>`;
    }).join("");
    return `<div class="sec" ${this._ent("output_power")}>
      <div class="h"><ha-icon icon="mdi:chart-bell-curve-cumulative"></ha-icon>${this._t("chart")}</div>
      <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,185,56,.55)"/><stop offset="1" stop-color="rgba(255,122,47,0)"/></linearGradient></defs>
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
    const fltBad = mode === "fault";
    return `<div class="sec"><div class="h"><ha-icon icon="mdi:heart-pulse"></ha-icon>${this._t("status")}</div>
      <div class="kv">
        <div ${this._ent("status")}><span>${this._t("status")}</span><b class="pill ${mode}">${this._valid("status") ? this._esc(this._tr(this._st("status").state)) : this._t(mode === "fault" ? "faultst" : mode)}</b></div>
        <div ${this._ent("inverter_status")}><span>${this._t("inv_status")}</span><b>${this._val("inverter_status")}</b></div>
        <div ${this._ent("derating")}><span>${this._t("derating")}</span><b class="${derBad ? "warn" : "ok"}">${this._esc(der)}${this._valid("derating_mode") && this._num("derating_mode") > 0 ? ` (${this._st("derating_mode").state})` : ""}</b></div>
        <div ${this._ent("fault")}><span>${this._t("fault")}</span><b class="${fltBad ? "bad" : "ok"}">${this._esc(flt)}</b></div>
        <div ${this._ent("fault_code")}><span>${this._t("fault")} ${this._t("code")}</span><b>${this._esc(fc)} / ${this._esc(fs)}</b></div>
        <div ${this._ent(since[0])}><span>${since[1]}</span><b>${this._rel(since[0])}</b></div>
      </div></div>`;
  }

  _control() {
    const n = this._st("power_limit");
    if (!n && !this._ents.restart && !this._ents.sync) return "";
    const min = n ? n.attributes.min ?? 0 : 0, max = n ? n.attributes.max ?? 100 : 100, step = n ? n.attributes.step ?? 1 : 1;
    const v = n ? parseFloat(n.state) : NaN;
    const btn = (a, icon, label) => this._ents[a] ? `<button data-action="${a}" class="${this._armed[a] ? "armed" : ""}"><ha-icon icon="${icon}"></ha-icon><span>${this._armed[a] ? this._t("sure") : label}</span></button>` : "";
    return `<div class="sec"><div class="h"><ha-icon icon="mdi:tune-variant"></ha-icon>${this._t("control")}</div>
      ${n ? `<div class="limit"><span ${this._ent("power_limit")}>${this._t("power_limit")}</span>
        <input id="limit" type="range" min="${min}" max="${max}" step="${step}" value="${isNaN(v) ? max : v}" style="--p:${((isNaN(v) ? max : v) - min) / (max - min) * 100}%">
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
    return `<div class="sec"><div class="h"><ha-icon icon="mdi:router-wireless"></ha-icon>${this._t("diagnostics")}
        ${online ? `<em class="dot ${online.state === "on" ? "up" : "down"}"></em>` : ""}</div>
      <div class="kv two">
        <div ${this._ent("wifi")}><span>${this._t("wifi")}</span><b>${wifiSvg} ${this._val("wifi", 0)}</b></div>
        <div ${this._ent("uptime")}><span>${this._t("uptime")}</span><b>${this._valid("uptime") ? this._esc(this._st("uptime").state) : "–"}</b></div>
        <div ${this._ent("modbus_errors")}><span>${this._t("modbus")}</span><b class="${me > 50 ? "warn" : ""}">${this._val("modbus_errors", 0)}</b></div>
        <div ${this._ent("firmware")}><span>${this._t("firmware")}</span><b>${this._valid("firmware") ? this._esc(this._st("firmware").state) : "–"}</b></div>
        <div><span>${this._t("ip")}</span><b>${ip ? `<a href="http://${ip}" target="_blank" rel="noopener">${ip}</a>` : "–"}</b></div>
        <div ${this._ent("free_memory")}><span>${this._t("memory")}</span><b>${this._val("free_memory", 0)}</b></div>
        <div ${this._ent("active_power_rate")}><span>${this._t("rate")}</span><b>${this._val("active_power_rate", 0)}</b></div>
        <div ${this._ent("efficiency_total")}><span>${this._t("eff_total")}</span><b>${this._val("efficiency_total", 1)}</b></div>
        <div class="wide" ${this._ent("last_event")}><span>${this._t("last_event")}</span><b>${this._valid("last_event") ? this._esc(this._st("last_event").state) : "–"}</b></div>
        <div class="wide" ${this._ent("last_restart")}><span>${this._t("last_restart")}</span><b>${this._valid("last_restart") ? this._esc(this._st("last_restart").state) : "–"}</b></div>
      </div></div>`;
  }

  _render() {
    const c = this._config;
    if (!this._ents) {
      this.shadowRoot.innerHTML = `<style>${FREYR_CSS}</style><ha-card><div class="nf"><ha-icon icon="mdi:solar-power-variant"></ha-icon>${this._t("not_found")}</div></ha-card>`;
      return;
    }
    const mode = this._mode();
    const title = c.name || this._t("title");
    this.shadowRoot.innerHTML = `<style>${FREYR_CSS}</style>
    <ha-card class="${mode}">
      <div class="glow"></div>
      <div class="head">
        <div><div class="title">${this._esc(title)}</div><div class="subt">Freyr · ${this._esc(this._deviceName || "Growatt")}</div></div>
        <div class="pill ${mode}" ${this._ent("status")}>${this._t(mode === "fault" ? "faultst" : mode === "producing" ? "producing" : mode)}</div>
      </div>
      ${this._gauge(mode)}
      ${this._tiles()}
      ${c.show_flow ? this._flow(mode) : ""}
      ${c.show_chart ? this._chart() : ""}
      ${c.show_status ? this._status(mode) : ""}
      ${c.show_control ? this._control() : ""}
      ${c.show_diagnostics ? this._diag() : ""}
    </ha-card>`;
  }
}

const FREYR_CSS = `
:host{--fg:#fff4dc;--mut:rgba(255,236,200,.62);--gold:#ffb938;--org:#ff7a2f;--line:rgba(255,200,120,.14);}
ha-card{display:block;position:relative;overflow:hidden;isolation:isolate;border-radius:var(--ha-card-border-radius,16px);padding:16px 16px 12px;color:var(--fg);
  background:radial-gradient(120% 70% at 50% 0%,#3a2410 0%,#1d140c 45%,#120d09 100%);border:1px solid rgba(255,185,56,.18)}
.glow{position:absolute;inset:-40% -20% auto;height:70%;background:radial-gradient(closest-side,rgba(255,170,60,.28),transparent);pointer-events:none;transition:opacity 1s}
ha-card.waiting .glow,ha-card.offline .glow{opacity:.25}
.head{display:flex;justify-content:space-between;align-items:flex-start;position:relative}
.title{font-size:20px;font-weight:600;letter-spacing:.3px}
.subt{font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:1.6px;margin-top:2px}
.pill{font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);cursor:pointer;white-space:nowrap}
.pill.producing{background:rgba(255,185,56,.2);color:#ffd47a;box-shadow:0 0 12px rgba(255,185,56,.35)}
.pill.waiting{background:rgba(150,170,255,.14);color:#c4cfff}
.pill.fault{background:rgba(255,80,60,.22);color:#ff9c8c;animation:pulse 1.4s infinite}
.pill.offline{background:rgba(160,160,160,.18);color:#bbb}
@keyframes pulse{50%{box-shadow:0 0 14px rgba(255,80,60,.6)}}
.gauge{position:relative;width:min(240px,70%);margin:4px auto 6px;aspect-ratio:1}
.gauge svg{width:100%;height:100%;overflow:visible}
.track{fill:none;stroke:rgba(255,255,255,.08);stroke-width:13;stroke-linecap:round}
.bar{fill:none;stroke-width:13;stroke-linecap:round;filter:drop-shadow(0 0 6px rgba(255,170,60,.7));transition:stroke-dasharray 1s ease}
.limmark{stroke:#fff;stroke-width:2.5;opacity:.8;stroke-dasharray:3 3}
.rays{stroke:var(--gold);stroke-width:3;stroke-linecap:round;opacity:calc(.15 + var(--r) * .85);transform-origin:110px 110px;animation:spin 40s linear infinite}
.core{opacity:calc(.3 + var(--r) * .7)}
.gauge.waiting .rays,.gauge.offline .rays{opacity:.08;animation:none}
.gauge.waiting .core,.gauge.offline .core{opacity:.15}
.gauge.fault .rays{stroke:#ff6a50}
@keyframes spin{to{transform:rotate(360deg)}}
.center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer}
.big{font-size:44px;font-weight:700;line-height:1;background:linear-gradient(180deg,#fff6d0,#ffb938);-webkit-background-clip:text;background-clip:text;color:transparent}
.big small{font-size:18px}
.sub{font-size:12px;color:var(--mut);margin-top:6px}
.state{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:var(--gold);margin-top:6px}
.gauge.waiting .state{color:#aab6ff}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 12px}
.tile{background:rgba(255,255,255,.045);border:1px solid var(--line);border-radius:14px;padding:9px 6px;text-align:center;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
.tile ha-icon{--mdc-icon-size:18px;color:var(--gold)}
.tile b{font-size:14px;white-space:nowrap}
.tile span{font-size:10.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.flow{display:flex;align-items:center;gap:4px;margin-bottom:12px}
.node{flex:1;min-width:0;background:rgba(255,255,255,.045);border:1px solid var(--line);border-radius:14px;padding:8px 6px;text-align:center;cursor:pointer}
.node ha-icon{--mdc-icon-size:22px;color:var(--gold)}
.nt{font-size:10.5px;color:var(--mut);text-transform:uppercase;letter-spacing:1px}
.nv{font-size:15px;font-weight:600}
.ns{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pipe{width:30px;height:4px;border-radius:2px;background:rgba(255,255,255,.08);position:relative;overflow:hidden;flex:none}
.flow.on .pipe i{position:absolute;top:0;width:6px;height:4px;border-radius:2px;background:var(--gold);box-shadow:0 0 6px var(--gold);animation:run 1.5s linear infinite}
.flow.on .pipe i:nth-child(2){animation-delay:.5s}.flow.on .pipe i:nth-child(3){animation-delay:1s}
@keyframes run{from{left:-6px}to{left:30px}}
.sec{background:rgba(0,0,0,.18);border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin-bottom:10px}
.h{display:flex;align-items:center;gap:6px;font-size:12px;text-transform:uppercase;letter-spacing:1.4px;color:var(--mut);margin-bottom:8px}
.h ha-icon{--mdc-icon-size:16px;color:var(--gold)}
.chart{width:100%;height:130px;display:block}
.chart .area{fill:url(#ag)}.chart .line{fill:none;stroke:var(--gold);stroke-width:2;vector-effect:non-scaling-stroke}
.chart .grid{stroke:rgba(255,255,255,.06);vector-effect:non-scaling-stroke}
.chart .tick{fill:var(--mut);font-size:10px}.chart .empty{fill:var(--mut);font-size:13px}
.chart .now{stroke:rgba(255,255,255,.35);stroke-dasharray:3 3;vector-effect:non-scaling-stroke}
.chart .pk{fill:#fff3c4;stroke:var(--org);stroke-width:2}.chart .pkt{fill:#ffe39a;font-size:11px;font-weight:600}
.kv{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px}
.kv>div{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;padding:3px 0;border-bottom:1px dashed rgba(255,255,255,.06);cursor:pointer;min-width:0}
.kv>div.wide{grid-column:1/-1}
.kv span{color:var(--mut);white-space:nowrap}
.kv b{font-weight:500;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px}
.kv b.ok{color:#9be59b}.kv b.warn{color:#ffcf6a}.kv b.bad{color:#ff8f80}
.kv a{color:#ffd47a;text-decoration:none}
.wifi{width:18px;height:13px}.wifi rect{fill:rgba(255,255,255,.15)}.wifi rect.on{fill:var(--gold)}
.dot{width:8px;height:8px;border-radius:50%;margin-left:auto}.dot.up{background:#5fd35f;box-shadow:0 0 8px #5fd35f}.dot.down{background:#e05050}
.limit{display:flex;align-items:center;gap:10px;font-size:13px}
.limit span{color:var(--mut);cursor:pointer;white-space:nowrap}
.limit b{min-width:48px;text-align:right}
input[type=range]{flex:1;-webkit-appearance:none;appearance:none;height:6px;border-radius:3px;
  background:linear-gradient(90deg,var(--org),var(--gold) var(--p),rgba(255,255,255,.12) var(--p))}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#fff3c4;border:3px solid var(--gold);box-shadow:0 0 10px rgba(255,185,56,.7);cursor:pointer}
input[type=range]::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#fff3c4;border:3px solid var(--gold);cursor:pointer}
.limhint{font-size:11px;color:var(--mut);text-align:right;margin:2px 0 8px}
.btns{display:flex;gap:8px}
button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:13px;color:var(--fg);
  background:rgba(255,185,56,.1);border:1px solid rgba(255,185,56,.3);border-radius:12px;padding:8px;cursor:pointer;transition:.2s}
button ha-icon{--mdc-icon-size:18px;color:var(--gold)}
button:hover{background:rgba(255,185,56,.2)}
button.armed{background:rgba(255,90,60,.25);border-color:#ff7a5c}
button.done{background:rgba(95,211,95,.2);border-color:#5fd35f}
.nf{padding:20px;display:flex;gap:10px;align-items:center;color:var(--mut)}
@media (max-width:420px){.tiles{grid-template-columns:repeat(2,1fr)}.kv{grid-template-columns:1fr}.pipe{width:16px}@keyframes run{from{left:-6px}to{left:16px}}}
`;

/* ---------- graphical editor ---------- */
class FreyrInverterCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...FREYR_DEFAULTS, ...config }; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._render(); }
  _render() {
    if (!this._hass || !this._config) return;
    const de = (this._hass.language || "").startsWith("de");
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => ({
        device: de ? "Gerät (OpenInverterGateway) – leer = automatisch" : "Device (OpenInverterGateway) – empty = auto",
        name: de ? "Titel" : "Title",
        max_power: de ? "Max. Leistung des Wechselrichters (W)" : "Inverter max power (W)",
        show_flow: de ? "Energiefluss anzeigen" : "Show energy flow",
        show_chart: de ? "Tagesverlauf anzeigen" : "Show daily chart",
        show_status: de ? "Status & Fehler anzeigen" : "Show status & faults",
        show_control: de ? "Steuerung anzeigen" : "Show controls",
        show_diagnostics: de ? "Stick-Diagnose anzeigen" : "Show stick diagnostics",
      }[s.name] || s.name);
      this._form.addEventListener("value-changed", (e) => {
        const cfg = { ...e.detail.value };
        if (!cfg.device) delete cfg.device;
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
      { type: "grid", name: "", schema: [
        { name: "show_flow", selector: { boolean: {} } },
        { name: "show_chart", selector: { boolean: {} } },
        { name: "show_status", selector: { boolean: {} } },
        { name: "show_control", selector: { boolean: {} } },
        { name: "show_diagnostics", selector: { boolean: {} } },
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
