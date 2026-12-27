"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const sazumi = require("./support.js");

test("penyerang B: peniru lengkap tanpa browser, dibatasi kuota walau cookie dan header IP diganti", async function (sazumi_t) {
  const sazumi_guard = sazumi.sazumi_guard();
  const sazumi_handlers = sazumi.sazumi_kit.sazumi_create_handlers(sazumi_guard);
  const sazumi_server = await sazumi.sazumi_listen(function (sazumi_req, sazumi_res) {
    (sazumi_req.url === "/challenge" ? sazumi_handlers.sazumi_challenge : sazumi_handlers.sazumi_verify)(sazumi_req, sazumi_res);
  });
  const sazumi_call = async function (sazumi_path, sazumi_body, sazumi_i, sazumi_cookie) {
    const sazumi_fake = "9.9." + (sazumi_i >> 8) + "." + (sazumi_i & 255);
    const sazumi_headers = { "content-type": "application/json", origin: sazumi.sazumi_origin, "user-agent": sazumi.sazumi_agent, "accept-language": "id", "sec-fetch-site": "same-origin",
      "x-forwarded-for": sazumi_fake, "cf-connecting-ip": sazumi_fake, "x-real-ip": sazumi_fake, forwarded: "for=" + sazumi_fake };
    if (sazumi_cookie) sazumi_headers.cookie = sazumi_cookie;
    const sazumi_res = await fetch(sazumi_server.sazumi_raw + sazumi_path, { method: "POST", headers: sazumi_headers, body: JSON.stringify(sazumi_body) });
    return { sazumi_status: sazumi_res.status, sazumi_body: await sazumi_res.json(), sazumi_cookie: (sazumi_res.headers.get("set-cookie") || "").split(";")[0] };
  };
  let sazumi_tokens = 0;
  let sazumi_limited = 0;
  const sazumi_t0 = Date.now();
  sazumi_t.after(sazumi_server.sazumi_close);
  await Promise.all(Array.from({ length: 150 }, async function (sazumi_unused, sazumi_i) {
    const sazumi_opened = await sazumi_call("/challenge", { sazumi_sitekey: "site_a", sazumi_action: "login" }, sazumi_i);
    if (sazumi_opened.sazumi_status === 429) {
      sazumi_limited++;
      return;
    }
    const sazumi_reply = await sazumi_call("/verify", await sazumi.sazumi_answer(sazumi_opened.sazumi_body), sazumi_i, sazumi_opened.sazumi_cookie);
    if (sazumi_reply.sazumi_body.sazumi_success) sazumi_tokens++;
  }));
  sazumi_t.diagnostic("150 percobaan dari satu IP, cookie baru dan header IP palsu tiap kali: " + sazumi_tokens + " token, " + sazumi_limited + " ditolak kuota, " + (Date.now() - sazumi_t0) + " ms");
  sazumi_t.diagnostic("HASIL: peniru lengkap LOLOS sampai kuota IP habis");
  assert.ok(sazumi_tokens > 0 && sazumi_tokens <= 60);
  assert.equal(sazumi_limited, 90);
});
