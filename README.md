# SAZUMI CAPTCHA (`scaptcha`)

> [!WARNING]
> **Active Development Notice:** This project is currently in active development and is **not recommended for production use yet**. Internal APIs, token structures, and verification layers may introduce breaking changes before the first stable release.

Dynamic anti-bot, anti-DDoS, and anti-scraping verification engine built with **Sazumi Liquid Glass UI**, **Multi-Threaded SHA-256 Proof-of-Work**, **Hardware & Engine Attestation**, **Behavioral Biometrics**, **Closed Shadow DOM Isolation**, and **Stateless HMAC-SHA256 Server Verification**.

---

## Project Structure

```text
scaptcha/
├── client/
│   ├── captcha.js
│   └── esm.js
├── css/
│   └── captcha.css
├── server/
│   └── server.js
├── demo/
│   └── index.html
├── package.json
└── README.md
```

---

## Security Architecture

1. **Closed Shadow DOM & Native API Freeze**: Locks native browser references at boot and renders inside `ShadowRoot (closed)` so external DOM scrapers and synthetic query selectors cannot inspect or trigger internal elements.
2. **Automation & Headless Detection**: Audits `navigator.webdriver` (including prototype getter overrides), ChromeDriver (`$cdc_` / `$wdc_`), Playwright, Puppeteer, Selenium, PhantomJS globals, and synthetic untrusted events (`isTrusted === false`).
3. **Hardware & Engine Attestation**: Computes deterministic device digests using Canvas 2D subpixel blending, WebGL GPU renderer inspection (flagging software rasterizers such as `SwiftShader` and `llvmpipe`), `OfflineAudioContext`, CPU concurrency, and display metrics.
4. **Web Worker SHA-256 Proof-of-Work (PoW)**: Solves cryptographic SHA-256 leading-zero-bit challenges off the main thread for smooth 60/120fps rendering while imposing an asymmetric CPU cost on automated DDoS floods.
5. **Behavioral Biometrics**: Analyzes pointer velocity variance, trajectory curvature entropy, touch signals, and physical press duration so genuine human visitors verify automatically in **Managed Mode** with zero friction.
6. **Dynamic Host Adaptation**: Automatically binds challenges to the monitored `hostname`, syncs with real-time Dark/Light theme switches (`MutationObserver`), and adapts to the host website's accent color.
7. **Server-Side Cryptographic Verification (`server/server.js`)**: Verifies `HMAC-SHA256` signatures in constant time (`timingSafeEqual`), enforces single-use replay protection, escalates PoW difficulty per IP request velocity, and validates SHA-256 PoW mathematically in $O(1)$.

---

## Quick Start via GitHub CDN (`SazumiVicky/scaptcha`)

### 1. Global `<script>` Embed

```html
<div id="sazumi_box"></div>

<script src="https://cdn.jsdelivr.net/gh/SazumiVicky/scaptcha@main/client/captcha.js"></script>
<script>
  sazumi_init("#sazumi_box", {
    sazumi_sitekey: "sazumi_prod_key",
    sazumi_mode: "managed",
    sazumi_theme: "auto",
    sazumi_variant: "sheet",
    sazumi_sensitivity: "balanced",
    sazumi_difficulty: 14,
    sazumi_on_verify: function (sazumi_token, sazumi_telemetry) {
      console.log(sazumi_token, sazumi_telemetry);
    }
  });
</script>
```

### 2. ES Module Import

```html
<script type="module">
  import { sazumi_render, sazumi_protect } from "https://cdn.jsdelivr.net/gh/SazumiVicky/scaptcha@main/client/esm.js";

  sazumi_render("#sazumi_box", {
    sazumi_sitekey: "sazumi_prod_key",
    sazumi_mode: "managed",
    sazumi_theme: "auto"
  });
</script>
```

### 3. Full-Website Liquid Glass Gate (Anti-DDoS & Anti-Scraping)

```html
<script src="https://cdn.jsdelivr.net/gh/SazumiVicky/scaptcha@main/client/captcha.js"></script>
<script>
  sazumi_protect({
    sazumi_sitekey: "sazumi_gate_shield",
    sazumi_theme: "auto",
    sazumi_sensitivity: "strict",
    sazumi_difficulty: 14,
    sazumi_guard_selector: "main"
  });
</script>
```

### 4. Declarative HTML Auto-Mount

```html
<form action="/submit" method="POST">
  <div
    class="scaptcha"
    data-sitekey="sazumi_prod_key"
    data-mode="managed"
    data-theme="auto"
    data-variant="card"
    data-sensitivity="balanced"
    data-difficulty="14">
  </div>
  <button type="submit">Submit</button>
</form>
<script src="https://cdn.jsdelivr.net/gh/SazumiVicky/scaptcha@main/client/captcha.js"></script>
```

---

## Backend Cryptographic Verification (`server/server.js`)

Pair the client widget with `server/server.js` so direct `curl`, Python, or HTTP replay requests cannot bypass your endpoints:

```javascript
const express = require("express");
const { sazumi_create_challenge, sazumi_middleware } = require("./server/server.js");

const sazumi_app = express();
sazumi_app.use(express.json());

const sazumi_secret_key = process.env.SAZUMI_SECRET || "replace_with_strong_random_secret";

sazumi_app.post("/api/scaptcha/challenge", function (sazumi_req, sazumi_res) {
  const sazumi_chal = sazumi_create_challenge({
    sazumi_secret: sazumi_secret_key,
    sazumi_hostname: sazumi_req.body.sazumi_hostname,
    sazumi_ip: sazumi_req.ip,
    sazumi_difficulty: 14,
    sazumi_ttl: 300
  });
  if (sazumi_chal.sazumi_blocked) {
    return sazumi_res.status(429).json(sazumi_chal);
  }
  sazumi_res.json(sazumi_chal);
});

sazumi_app.post(
  "/api/login",
  sazumi_middleware({
    sazumi_secret: sazumi_secret_key,
    sazumi_min_difficulty: 14,
    sazumi_min_trust: 50,
    sazumi_bind_ip: true
  }),
  function (sazumi_req, sazumi_res) {
    sazumi_res.json({ sazumi_ok: true, sazumi_audit: sazumi_req.sazumi_verification });
  }
);
```

Connect the challenge endpoint in your frontend configuration:

```javascript
sazumi_init("#sazumi_box", {
  sazumi_sitekey: "sazumi_prod_key",
  sazumi_challenge_url: "/api/scaptcha/challenge"
});
```

---

## Configuration Options (`sazumi_options`)

| Option | Type / Values | Default | Description |
| :--- | :--- | :--- | :--- |
| `sazumi_sitekey` | `string` | `"sazumi_public_default"` | Public identifier for the protected website |
| `sazumi_mode` | `"managed"` \| `"interactive"` \| `"non-interactive"` \| `"gate"` \| `"invisible"` | `"managed"` | Dynamic verification mode |
| `sazumi_theme` | `"auto"` \| `"dark"` \| `"light"` | `"auto"` | Syncs automatically with host website dark/light mode |
| `sazumi_variant` | `"sheet"` \| `"card"` \| `"pill"` \| `"compact"` | `"sheet"` | `.sazumi-liquid-glass` shape (`34px 34px 0 0`, `24px`, `999px`) |
| `sazumi_radius` | `string \| null` | `null` | Custom `border-radius` override |
| `sazumi_accent` | `"auto"` \| `string` | `"auto"` | Auto-detects host theme color or accepts custom hex/rgb |
| `sazumi_labels` | `object \| null` | `null` | Custom UI label overrides |
| `sazumi_difficulty` | `number` (`8` to `22`) | `13` | SHA-256 Proof-of-Work leading zero bits |
| `sazumi_sensitivity` | `"low"` \| `"balanced"` \| `"strict"` \| `"fortress"` | `"balanced"` | Device & behavioral risk evaluation strictness |
| `sazumi_hold_ms` | `number` | `0` | Press-and-hold verification duration in ms (e.g. `550`) |
| `sazumi_ttl` | `number` | `300` | Token validity lifetime in seconds |
| `sazumi_auto_refresh` | `boolean` | `true` | Automatically refreshes token upon expiration |
| `sazumi_persist_session` | `boolean` | `false` | Caches verified token in `sessionStorage` until TTL expiry |
| `sazumi_anti_scrape` | `boolean` | `true` | Enables anti-scraping DOM lock and bot attributes |
| `sazumi_protect_forms` | `boolean` | `true` | Blocks parent `<form>` submission until token is issued |
| `sazumi_guard_selector` | `string \| null` | `null` | CSS selector for page elements blurred/locked until verified |
| `sazumi_input_name` | `string` | `"sazumi-captcha-response"` | Hidden form input field name |
| `sazumi_challenge_url` | `string \| null` | `null` | Backend endpoint issuing HMAC-signed challenges |
| `sazumi_verify_url` | `string \| null` | `null` | Optional backend endpoint for immediate token verification |
| `sazumi_brand` | `{ sazumi_name, sazumi_icon, sazumi_show }` | `"SAZUMI"` + avatar | Brand badge settings |
| `sazumi_on_verify` | `function(sazumi_token, sazumi_telemetry)` | `null` | Callback fired when verification succeeds |
| `sazumi_on_error` | `function(sazumi_err)` | `null` | Callback fired when automation or an anomaly is blocked |
| `sazumi_on_expire` | `function(sazumi_id)` | `null` | Callback fired when a token expires |

---

## Public JavaScript API (`window.scaptcha` / `window.sazumi_captcha` / `window.SazumiCaptcha`)

- `sazumi_render(sazumi_target, sazumi_options)` / `sazumi_init(...)`
- `sazumi_protect(sazumi_options)`
- `sazumi_verify(sazumi_widget_id)`
- `sazumi_get_token(sazumi_widget_id)`
- `sazumi_get_telemetry(sazumi_widget_id)`
- `sazumi_verify_token_local(sazumi_token, sazumi_sitekey)`
- `sazumi_set_theme(sazumi_theme, sazumi_widget_id)`
- `sazumi_set_accent(sazumi_color, sazumi_widget_id)`
- `sazumi_reset(sazumi_widget_id)`
- `sazumi_destroy(sazumi_widget_id)`
