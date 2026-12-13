# ☀️ Freyr Inverter Card

**Golden inverter card for Growatt inverters running [OpenInverterGateway](https://github.com/OpenInverterGateway/OpenInverterGateway) – made for balcony PV (Balkonkraftwerk).**

Named after Freyr, the Norse god of sunshine and harvest. Part of the card family with Helios Compass, Thor, Surtr, Sleipnir and Sol & Luna.

![Preview](preview.png)

### Designs

![Themes](themes.png)

## Features

- **Sun gauge** – live output power against the inverter's max power, with rays that grow with production and a marker for the active power limit
- **Today at a glance** – yield today, total yield, peak power (with time) and production time
- **Energy flow** – PV1 (V · A · W) → inverter (temperature, efficiency) → grid (V · A · VA), animated while producing
- **Daily power curve** – from Home Assistant history, with peak marker and "now" line
- **Status & faults** – status, derating, fault + fault/sub code, online/offline since
- **Controls** – power limit slider, restart stick and sync inverter time (two-step confirmation)
- **Stick diagnostics** – WiFi signal bars, uptime, Modbus errors, firmware, IP (clickable), free memory, last event / restart
- **Auto discovery** – finds all OpenInverterGateway entities of the device automatically
- **Graphical editor** – every option can be set in the UI
- **11 themes** – Freyr Gold, Aurora, Ember, Inferno, Muspelheim, Frost (light), Frost (blue), Midnight (minimal), Light, Dark, Home Assistant theme – shared with the whole card family – plus your own accent colours
- **3 gauge styles** – sun ring, half circle, flat bar
- **3 chart types** – area, line, bars per hour (Wh)
- Choose tiles, toggle every section, compact mode, animations and sun rays on/off
- Smart power source: uses *Output Power*, falls back to grid output when the inverter reports 0 W at low light
- Durations (runtime, uptime) shown as `5h 12m`
- Adapts to narrow cards automatically
- German & English, tap any value for its history (more-info)

## Installation

### HACS (custom repository)
1. HACS → ⋮ → *Custom repositories* → `https://github.com/muhkuh666/Freyr-Inverter-Card`, type **Dashboard**
2. Install **Freyr Inverter Card**, reload the browser

### Manual
Copy `freyr-inverter-card.js` to `/config/www/` and add it as a dashboard resource (`/local/freyr-inverter-card.js`, JavaScript module).

## Configuration

```yaml
type: custom:freyr-inverter-card
name: Balkonkraftwerk
device: 1a2b3c...        # optional – leave empty for auto detection
max_power: 800           # inverter rated power in W
power_source: auto       # auto | output_power | grid_power | pv1_power | input_power
theme: gold              # gold | aurora | ember | inferno | muspel | frost | glacier | midnight | ha | light | dark
gauge_style: ring        # ring | half | bar
chart_type: area         # area | line | bars
chart_height: 130
accent_color: [255, 185, 56]     # optional
accent_color_2: [255, 122, 47]   # optional
compact: false
animations: true
show_rays: true
show_header: true
show_gauge: true
show_tiles: true
tiles: [today, total, peak, runtime]   # + pv_total, efficiency
show_flow: true
show_chart: true
show_status: true
show_control: true
show_diagnostics: true
# optional, only if auto detection picks a wrong entity:
# entities:
#   output_power: sensor.ratatoskr_output_power   # replace with YOUR entity id
```

Entity keys for overrides: `output_power, input_power, pv1_voltage, pv1_current, pv1_power, grid_voltage, grid_current, grid_power, temp, ipm_temp, today, today_calc, total, pv_total, status, inverter_status, active, online_since, offline_since, derating, derating_mode, fault, fault_code, fault_sub_code, efficiency, efficiency_total, peak_power, peak_time, prod_time, power_limit, restart, sync, active_power_rate, firmware, free_memory, ip, last_event, last_restart, modbus_errors, online, uptime, wifi`

---

## 🇩🇪 Deutsch

Goldene Wechselrichter-Karte für Growatt-Wechselrichter mit OpenInverterGateway-Stick – gemacht fürs Balkonkraftwerk. 6 Designs (Gold, Nordlicht, Glut, Frost, Midnight, HA-Theme) mit eigenen Akzentfarben, 3 Anzeige-Stile (Sonnenring, Halbkreis, Balken), 3 Diagrammtypen. Sonnen-Anzeige mit Leistungsgrenze, Tageswerte, Energiefluss, Tagesverlauf, Status & Fehler, Steuerung (Leistungsgrenze, Stick-Neustart, Zeit-Sync) und Stick-Diagnose. Alle Entitäten werden automatisch erkannt, alles ist im grafischen Editor einstellbar.

## ☕ Support

If you like this card: [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

## License

MIT © muhkuh666
