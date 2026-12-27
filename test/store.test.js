"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const sazumi_net = require("net");
const sazumi = require("./support.js");

function sazumi_connect(sazumi_url) {
  const sazumi_at = new URL(sazumi_url);
  const sazumi_socket = sazumi_net.connect(Number(sazumi_at.port || 6379), sazumi_at.hostname);
  const sazumi_queue = [];
  let sazumi_buffer = Buffer.alloc(0);
  const sazumi_parse = function (sazumi_from) {
    const sazumi_end = sazumi_buffer.indexOf("\r\n", sazumi_from);
    if (sazumi_end < 0) return null;
    const sazumi_line = sazumi_buffer.toString("utf8", sazumi_from + 1, sazumi_end);
    const sazumi_next = sazumi_end + 2;
    const sazumi_type = String.fromCharCode(sazumi_buffer[sazumi_from]);
    if (sazumi_type === "+") return [sazumi_line, sazumi_next];
    if (sazumi_type === ":") return [Number(sazumi_line), sazumi_next];
    if (sazumi_type === "-") return [new Error(sazumi_line), sazumi_next];
    const sazumi_count = Number(sazumi_line);
    if (sazumi_count < 0) return [null, sazumi_next];
    if (sazumi_type === "$") return sazumi_buffer.length < sazumi_next + sazumi_count + 2 ? null : [sazumi_buffer.toString("utf8", sazumi_next, sazumi_next + sazumi_count), sazumi_next + sazumi_count + 2];
    const sazumi_items = [];
    let sazumi_at_byte = sazumi_next;
    for (let sazumi_i = 0; sazumi_i < sazumi_count; sazumi_i++) {
      const sazumi_item = sazumi_parse(sazumi_at_byte);
      if (!sazumi_item) return null;
      sazumi_items.push(sazumi_item[0]);
      sazumi_at_byte = sazumi_item[1];
    }
    return [sazumi_items, sazumi_at_byte];
  };
  sazumi_socket.on("data", function (sazumi_chunk) {
    sazumi_buffer = Buffer.concat([sazumi_buffer, sazumi_chunk]);
    for (let sazumi_out = sazumi_parse(0); sazumi_buffer.length && sazumi_out; sazumi_out = sazumi_buffer.length ? sazumi_parse(0) : null) {
      sazumi_buffer = sazumi_buffer.subarray(sazumi_out[1]);
      const sazumi_job = sazumi_queue.shift();
      if (sazumi_out[0] instanceof Error) sazumi_job.sazumi_reject(sazumi_out[0]);
      else sazumi_job.sazumi_resolve(sazumi_out[0]);
    }
  });
  return {
    sazumi_command: function (sazumi_args) {
      return new Promise(function (sazumi_resolve, sazumi_reject) {
        sazumi_queue.push({ sazumi_resolve: sazumi_resolve, sazumi_reject: sazumi_reject });
        sazumi_socket.write("*" + sazumi_args.length + "\r\n" + sazumi_args.map(function (sazumi_arg) { return "$" + Buffer.byteLength(sazumi_arg) + "\r\n" + sazumi_arg + "\r\n"; }).join(""));
      });
    },
    sazumi_close: function () { sazumi_socket.destroy(); }
  };
}

async function sazumi_contract(sazumi_store) {
  const sazumi_key = "tes" + Math.random();
  assert.equal(await sazumi_store.sazumi_get(sazumi_key), null);
  assert.deepEqual(await sazumi_store.sazumi_take(sazumi_key), { sazumi_status: "missing", sazumi_value: null });
  await sazumi_store.sazumi_set(sazumi_key, "isi", 300);
  assert.equal(await sazumi_store.sazumi_get(sazumi_key), "isi");
  const sazumi_all = await Promise.all(Array.from({ length: 50 }, function () { return sazumi_store.sazumi_take(sazumi_key); }));
  assert.equal(sazumi_all.filter(function (sazumi_out) { return sazumi_out.sazumi_status === "pending" && sazumi_out.sazumi_value === "isi"; }).length, 1);
  assert.equal(sazumi_all.filter(function (sazumi_out) { return sazumi_out.sazumi_status === "used"; }).length, 49);
  await sazumi.sazumi_wait(350);
  assert.equal((await sazumi_store.sazumi_take(sazumi_key)).sazumi_status, "missing");
  assert.equal(await sazumi_store.sazumi_add(sazumi_key + "n", 2, 300), 2);
  assert.equal(await sazumi_store.sazumi_add(sazumi_key + "n", 1, 300), 3);
  assert.deepEqual(await sazumi_store.sazumi_counts([sazumi_key + "n", sazumi_key + "x"]), [3, 0]);
  const sazumi_rules = [{ sazumi_key: sazumi_key + "a", sazumi_limit: 5, sazumi_window_ms: 300 }, { sazumi_key: sazumi_key + "b", sazumi_limit: 100, sazumi_window_ms: 300 }];
  const sazumi_hits = await Promise.all(Array.from({ length: 20 }, function () { return sazumi_store.sazumi_hit(sazumi_rules); }));
  assert.equal(sazumi_hits.filter(function (sazumi_out) { return sazumi_out.sazumi_allowed; }).length, 5);
  assert.ok(sazumi_hits[19].sazumi_retry_ms > 0 && sazumi_hits[19].sazumi_retry_ms <= 300);
  assert.deepEqual(await sazumi_store.sazumi_counts([sazumi_key + "a", sazumi_key + "b"]), [5, 5]);
  await sazumi.sazumi_wait(350);
  assert.equal((await sazumi_store.sazumi_hit(sazumi_rules)).sazumi_allowed, true);
}

test("adapter memori: atomik, TTL, dan ukuran terbatas", async function () {
  await sazumi_contract(sazumi.sazumi_kit.sazumi_create_memory_store());
  const sazumi_small = sazumi.sazumi_kit.sazumi_create_memory_store({ sazumi_max_entries: 2 });
  await sazumi_small.sazumi_set("a", "1", 20);
  await sazumi_small.sazumi_set("b", "1", 5000);
  await assert.rejects(sazumi_small.sazumi_set("c", "1", 5000), /sazumi_memory_store_full/);
  await sazumi.sazumi_wait(30);
  await sazumi_small.sazumi_set("c", "1", 5000);
  assert.equal(sazumi_small.sazumi_size(), 2);
});

test("adapter Redis: atomik, TTL, dan alur penuh", { skip: process.env.SAZUMI_TEST_REDIS ? false : "SAZUMI_TEST_REDIS belum diisi" }, async function () {
  const sazumi_client = sazumi_connect(process.env.SAZUMI_TEST_REDIS);
  const sazumi_store = sazumi.sazumi_kit.sazumi_create_redis_store({ sazumi_command: sazumi_client.sazumi_command, sazumi_prefix: "{sazumi-tes-" + process.pid + "}:" });
  try {
    await sazumi_contract(sazumi_store);
    const sazumi_guard = sazumi.sazumi_guard({ sazumi_store: sazumi_store, sazumi_dev: false, sazumi_limits: { redeem: { session: 100 } } });
    const sazumi_done = await sazumi.sazumi_pass(sazumi_guard);
    const sazumi_all = await Promise.all(Array.from({ length: 50 }, function () { return sazumi.sazumi_redeem(sazumi_guard, sazumi_done.sazumi_token, sazumi_done.sazumi_who); }));
    assert.equal(sazumi_all.filter(function (sazumi_out) { return sazumi_out.sazumi_success; }).length, 1);
  } finally {
    sazumi_client.sazumi_close();
  }
});
