# SAZUMI CAPTCHA (`scaptcha`)

> [!WARNING]
> **Active Development Notice:** This project is currently in active development and is **not recommended for production use yet**. Internal APIs, token structures, and verification layers may introduce breaking changes before the first stable release.

Invisible captcha with server-chosen browser tasks, SHA-256 proof-of-work, server-side risk scoring, quotas, and single-use tokens.

**This mode raises the cost of running bots. It does not prove that a visitor is human.** See [Limits](#limits).

## How it works

1. The server creates a random single-use challenge: three or four browser tasks (layout, text, Canvas, event loop, Web Worker) with random parameters and a proof-of-work of 16 to 20 bits.
2. The widget returns the challenge id, the proof counter, and the raw task results. It never sends a score, a pass status, a hostname, or a difficulty.
3. The server consumes the challenge, checks the results, and scores the risk from the results, headers, timing, and local history.
   - Low risk: a token is issued.
   - Medium risk: a new challenge with more work and a smaller quota.
   - High risk: rejected, with a growing delay.
4. Your backend redeems the token once, for one action.

## Project structure

| Path | Contents |
| :--- | :--- |
| `client/captcha.js`, `client/esm.js` | Widget: script and ES module |
| `server/server.js` | Entry point: guard, challenge, verify, redeem |
| `server/tasks.js` | Creates and checks the browser tasks |
| `server/policy.js` | Risk score and proof-of-work difficulty |
| `server/store.js` | Memory and Redis stores |
| `server/network.js` | Client IP, IPv6 grouping, trusted proxies |
| `server/http.js` | Request handlers and middleware |
| `demo/`, `css/` | Static demo with a simulated server; it gives no protection |
| `test/` | Test suite, including two attackers |

## Install the server (Express)

Requires Node.js 22 or newer. Install from GitHub, pinned to a commit you reviewed:

```bash
npm install github:SazumiVicky/scaptcha#COMMIT_SHA express redis
```

The package itself has no dependencies. `express` and `redis` are only used by this example.

```javascript
const express = require("express");
const { createClient } = require("redis");
const sazumi_captcha = require("scaptcha/server");

async function sazumi_start() {
  const sazumi_redis = createClient({ url: process.env.REDIS_URL });
  await sazumi_redis.connect();

  const sazumi_guard = sazumi_captcha.sazumi_create_guard({
    sazumi_sites: {
      sazumi_prod_key: { sazumi_hostnames: ["example.com"], sazumi_actions: ["login"] }
    },
    sazumi_store: sazumi_captcha.sazumi_create_redis_store({
      sazumi_command: function (sazumi_args) { return sazumi_redis.sendCommand(sazumi_args); }
    })
  });
  const sazumi_handlers = sazumi_captcha.sazumi_create_handlers(sazumi_guard);

  const sazumi_app = express();
  sazumi_app.all("/api/scaptcha/challenge", sazumi_handlers.sazumi_challenge);
  sazumi_app.all("/api/scaptcha/verify", sazumi_handlers.sazumi_verify);
  sazumi_app.post("/api/login", express.json(), sazumi_captcha.sazumi_middleware(sazumi_guard, {
    sazumi_sitekey: "sazumi_prod_key",
    sazumi_action: "login"
  }), function (sazumi_req, sazumi_res) {
    sazumi_res.json({ sazumi_ok: true });
  });
  sazumi_app.listen(3000);
}

sazumi_start();
```

- Send the token in the `sazumi-captcha-response` body field (added to forms automatically) or in the `x-sazumi-token` header.
- The captcha endpoints and the redeeming backend must share one host, because the session cookie is host-only.
- For local development without Redis use `sazumi_store: sazumi_captcha.sazumi_create_memory_store()` with `sazumi_dev: true`. This allows `http` origins and a cookie without `Secure`. It refuses to start when `NODE_ENV=production`.
- No secret is required: the server signs nothing. Sessions, challenges, and tokens are random values looked up in the store.

## Socket.IO

The core does not depend on Express. Redeem the token during the handshake:

```javascript
sazumi_io.use(async function (sazumi_socket, sazumi_next) {
  const sazumi_out = await sazumi_guard.sazumi_redeem_token(sazumi_socket.handshake.auth.sazumi_token, {
    sazumi_request: sazumi_socket.request,
    sazumi_sitekey: "sazumi_prod_key",
    sazumi_action: "chat",
    sazumi_hostname: "example.com"
  });
  sazumi_next(sazumi_out.sazumi_success ? undefined : new Error("captcha_rejected"));
});
```

Add `"chat"` to `sazumi_actions`. A reconnect needs a new token. One token opens one connection, so rate-limit messages separately.

## Install the widget

Pin the CDN file to a commit, never to a branch. Replace `COMMIT_SHA` with the full commit hash of the version you reviewed. The hash below belongs to `client/captcha.js` 2.0.0.

```html
<div id="sazumi_box"></div>
<script
  src="https://cdn.jsdelivr.net/gh/SazumiVicky/scaptcha@COMMIT_SHA/client/captcha.js"
  integrity="sha384-/a9JnDLZecF/XIASY7QpIDSawqM0017DlN6r3vDeU1HTcUKzyMTyTbIzTj9GlG47"
  crossorigin="anonymous"></script>
<script>
  sazumi_init("#sazumi_box", {
    sazumi_sitekey: "sazumi_prod_key",
    sazumi_action: "login",
    sazumi_challenge_url: "/api/scaptcha/challenge",
    sazumi_verify_url: "/api/scaptcha/verify",
    sazumi_on_verify: function (sazumi_token) {
      console.log("token ready");
    }
  });
</script>
```

If the file changes, compute the hash again:

```bash
node -e "console.log('sha384-' + require('crypto').createHash('sha384').update(require('fs').readFileSync('client/captcha.js')).digest('base64'))"
```

Run it on the file as committed (LF line endings). `client/esm.js` imports `captcha.js`, and SRI does not cover that import, so self-host the module version.

Declarative mount:

```html
<form action="/api/login" method="POST">
  <div class="scaptcha" data-sitekey="sazumi_prod_key" data-action="login"
    data-challenge-url="/api/scaptcha/challenge" data-verify-url="/api/scaptcha/verify"></div>
  <button type="submit">Submit</button>
</form>
```

`sazumi_protect(sazumi_options)` shows a full-page gate. The gate is cosmetic: content already sent to the browser can be read without it. Protect the data on your server.

With a Content Security Policy, allow `worker-src blob:` and `style-src 'unsafe-inline'`.

## Puzzle mode (optional)

`sazumi_mode: "puzzle"` shows a slider puzzle on top of the same checks. No other mode ever shows it. To require it for an action, set `sazumi_require_puzzle: true` in the middleware or in `sazumi_redeem_token`.

**The hole position is sent to the browser, so a bot can read it and answer correctly.** The puzzle adds friction, not proof. The server checks the position (tolerance 5.6 units), and a wrong position consumes the challenge.

## Cloudflare and other proxies

By default the server uses the socket address and ignores every IP header. Behind Cloudflare:

```javascript
sazumi_captcha.sazumi_create_guard({
  // sazumi_sites and sazumi_store as above
  sazumi_client_ip_header: "cf-connecting-ip",
  sazumi_trusted_proxies: process.env.CLOUDFLARE_CIDRS.split(","),
  sazumi_proxy_signals: function (sazumi_headers) {
    return { sazumi_tls: sazumi_headers["x-ja4"] };
  }
});
```

- Take the CIDR list from <https://www.cloudflare.com/ips/> and keep it updated. If the list is outdated, visitors share the proxy's quota.
- Block direct access to the origin server (firewall or Cloudflare Tunnel).
- If another proxy such as nginx sits between Cloudflare and Node, list that proxy's address and make it accept `CF-Connecting-IP` only from Cloudflare.
- For a generic proxy use `x-forwarded-for`. The rightmost address that is not a trusted proxy is used.
- `sazumi_proxy_signals` is optional and only runs for trusted proxies. It may return `sazumi_bot_score` (0 to 1, 1 = bot) and `sazumi_tls`. Cloudflare does not send these as headers by default; add them with a Transform Rule if your plan has them.

## Server configuration

| Key | Default | Description |
| :--- | :--- | :--- |
| `sazumi_sites` | required | Allowed hostnames and actions per sitekey |
| `sazumi_store` | required | Redis store, memory store (development), or your own atomic store |
| `sazumi_policy` | built in | Object with `sazumi_difficulty(signals)` and `sazumi_decide(signals)`; see `server/policy.js` |
| `sazumi_limits` | below | Quota overrides |
| `sazumi_challenge_ttl_ms`, `sazumi_token_ttl_ms` | `120000` | At most 120 seconds |
| `sazumi_store_timeout_ms` | `2000` | A slow store rejects the request |
| `sazumi_cross_site` | `false` | Cookie becomes `SameSite=None; Partitioned` for embeds on another site. Browsers that block such cookies will fail |
| `sazumi_log` | `console.warn` | Receives the detailed reason, without tokens or IP addresses |

| Quota | Window | IP | Session | Site | Action | Global |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| `create`, `verify` | 1 min | 60 | 8 | 3000 | 1500 | 6000 |
| `redeem` | 1 min | 120 | 30 | 3000 | 1500 | 6000 |
| `issue` | 1 hour | 300 | 60 | 60000 | 30000 | 120000 |
| `fail` | 10 min | 40 | 12 | 20000 | 10000 | 40000 |
| `session` (new sessions) | 10 min | 60 | – | – | – | 20000 |

IPv6 is counted per /64. Each redeemed token adds 2 to the session's create and verify quota, up to 30 (`growth`). Offices, schools, and mobile carriers share one IP: raise the IP limits if your logs show `create_quota` for real users.

## Error responses

The browser receives only a general code. The detailed reason goes to `sazumi_log`.

| Status | `sazumi_error` | Meaning |
| :--- | :--- | :--- |
| 400 | `invalid_request` | Wrong format, unknown field, sitekey, action, or origin |
| 403 | `rejected` | Failed, expired, or already used. With `sazumi_retry: true` the widget tries a new challenge |
| 403 | `puzzle_mismatch` | Wrong puzzle position |
| 429 | `rate_limited` | Quota or delay; wait `sazumi_retry_after_ms` |
| 503 | `unavailable` | Store or internal failure; the request is refused |

## Data

| Data | Purpose | Kept |
| :--- | :--- | :--- |
| Random session cookie `__Host-sazumi_sid` (stored as a hash) | Quotas and token binding | 24 hours |
| Hash of the IP address or IPv6 /64 | Quotas and token binding | Up to 1 hour |
| Hash of User-Agent and Accept-Language, optional TLS fingerprint | Detects changes during one challenge | Up to 120 seconds |
| Challenge, hash of the token | Single use | Up to 120 seconds |

Task results are checked and not stored. No device fingerprint is collected. Hashed IP addresses are pseudonymous, not anonymous. They can be guessed by trying all addresses, so protect the store.

## Migrating from v1

- All v1 tokens (`szm_v1.`) are rejected. There is no compatibility mode, so deploy client and server together.
- Server: replace `sazumi_create_challenge(options)`, `sazumi_verify_token`, and `sazumi_middleware({ sazumi_secret })` with `sazumi_create_guard` as shown above. Remove `SAZUMI_SECRET`.
- Client: set both `sazumi_challenge_url` and `sazumi_verify_url`. The widget no longer creates its own challenge and fails with `server_url_required` without them.
- Telemetry no longer contains a trust score, risk level, flags, or fingerprint.

## Threat model

| Attacker | Expected result |
| :--- | :--- |
| Script that only solves the proof-of-work and invents results | Rejected |
| Replay of an old challenge or token | Rejected, single use |
| Forged `X-Forwarded-For` or `CF-Connecting-IP` | Ignored unless the connection comes from a trusted proxy |
| Forged `Origin` from outside a browser | Possible. The origin check protects visitors, not against scripts |
| Script that emulates every task | Can pass, limited by quotas |
| Automated real browser | Can pass, limited by quotas |
| Many IP addresses | Only slowed down |

Everything in a request body is untrusted. Your backend and the store are trusted.

## Limits

These can still get through:

- A script that emulates every browser task. The test suite includes one, and it passes until its quota runs out.
- A real browser driven by automation.
- Many IP addresses. Quotas count per address or /64, and an attacker may own a larger IPv6 block.
- Human solving services.

An attacker can also use up the site or global quota to lock out others, and quotas use fixed windows, so short bursts around a window edge are possible. Proof-of-work does not stop network-level DDoS. Visitors who block cookies, change networks between check and submit, or use a page with `Referrer-Policy: no-referrer` will be rejected.

## Tests

```bash
npm test
```

All tests use a local server. Optional parts are skipped unless configured:

- `SAZUMI_TEST_REDIS=redis://127.0.0.1:6379` tests the Redis store. Use a test instance.
- `SAZUMI_TEST_PLAYWRIGHT` (path to `playwright-core`), `SAZUMI_TEST_FIREFOX`, and `SAZUMI_TEST_WEBKIT` (browser paths) run the browser tests.

---

## Widget options (`sazumi_options`)

| Option | Type / Values | Default | Description |
| :--- | :--- | :--- | :--- |
| `sazumi_sitekey` | `string` | `"sazumi_public_default"` | Public identifier for the protected website |
| `sazumi_action` | `string` | `"default"` | Action the token is issued for; must be listed on the server |
| `sazumi_mode` | `"managed"` \| `"interactive"` \| `"non-interactive"` \| `"gate"` \| `"invisible"` \| `"puzzle"` | `"managed"` | Verification mode. Only `"interactive"` and `"puzzle"` need user input |
| `sazumi_theme` | `"auto"` \| `"dark"` \| `"light"` | `"auto"` | Syncs automatically with host website dark/light mode |
| `sazumi_variant` | `"sheet"` \| `"card"` \| `"pill"` \| `"compact"` | `"sheet"` | Accepted for compatibility; every variant uses the same design |
| `sazumi_radius` | `string \| null` | `null` | Custom `border-radius` override |
| `sazumi_accent` | `"auto"` \| `string` | `"auto"` | Verified box color. `"auto"` uses the built-in green; custom hex/rgb picks the check color with the best contrast |
| `sazumi_labels` | `object \| null` | `null` | Main text overrides: `sazumi_checking`, `sazumi_prompt`, `sazumi_hold_prompt`, `sazumi_verified`, `sazumi_blocked`, `sazumi_offline`, `sazumi_rate_blocked`, `sazumi_expired`, `sazumi_puzzle`, `sazumi_puzzle_wrong` |
| `sazumi_difficulty`, `sazumi_sensitivity`, `sazumi_ttl` | any | – | Accepted so v1 code keeps running, but ignored. The server decides these |
| `sazumi_hold_ms` | `number` | `0` | Press-and-hold verification duration in ms (e.g. `550`), by pointer, Enter, or Space |
| `sazumi_auto_refresh` | `boolean` | `true` | After a token expires, requests a new one on the next user activity |
| `sazumi_persist_session` | `boolean` | `false` | Caches the token in `sessionStorage`. A cached token may already be redeemed, so use this only for cosmetic gates |
| `sazumi_anti_scrape` | `boolean` | `true` | Blocks dragging of page content. This is not a security control |
| `sazumi_protect_forms` | `boolean` | `true` | Blocks parent `<form>` submission until a token is issued |
| `sazumi_guard_selector` | `string \| null` | `null` | CSS selector for page elements blurred/locked until verified |
| `sazumi_input_name` | `string` | `"sazumi-captcha-response"` | Hidden form input field name |
| `sazumi_challenge_url` | `string` | `null` | Required. Endpoint of `sazumi_handlers.sazumi_challenge` |
| `sazumi_verify_url` | `string` | `null` | Required. Endpoint of `sazumi_handlers.sazumi_verify` |
| `sazumi_brand` | `{ sazumi_name, sazumi_icon, sazumi_show }` | `"PT SAZUMI CLOUD INC"` | Bottom strip name; `sazumi_show: false` hides the strip, `sazumi_icon` is no longer displayed |
| `sazumi_on_verify` | `function(sazumi_token, sazumi_telemetry)` | `null` | Callback fired when verification succeeds |
| `sazumi_on_error` | `function(sazumi_err)` | `null` | Callback fired when a check fails |
| `sazumi_on_expire` | `function(sazumi_id)` | `null` | Callback fired when a token expires |

---

## Public JavaScript API (`window.scaptcha` / `window.sazumi_captcha` / `window.SazumiCaptcha`)

- `sazumi_render(sazumi_target, sazumi_options)` / `sazumi_init(...)`
- `sazumi_protect(sazumi_options)`
- `sazumi_verify(sazumi_widget_id)`
- `sazumi_get_token(sazumi_widget_id)`
- `sazumi_get_telemetry(sazumi_widget_id)`
- `sazumi_verify_token_local()` always reports `server_verification_required`; a browser cannot validate a v2 token
- `sazumi_set_theme(sazumi_theme, sazumi_widget_id)`
- `sazumi_set_accent(sazumi_color, sazumi_widget_id)`
- `sazumi_reset(sazumi_widget_id)`
- `sazumi_destroy(sazumi_widget_id)`
