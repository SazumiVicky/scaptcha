"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const sazumi = require("./support.js");

const sazumi_random = function (sazumi_max) { return Math.random() * sazumi_max; };

function sazumi_guess(sazumi_task) {
  if (sazumi_task.sazumi_kind === "layout") {
    return { sazumi_width: sazumi_task.sazumi_width, sazumi_items: Array.from({ length: sazumi_task.sazumi_total }, function () { return [sazumi_random(600), sazumi_random(60), sazumi_random(200)]; }) };
  }
  if (sazumi_task.sazumi_kind === "canvas") return { sazumi_pixels: sazumi_task.sazumi_points.map(function () { return [sazumi_random(255), sazumi_random(255), sazumi_random(255)]; }) };
  if (sazumi_task.sazumi_kind === "worker") return { sazumi_value: Math.floor(sazumi_random(4294967295)), sazumi_agent: sazumi.sazumi_agent };
  if (sazumi_task.sazumi_kind === "loop") return { sazumi_order: sazumi_task.sazumi_steps.map(function (sazumi_step, sazumi_i) { return sazumi_i; }), sazumi_waits: sazumi_task.sazumi_delays.map(function () { return sazumi_random(200); }) };
  const sazumi_three = function () { return [sazumi_random(400), sazumi_random(400), sazumi_random(400)]; };
  return { sazumi_dom: sazumi_three(), sazumi_canvas: sazumi_three(), sazumi_sans: [sazumi_random(100), sazumi_random(400)] };
}

test("penyerang A: PoW benar dengan hasil kosong, acak, atau dari tantangan lain selalu ditolak", async function (sazumi_t) {
  const sazumi_guard = sazumi.sazumi_guard({
    sazumi_limits: { create: { ip: 9999, session: 9999, global: 99999 }, verify: { ip: 9999, global: 99999 }, session: { ip: 9999 }, fail: { ip: 9999 }, block: { base_ms: 1, max_ms: 1 } }
  });
  const sazumi_kinds = {
    kosong: function () { return []; },
    null_semua: function (sazumi_now) { return sazumi_now.map(function () { return null; }); },
    objek_kosong: function (sazumi_now) { return sazumi_now.map(function () { return {}; }); },
    acak: function (sazumi_now) { return sazumi_now.map(sazumi_guess); },
    tantangan_lain: function (sazumi_now, sazumi_old) { return sazumi_old.map(sazumi.sazumi_emulate); },
    jenis_sama_tantangan_lain: function (sazumi_now) {
      const { sazumi_makers } = require("../server/tasks.js");
      return sazumi_now.map(function (sazumi_task) {
        const sazumi_copy = sazumi_makers[sazumi_task.sazumi_kind]();
        return sazumi.sazumi_emulate(sazumi_copy);
      });
    }
  };
  for (const sazumi_name of Object.keys(sazumi_kinds)) {
    let sazumi_passed = 0;
    const sazumi_total = 40;
    for (let sazumi_i = 0; sazumi_i < sazumi_total; sazumi_i++) {
      const sazumi_ip = "198.18." + Object.keys(sazumi_kinds).indexOf(sazumi_name) + "." + (sazumi_i + 1);
      const sazumi_old = await sazumi.sazumi_open(sazumi_guard, { sazumi_ip: sazumi_ip });
      const sazumi_opened = await sazumi.sazumi_open(sazumi_guard, { sazumi_ip: sazumi_ip });
      const sazumi_reply = await sazumi_guard.sazumi_verify_challenge(sazumi.sazumi_request({ sazumi_ip: sazumi_ip, sazumi_cookie: sazumi_opened.sazumi_cookie }), {
        sazumi_id: sazumi_opened.sazumi_challenge.sazumi_id,
        sazumi_counter: await sazumi.sazumi_solve_pow(sazumi_opened.sazumi_challenge),
        sazumi_results: sazumi_kinds[sazumi_name](sazumi_opened.sazumi_challenge.sazumi_tasks, sazumi_old.sazumi_challenge.sazumi_tasks)
      });
      assert.notEqual(sazumi_reply.sazumi_status, 429);
      if (sazumi_reply.sazumi_body.sazumi_success) sazumi_passed++;
    }
    sazumi_t.diagnostic(sazumi_name + ": " + sazumi_passed + "/" + sazumi_total + " lolos");
    assert.equal(sazumi_passed, 0, sazumi_name);
  }
});
