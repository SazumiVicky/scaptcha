"use strict";

const sazumi_http = require("http");
const sazumi_crypto = require("crypto");
const sazumi_kit = require("../server/server.js");
const sazumi_tasks = require("../server/tasks.js");

const sazumi_origin = "https://app.example";
const sazumi_agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

function sazumi_config(sazumi_extra) {
  return Object.assign({
    sazumi_sites: {
      site_a: { sazumi_hostnames: ["app.example", "other.example"], sazumi_actions: ["login", "signup"] },
      site_b: { sazumi_hostnames: ["app.example"], sazumi_actions: ["login"] }
    },
    sazumi_store: sazumi_kit.sazumi_create_memory_store(),
    sazumi_dev: true,
    sazumi_log: function () {}
  }, sazumi_extra || {});
}

function sazumi_guard(sazumi_extra) {
  return sazumi_kit.sazumi_create_guard(sazumi_config(sazumi_extra));
}

function sazumi_request(sazumi_opts) {
  const sazumi_o = sazumi_opts || {};
  const sazumi_headers = {
    "origin": sazumi_origin,
    "user-agent": sazumi_agent,
    "accept-language": "id",
    "sec-fetch-site": "same-origin"
  };
  if (sazumi_o.sazumi_cookie) sazumi_headers.cookie = sazumi_o.sazumi_cookie;
  Object.assign(sazumi_headers, sazumi_o.sazumi_headers || {});
  Object.keys(sazumi_headers).forEach(function (sazumi_key) { if (sazumi_headers[sazumi_key] === null) delete sazumi_headers[sazumi_key]; });
  return { headers: sazumi_headers, socket: { remoteAddress: sazumi_o.sazumi_ip || "203.0.113.10" } };
}

async function sazumi_solve_pow(sazumi_challenge) {
  for (let sazumi_n = 0; ; sazumi_n++) {
    if (sazumi_n % 4096 === 4095) await new Promise(setImmediate);
    const sazumi_hash = sazumi_crypto.hash("sha256", "szm2:" + sazumi_challenge.sazumi_id + ":" + sazumi_n, "buffer");
    if (Math.clz32(sazumi_hash.readUInt32BE(0)) >= sazumi_challenge.sazumi_pow_bits) return sazumi_n;
  }
}

function sazumi_emulate(sazumi_task) {
  if (sazumi_task.sazumi_kind === "layout") return { sazumi_width: sazumi_task.sazumi_width, sazumi_items: sazumi_tasks.sazumi_solve_layout(sazumi_task) };
  if (sazumi_task.sazumi_kind === "canvas") return { sazumi_pixels: sazumi_tasks.sazumi_solve_canvas(sazumi_task) };
  if (sazumi_task.sazumi_kind === "worker") return { sazumi_value: sazumi_tasks.sazumi_solve_worker(sazumi_task), sazumi_agent: sazumi_agent };
  if (sazumi_task.sazumi_kind === "loop") {
    return { sazumi_order: sazumi_tasks.sazumi_solve_loop(sazumi_task), sazumi_waits: sazumi_task.sazumi_delays.map(function (sazumi_ms) { return sazumi_ms + 1; }) };
  }
  const sazumi_widths = sazumi_task.sazumi_mono.map(function (sazumi_line) { return sazumi_line.sazumi_text.length * sazumi_line.sazumi_size * 0.6; });
  return { sazumi_dom: sazumi_widths, sazumi_canvas: sazumi_widths, sazumi_sans: [sazumi_task.sazumi_sans.sazumi_size * 2.5, sazumi_task.sazumi_sans.sazumi_size * 8] };
}

function sazumi_wait(sazumi_ms) {
  return new Promise(function (sazumi_resolve) { setTimeout(sazumi_resolve, sazumi_ms); });
}

async function sazumi_open(sazumi_target, sazumi_opts, sazumi_body) {
  const sazumi_reply = await sazumi_target.sazumi_create_challenge(sazumi_request(sazumi_opts), Object.assign({ sazumi_sitekey: "site_a", sazumi_action: "login" }, sazumi_body || {}));
  return {
    sazumi_reply: sazumi_reply,
    sazumi_challenge: sazumi_reply.sazumi_body,
    sazumi_cookie: sazumi_reply.sazumi_cookie ? sazumi_reply.sazumi_cookie.split(";")[0] : (sazumi_opts || {}).sazumi_cookie
  };
}

async function sazumi_answer(sazumi_challenge) {
  const sazumi_body = {
    sazumi_id: sazumi_challenge.sazumi_id,
    sazumi_counter: await sazumi_solve_pow(sazumi_challenge),
    sazumi_results: sazumi_challenge.sazumi_tasks.map(sazumi_emulate)
  };
  if (sazumi_challenge.sazumi_puzzle) sazumi_body.sazumi_puzzle_x = sazumi_challenge.sazumi_puzzle.x;
  await sazumi_wait(260);
  return sazumi_body;
}

async function sazumi_pass(sazumi_target, sazumi_opts, sazumi_body) {
  const sazumi_opened = await sazumi_open(sazumi_target, sazumi_opts, sazumi_body);
  const sazumi_who = Object.assign({}, sazumi_opts, { sazumi_cookie: sazumi_opened.sazumi_cookie });
  const sazumi_reply = await sazumi_target.sazumi_verify_challenge(sazumi_request(sazumi_who), await sazumi_answer(sazumi_opened.sazumi_challenge));
  return { sazumi_who: sazumi_who, sazumi_reply: sazumi_reply, sazumi_token: sazumi_reply.sazumi_body.sazumi_token };
}

function sazumi_redeem(sazumi_target, sazumi_token, sazumi_who, sazumi_extra) {
  return sazumi_target.sazumi_redeem_token(sazumi_token, Object.assign({
    sazumi_request: sazumi_request(sazumi_who),
    sazumi_sitekey: "site_a",
    sazumi_action: "login"
  }, sazumi_extra || {}));
}

function sazumi_listen(sazumi_handler) {
  return new Promise(function (sazumi_resolve) {
    const sazumi_server = sazumi_http.createServer({ keepAliveTimeout: 60000 }, sazumi_handler);
    sazumi_server.listen(0, "127.0.0.1", function () {
      sazumi_resolve({
        sazumi_url: "http://localhost:" + sazumi_server.address().port,
        sazumi_raw: "http://127.0.0.1:" + sazumi_server.address().port,
        sazumi_close: function () {
          sazumi_server.closeAllConnections();
          return new Promise(function (sazumi_done) { sazumi_server.close(sazumi_done); });
        }
      });
    });
  });
}

module.exports = {
  sazumi_kit, sazumi_origin, sazumi_agent, sazumi_config, sazumi_guard, sazumi_request, sazumi_solve_pow, sazumi_emulate,
  sazumi_open, sazumi_answer, sazumi_pass, sazumi_redeem, sazumi_listen, sazumi_wait
};
