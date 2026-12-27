"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const sazumi = require("./support.js");
const sazumi_network = require("../server/network.js");

const sazumi_open_limits = {
  create: { ip: 9999, session: 9999 }, verify: { ip: 9999, session: 9999 }, redeem: { ip: 9999, session: 9999 },
  fail: { ip: 9999, session: 9999 }, session: { ip: 9999 }, growth: { session_max: 9999 }, block: { base_ms: 1, max_ms: 1 }
};

test("alur jujur lolos dan token hanya berlaku sekali", async function () {
  const sazumi_guard = sazumi.sazumi_guard();
  const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
  assert.equal(sazumi_done.sazumi_reply.sazumi_status, 200);
  assert.match(sazumi_done.sazumi_token, /^szm2_[A-Za-z0-9_-]{43}$/);
  const sazumi_first = await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who);
  assert.deepEqual(sazumi_first, { sazumi_success: true, sazumi_sitekey: "site_a", sazumi_action: "login", sazumi_hostname: "app.example", sazumi_puzzle: false });
  assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who)).sazumi_success, false);
});

test("skor, status lolos, hostname, dan tingkat kesulitan karangan ditolak", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  for (const sazumi_field of [{ sazumi_trust: 100 }, { sazumi_success: true }, { sazumi_hostname: "app.example" }, { sazumi_pow_bits: 1 }, { sazumi_difficulty: 1 }, { sazumi_puzzle_x: 200 }]) {
    const sazumi_opened = await sazumi.sazumi_open(sazumi_guard);
    const sazumi_body = Object.assign(await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge), sazumi_field);
    const sazumi_reply = await sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request({ sazumi_cookie: sazumi_opened.sazumi_cookie }), sazumi_body);
    assert.deepEqual([sazumi_reply.sazumi_status, sazumi_reply.sazumi_body.sazumi_error], [400, "invalid_request"], JSON.stringify(sazumi_field));
  }
  for (const sazumi_field of [{ sazumi_hostname: "evil.example" }, { sazumi_pow_bits: 1 }, { sazumi_puzzle: "yes" }, { sazumi_sitekey: ["site_a"] }, { sazumi_sitekey: "__proto__" }, { sazumi_action: "admin" }]) {
    assert.equal((await sazumi.sazumi_open(sazumi_guard, null, sazumi_field)).sazumi_reply.sazumi_status, 400, JSON.stringify(sazumi_field));
  }
});

test("Origin di luar daftar izin, kosong, null, atau http di produksi ditolak", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  for (const sazumi_origin of ["https://evil.example", "https://app.example.evil.example", "null", null, "https://app.example/path", "app.example"]) {
    assert.equal((await sazumi.sazumi_open(sazumi_guard, { sazumi_headers: { origin: sazumi_origin } })).sazumi_reply.sazumi_status, 400, String(sazumi_origin));
  }
  const sazumi_store = Object.assign(sazumi.sazumi_kit.sazumi_create_memory_store(), { sazumi_kind: "test" });
  const sazumi_strict = sazumi.sazumi_guard({ sazumi_dev: false, sazumi_store: sazumi_store });
  assert.equal((await sazumi.sazumi_open(sazumi_strict, { sazumi_headers: { origin: "http://app.example" } })).sazumi_reply.sazumi_status, 400);
  const sazumi_cookie = (await sazumi.sazumi_open(sazumi_strict)).sazumi_reply.sazumi_cookie;
  assert.match(sazumi_cookie, /^__Host-sazumi_sid=[A-Za-z0-9_-]{43}; Path=\/; Max-Age=86400; HttpOnly; Secure; SameSite=Lax$/);
});

test("id berupa array, objek, atau berisi pemisah ditolak, begitu juga counter dan token", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  const sazumi_opened = await sazumi.sazumi_open(sazumi_guard);
  const sazumi_good = await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge);
  const sazumi_req = function () { return sazumi.sazumi_request({ sazumi_cookie: sazumi_opened.sazumi_cookie }); };
  for (const sazumi_id of [[sazumi_good.sazumi_id], { a: 1 }, sazumi_good.sazumi_id + "|", sazumi_good.sazumi_id.slice(0, 31) + "|", sazumi_good.sazumi_id + "\n", 7, null, "", sazumi_good.sazumi_id.toUpperCase() + "0"]) {
    assert.equal((await sazumi_guard.sazumi_verify_challenge(sazumi_req(), Object.assign({}, sazumi_good, { sazumi_id: sazumi_id }))).sazumi_status, 400, JSON.stringify(sazumi_id));
    await sazumi.sazumi_wait(5);
  }
  for (const sazumi_body of [null, undefined, [], "x", 5]) {
    assert.equal((await sazumi_guard.sazumi_verify_challenge(sazumi_req(), sazumi_body)).sazumi_status, 400);
    await sazumi.sazumi_wait(5);
  }
  for (const sazumi_counter of [NaN, Infinity, -1, 1.5, "1", [1], 4294967296, null]) {
    const sazumi_next = await sazumi.sazumi_open(sazumi_guard);
    const sazumi_reply = await sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request({ sazumi_cookie: sazumi_next.sazumi_cookie }),
      { sazumi_id: sazumi_next.sazumi_challenge.sazumi_id, sazumi_counter: sazumi_counter, sazumi_results: [] });
    assert.equal(sazumi_reply.sazumi_status, 400, String(sazumi_counter));
    await sazumi.sazumi_wait(5);
  }
  const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
  for (const sazumi_token of [[sazumi_done.sazumi_token], { sazumi_token: sazumi_done.sazumi_token }, sazumi_done.sazumi_token + "|", null, undefined, ""]) {
    assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_token, sazumi_done.sazumi_who)).sazumi_success, false);
  }
  assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who)).sazumi_success, true);
});

test("dari 50 penukaran token bersamaan tepat satu berhasil", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
  const sazumi_all = await Promise.all(Array.from({ length: 50 }, function () { return sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who); }));
  assert.equal(sazumi_all.filter(function (sazumi_out) { return sazumi_out.sazumi_success; }).length, 1);
});

test("dari 50 verifikasi satu tantangan bersamaan tepat satu berhasil", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  const sazumi_opened = await sazumi.sazumi_open(sazumi_guard);
  const sazumi_body = await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge);
  const sazumi_all = await Promise.all(Array.from({ length: 50 }, function () {
    return sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request({ sazumi_cookie: sazumi_opened.sazumi_cookie }), sazumi_body);
  }));
  assert.equal(sazumi_all.filter(function (sazumi_out) { return sazumi_out.sazumi_body.sazumi_success; }).length, 1);
});

test("verifikasi yang gagal juga menghabiskan tantangan", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  const sazumi_opened = await sazumi.sazumi_open(sazumi_guard);
  const sazumi_body = await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge);
  const sazumi_req = function () { return sazumi.sazumi_request({ sazumi_cookie: sazumi_opened.sazumi_cookie }); };
  assert.equal((await sazumi_guard.sazumi_verify_challenge(sazumi_req(), Object.assign({}, sazumi_body, { sazumi_results: [] }))).sazumi_body.sazumi_success, false);
  await sazumi.sazumi_wait(5);
  assert.equal((await sazumi_guard.sazumi_verify_challenge(sazumi_req(), sazumi_body)).sazumi_body.sazumi_success, false);
});

test("token v1, kedaluwarsa, atau dari sitekey, action, hostname, IP, dan sesi lain ditolak", async function () {
  const sazumi_reasons = [];
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits, sazumi_log: function (sazumi_event) { sazumi_reasons.push(sazumi_event.sazumi_reason); } });
  const sazumi_v1 = "szm_v1." + Buffer.from(JSON.stringify({ sazumi_trust: 100, sazumi_nonce: ["a"] })).toString("base64url") + ".0123456789abcdef0123456789abcdef";
  assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_v1, {})).sazumi_success, false);
  const sazumi_other = await sazumi.sazumi_open(sazumi_guard);
  const sazumi_cases = {
    sitekey: [{}, { sazumi_sitekey: "site_b" }],
    action: [{}, { sazumi_action: "signup" }],
    hostname: [{ sazumi_headers: { origin: "https://other.example" } }, {}],
    hostname_backend: [{ sazumi_headers: { origin: null } }, { sazumi_hostname: "other.example" }],
    hostname_missing: [{ sazumi_headers: { origin: null } }, {}],
    ip: [{ sazumi_ip: "203.0.113.11" }, {}],
    session: [{ sazumi_cookie: sazumi_other.sazumi_cookie }, {}],
    session_missing: [{ sazumi_cookie: null }, {}]
  };
  for (const sazumi_name of Object.keys(sazumi_cases)) {
    const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
    const sazumi_out = await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, Object.assign({}, sazumi_done.sazumi_who, sazumi_cases[sazumi_name][0]), sazumi_cases[sazumi_name][1]);
    assert.deepEqual(sazumi_out, { sazumi_success: false, sazumi_error: "rejected" }, sazumi_name);
    assert.equal(sazumi_reasons.at(-1), "token_" + sazumi_name.split("_")[0]);
  }
  const sazumi_short = sazumi.sazumi_guard({ sazumi_token_ttl_ms: 40 });
  const sazumi_done = await sazumi.sazumi_pass(sazumi_short);
  await sazumi.sazumi_wait(60);
  assert.equal((await sazumi.sazumi_redeem(sazumi_short, sazumi_done.sazumi_token, sazumi_done.sazumi_who)).sazumi_success, false);
});

test("tantangan kedaluwarsa atau dari IP dan sesi lain ditolak", async function () {
  const sazumi_short = sazumi.sazumi_guard({ sazumi_challenge_ttl_ms: 200 });
  assert.equal((await sazumi.sazumi_pass(sazumi_short)).sazumi_reply.sazumi_body.sazumi_success, false);
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  for (const sazumi_change of [{ sazumi_ip: "198.51.100.4" }, { sazumi_cookie: null }, { sazumi_headers: { origin: "https://other.example" } }]) {
    const sazumi_opened = await sazumi.sazumi_open(sazumi_guard);
    const sazumi_reply = await sazumi_guard.sazumi_verify_challenge(
      sazumi.sazumi_request(Object.assign({ sazumi_cookie: sazumi_opened.sazumi_cookie }, sazumi_change)), await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge));
    assert.equal(sazumi_reply.sazumi_body.sazumi_success, false, JSON.stringify(sazumi_change));
  }
});

test("header IP hanya dipercaya dari proxy tepercaya", function () {
  const sazumi_trusted = sazumi_network.sazumi_create_trust(["10.0.0.0/8", "2400:cb00::/32"]);
  const sazumi_read = function (sazumi_remote, sazumi_header, sazumi_value) {
    const sazumi_out = sazumi_network.sazumi_client_ip(sazumi_remote, { [sazumi_header]: sazumi_value }, sazumi_header, sazumi_trusted);
    return sazumi_out && sazumi_out.sazumi_ip;
  };
  assert.equal(sazumi_read("203.0.113.9", "x-forwarded-for", "1.1.1.1"), "203.0.113.9");
  assert.equal(sazumi_read("203.0.113.9", "cf-connecting-ip", "1.1.1.1"), "203.0.113.9");
  assert.equal(sazumi_read("10.1.1.1", "x-forwarded-for", "1.1.1.1, 198.51.100.7, 10.2.2.2"), "198.51.100.7");
  assert.equal(sazumi_read("::ffff:10.1.1.1", "cf-connecting-ip", "2001:DB8::1"), "2001:db8::1");
  assert.equal(sazumi_read("10.1.1.1", "cf-connecting-ip", "1.1.1.1, 2.2.2.2"), null);
  assert.equal(sazumi_read("10.1.1.1", "x-forwarded-for", "abc"), null);
  assert.equal(sazumi_network.sazumi_ip_group("2001:db8:1:2:3:4:5:6"), sazumi_network.sazumi_ip_group("2001:db8:1:2::9"));
  assert.notEqual(sazumi_network.sazumi_ip_group("2001:db8:1:2::9"), sazumi_network.sazumi_ip_group("2001:db8:1:3::9"));
  assert.equal(sazumi_network.sazumi_ip_group("::1"), "0:0:0:0::/64");
});

test("konfigurasi tidak aman membuat aplikasi gagal start", function () {
  const sazumi_cases = {
    sazumi_sites: undefined,
    sazumi_store: undefined,
    sazumi_dev: false,
    sazumi_challenge_ttl_ms: 120001,
    sazumi_token_ttl_ms: 0,
    sazumi_trusted_proxies: ["0.0.0.0/0"],
    sazumi_client_ip_header: "x-forwarded-for",
    sazumi_proxy_signals: function () {},
    sazumi_limits: { create: { ip: 0 } },
    sazumi_policy: {},
    sazumi_secret: "x",
    sazumi_store_timeout_ms: NaN
  };
  Object.keys(sazumi_cases).forEach(function (sazumi_key) {
    assert.throws(function () { sazumi.sazumi_guard({ [sazumi_key]: sazumi_cases[sazumi_key] }); }, /sazumi_/, sazumi_key);
  });
  assert.throws(function () { sazumi.sazumi_guard({ sazumi_sites: { a: { sazumi_hostnames: ["*"], sazumi_actions: ["x"] } } }); }, /sazumi_hostnames_invalid/);
  assert.throws(function () { sazumi.sazumi_kit.sazumi_middleware(sazumi.sazumi_guard(), { sazumi_sitekey: "site_a", sazumi_action: "typo" }); }, /sazumi_middleware_config_invalid/);
  const sazumi_env = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  assert.throws(function () { sazumi.sazumi_guard(); }, /sazumi_dev_in_production/);
  if (sazumi_env === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = sazumi_env;
});

test("penyimpanan mati atau macet membuat semua permintaan ditolak tanpa membocorkan alasan", async function () {
  for (const sazumi_broken of [async function () { throw new Error("redis://user:rahasia@host"); }, function () { return new Promise(function () {}); }]) {
    const sazumi_store = {};
    ["sazumi_set", "sazumi_get", "sazumi_take", "sazumi_add", "sazumi_counts", "sazumi_hit"].forEach(function (sazumi_name) { sazumi_store[sazumi_name] = sazumi_broken; });
    const sazumi_guard = sazumi.sazumi_guard({ sazumi_store: sazumi_store, sazumi_store_timeout_ms: 30 });
    const sazumi_down = { sazumi_success: false, sazumi_error: "unavailable" };
    assert.deepEqual((await sazumi.sazumi_open(sazumi_guard)).sazumi_challenge, sazumi_down);
    assert.deepEqual((await sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request(), {})).sazumi_body, sazumi_down);
    assert.deepEqual(await sazumi.sazumi_redeem(sazumi_guard, "szm2_" + "a".repeat(43), {}), sazumi_down);
  }
  const sazumi_full = sazumi.sazumi_guard({ sazumi_store: sazumi.sazumi_kit.sazumi_create_memory_store({ sazumi_max_entries: 3 }) });
  assert.equal((await sazumi.sazumi_open(sazumi_full)).sazumi_reply.sazumi_status, 503);
});

test("log server tidak memuat token", async function () {
  const sazumi_lines = [];
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_log: function (sazumi_event) { sazumi_lines.push(JSON.stringify(sazumi_event)); } });
  const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
  await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who, { sazumi_action: "signup" });
  assert.ok(sazumi_lines.some(function (sazumi_line) { return sazumi_line.includes("token_action"); }));
  assert.ok(!sazumi_lines.join().includes(sazumi_done.sazumi_token) && !sazumi_lines.join().includes("203.0.113.10"));
});

test("satu sinyal aneh meminta tantangan lebih berat, lalu tetap bisa lolos", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  let sazumi_who = {};
  let sazumi_step = null;
  for (let sazumi_try = 0; sazumi_try < 30; sazumi_try++) {
    const sazumi_opened = await sazumi.sazumi_open(sazumi_guard, sazumi_who);
    sazumi_who = { sazumi_cookie: sazumi_opened.sazumi_cookie };
    const sazumi_body = await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge);
    const sazumi_at = sazumi_opened.sazumi_challenge.sazumi_tasks.findIndex(function (sazumi_task) { return sazumi_task.sazumi_kind === "layout"; });
    if (sazumi_at < 0) continue;
    sazumi_body.sazumi_results[sazumi_at] = null;
    const sazumi_reply = await sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request(sazumi_who), sazumi_body);
    if (!sazumi_step) {
      assert.equal(sazumi_reply.sazumi_body.sazumi_retry, true);
      sazumi_step = sazumi_opened.sazumi_challenge.sazumi_pow_bits;
      continue;
    }
    assert.ok(sazumi_opened.sazumi_challenge.sazumi_pow_bits > sazumi_step);
    assert.equal(sazumi_reply.sazumi_body.sazumi_success, true);
    return;
  }
  assert.fail("tugas layout tidak pernah terpilih");
});

test("risiko tinggi memberi jeda yang makin lama", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: { block: { base_ms: 60, max_ms: 1000 } } });
  const sazumi_waits = [];
  let sazumi_who = {};
  for (let sazumi_try = 0; sazumi_try < 3; sazumi_try++) {
    const sazumi_opened = await sazumi.sazumi_open(sazumi_guard, sazumi_who);
    sazumi_who = { sazumi_cookie: sazumi_opened.sazumi_cookie };
    await sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request(sazumi_who), { sazumi_id: sazumi_opened.sazumi_challenge.sazumi_id });
    const sazumi_blocked = await sazumi.sazumi_open(sazumi_guard, sazumi_who);
    assert.equal(sazumi_blocked.sazumi_reply.sazumi_status, 429);
    sazumi_waits.push(sazumi_blocked.sazumi_challenge.sazumi_retry_after_ms);
    await sazumi.sazumi_wait(sazumi_waits[sazumi_try] + 5);
  }
  assert.ok(sazumi_waits[0] < sazumi_waits[1] && sazumi_waits[1] < sazumi_waits[2], sazumi_waits.join());
});

test("sinyal proxy hanya dibaca dari proxy tepercaya", async function () {
  let sazumi_calls = 0;
  const sazumi_guard = sazumi.sazumi_guard({
    sazumi_trusted_proxies: ["10.0.0.0/8"],
    sazumi_client_ip_header: "cf-connecting-ip",
    sazumi_proxy_signals: function (sazumi_headers) {
      sazumi_calls++;
      return { sazumi_bot_score: Number(sazumi_headers["x-bot"] || 0), sazumi_tls: sazumi_headers["x-ja4"] };
    }
  });
  await sazumi.sazumi_open(sazumi_guard, { sazumi_headers: { "x-bot": "1" } });
  assert.equal(sazumi_calls, 0);
  const sazumi_opened = await sazumi.sazumi_open(sazumi_guard, { sazumi_ip: "10.0.0.1", sazumi_headers: { "x-bot": "1", "cf-connecting-ip": "198.51.100.1" } });
  assert.equal(sazumi_calls, 1);
  assert.equal(sazumi_opened.sazumi_challenge.sazumi_pow_bits, 18);
});

test("sesi baru berkuota kecil dan naik setelah penukaran berhasil", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: { create: { session: 3 } } });
  const sazumi_count = async function (sazumi_who) {
    let sazumi_total = 0;
    while (sazumi_total < 50 && (await sazumi.sazumi_open(sazumi_guard, sazumi_who)).sazumi_reply.sazumi_status === 200) sazumi_total++;
    return sazumi_total;
  };
  const sazumi_fresh = await sazumi.sazumi_open(sazumi_guard);
  assert.equal(1 + await sazumi_count({ sazumi_cookie: sazumi_fresh.sazumi_cookie }), 3);
  const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
  assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who)).sazumi_success, true);
  assert.equal(1 + await sazumi_count(sazumi_done.sazumi_who), 5);
});

test("puzzle: posisi benar lolos, posisi salah ditolak dan menghabiskan tantangan", async function () {
  const sazumi_guard = sazumi.sazumi_guard({ sazumi_limits: sazumi_open_limits });
  const sazumi_done = await sazumi.sazumi_pass(sazumi_guard, {}, { sazumi_puzzle: true });
  assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who, { sazumi_require_puzzle: true })).sazumi_puzzle, true);
  const sazumi_plain = await sazumi.sazumi_pass(sazumi_guard);
  assert.equal((await sazumi.sazumi_redeem(sazumi_guard, sazumi_plain.sazumi_token, sazumi_plain.sazumi_who, { sazumi_require_puzzle: true })).sazumi_success, false);

  const sazumi_opened = await sazumi.sazumi_open(sazumi_guard, {}, { sazumi_puzzle: true });
  const sazumi_spot = sazumi_opened.sazumi_challenge.sazumi_puzzle;
  assert.ok(sazumi_spot.x >= 150 && sazumi_spot.x <= 280 && sazumi_spot.y >= 60 && sazumi_spot.y <= 100 && [0, 1, 2].includes(sazumi_spot.palette));
  const sazumi_body = await sazumi.sazumi_answer(sazumi_opened.sazumi_challenge);
  const sazumi_req = function () { return sazumi.sazumi_request({ sazumi_cookie: sazumi_opened.sazumi_cookie }); };
  const sazumi_wrong = await sazumi_guard.sazumi_verify_challenge(sazumi_req(), Object.assign({}, sazumi_body, { sazumi_puzzle_x: sazumi_spot.x + 5.7 }));
  assert.equal(sazumi_wrong.sazumi_body.sazumi_error, "puzzle_mismatch");
  assert.equal((await sazumi_guard.sazumi_verify_challenge(sazumi_req(), sazumi_body)).sazumi_body.sazumi_success, false);
});
