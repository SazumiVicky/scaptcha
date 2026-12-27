"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const sazumi_fs = require("fs");
const sazumi_path = require("path");
const sazumi = require("./support.js");

const sazumi_playwright = (function () {
  try {
    return require(process.env.SAZUMI_TEST_PLAYWRIGHT || "playwright-core");
  } catch (sazumi_err) {
    return null;
  }
})();

const sazumi_browsers = [
  { sazumi_name: "Chrome", sazumi_type: "chromium", sazumi_launch: { channel: "chrome", headless: false } },
  { sazumi_name: "Firefox", sazumi_type: "firefox", sazumi_launch: { executablePath: process.env.SAZUMI_TEST_FIREFOX || undefined } },
  { sazumi_name: "WebKit (mesin Safari)", sazumi_type: "webkit", sazumi_launch: { executablePath: process.env.SAZUMI_TEST_WEBKIT || undefined } }
];

const sazumi_page = [
  '<!doctype html><meta charset="utf-8"><body><div id="mount"></div>',
  '<script src="/client/captcha.js"></script><script>',
  "window.sazumi_done = new Promise(function (sazumi_resolve) {",
  '  window.sazumi_captcha.sazumi_render("#mount", {',
  '    sazumi_sitekey: "site_a", sazumi_action: "login", sazumi_mode: new URLSearchParams(location.search).get("mode") || "managed",',
  '    sazumi_challenge_url: "/challenge", sazumi_verify_url: "/verify",',
  "    sazumi_on_verify: function (sazumi_token, sazumi_meta) { sazumi_resolve({ sazumi_token: sazumi_token, sazumi_meta: sazumi_meta }); },",
  "    sazumi_on_error: function (sazumi_err) { sazumi_resolve({ sazumi_error: sazumi_err.sazumi_reason }); }",
  "  });",
  "});</script>"
].join("\n");

function sazumi_serve(sazumi_reasons) {
  const sazumi_guard = sazumi.sazumi_guard({
    sazumi_sites: { site_a: { sazumi_hostnames: ["localhost"], sazumi_actions: ["login"] } },
    sazumi_log: function (sazumi_event) { sazumi_reasons.push(sazumi_event.sazumi_event + ":" + sazumi_event.sazumi_reason); }
  });
  const sazumi_handlers = sazumi.sazumi_kit.sazumi_create_handlers(sazumi_guard);
  const sazumi_protect = sazumi.sazumi_kit.sazumi_middleware(sazumi_guard, { sazumi_sitekey: "site_a", sazumi_action: "login" });
  const sazumi_client = sazumi_fs.readFileSync(sazumi_path.join(__dirname, "../client/captcha.js"));
  return sazumi.sazumi_listen(function (sazumi_req, sazumi_res) {
    const sazumi_url = sazumi_req.url.split("?")[0];
    if (sazumi_url === "/challenge") return sazumi_handlers.sazumi_challenge(sazumi_req, sazumi_res);
    if (sazumi_url === "/verify") return sazumi_handlers.sazumi_verify(sazumi_req, sazumi_res);
    if (sazumi_url === "/client/captcha.js") return sazumi_res.setHeader("Content-Type", "text/javascript").end(sazumi_client);
    if (sazumi_url === "/protected") {
      const sazumi_parts = [];
      sazumi_req.on("data", function (sazumi_part) { sazumi_parts.push(sazumi_part); });
      sazumi_req.on("end", function () {
        sazumi_req.body = JSON.parse(Buffer.concat(sazumi_parts).toString());
        sazumi_protect(sazumi_req, sazumi_res, function () { sazumi_res.end("ok"); });
      });
      return undefined;
    }
    return sazumi_res.setHeader("Content-Type", "text/html").end(sazumi_page);
  });
}

sazumi_browsers.forEach(function (sazumi_browser) {
  ["managed", "invisible"].forEach(function (sazumi_mode) {
    test(sazumi_browser.sazumi_name + ": mode " + sazumi_mode + " lolos tanpa interaksi", { skip: sazumi_playwright ? false : "playwright-core tidak tersedia" }, async function (sazumi_t) {
      const sazumi_reasons = [];
      let sazumi_app = null;
      try {
        sazumi_app = await sazumi_playwright[sazumi_browser.sazumi_type].launch(sazumi_browser.sazumi_launch);
      } catch (sazumi_err) {
        sazumi_t.skip(sazumi_browser.sazumi_name + " tidak bisa dibuka: " + sazumi_err.message.split("\n")[0]);
        return;
      }
      const sazumi_server = await sazumi_serve(sazumi_reasons);
      try {
        const sazumi_tab = await sazumi_app.newPage();
        const sazumi_t0 = Date.now();
        await sazumi_tab.goto(sazumi_server.sazumi_url + "/?mode=" + sazumi_mode);
        const sazumi_out = await sazumi_tab.evaluate(function () { return window.sazumi_done; });
        const sazumi_ms = Date.now() - sazumi_t0;
        assert.match(sazumi_out.sazumi_token || "", /^szm2_/, JSON.stringify([sazumi_out, sazumi_reasons]));
        const sazumi_use = function (sazumi_token) {
          return fetch("/protected", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ "sazumi-captcha-response": sazumi_token }) }).then(function (sazumi_res) { return sazumi_res.status; });
        };
        assert.equal(await sazumi_tab.evaluate(sazumi_use, sazumi_out.sazumi_token), 200);
        assert.equal(await sazumi_tab.evaluate(sazumi_use, sazumi_out.sazumi_token), 403);
        sazumi_t.diagnostic(sazumi_app.version() + ": lolos " + sazumi_ms + " ms, PoW " + sazumi_out.sazumi_meta.sazumi_pow_bits + " bit " + sazumi_out.sazumi_meta.sazumi_pow_ms + " ms (" + sazumi_out.sazumi_meta.sazumi_thread + ")");
        sazumi_t.diagnostic("log server: " + (sazumi_reasons.join(" ") || "bersih"));
      } finally {
        await sazumi_app.close();
        await sazumi_server.sazumi_close();
      }
    });
  });
});
