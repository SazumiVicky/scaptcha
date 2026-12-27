"use strict";

const SAZUMI_USED = "used";

function sazumi_create_memory_store(sazumi_opts) {
  const sazumi_max = (sazumi_opts && sazumi_opts.sazumi_max_entries) || 50000;
  if (!Number.isSafeInteger(sazumi_max) || sazumi_max < 1) throw new Error("sazumi_max_entries_invalid");
  const sazumi_map = new Map();

  function sazumi_read(sazumi_key) {
    const sazumi_entry = sazumi_map.get(sazumi_key);
    if (!sazumi_entry) return null;
    if (sazumi_entry.sazumi_until > Date.now()) return sazumi_entry;
    sazumi_map.delete(sazumi_key);
    return null;
  }

  function sazumi_reserve(sazumi_count) {
    if (sazumi_map.size + sazumi_count <= sazumi_max) return;
    const sazumi_now = Date.now();
    sazumi_map.forEach(function (sazumi_entry, sazumi_key) {
      if (sazumi_entry.sazumi_until <= sazumi_now) sazumi_map.delete(sazumi_key);
    });
    if (sazumi_map.size + sazumi_count > sazumi_max) throw new Error("sazumi_memory_store_full");
  }

  function sazumi_increase(sazumi_key, sazumi_amount, sazumi_ttl_ms) {
    const sazumi_entry = sazumi_read(sazumi_key);
    if (sazumi_entry) {
      sazumi_entry.sazumi_value += sazumi_amount;
      return sazumi_entry.sazumi_value;
    }
    sazumi_reserve(1);
    sazumi_map.set(sazumi_key, { sazumi_value: sazumi_amount, sazumi_until: Date.now() + sazumi_ttl_ms });
    return sazumi_amount;
  }

  return {
    sazumi_kind: "memory",
    sazumi_set: async function (sazumi_key, sazumi_value, sazumi_ttl_ms) {
      if (!sazumi_read(sazumi_key)) sazumi_reserve(1);
      sazumi_map.set(sazumi_key, { sazumi_value: sazumi_value, sazumi_until: Date.now() + sazumi_ttl_ms });
    },
    sazumi_get: async function (sazumi_key) {
      const sazumi_entry = sazumi_read(sazumi_key);
      return sazumi_entry ? sazumi_entry.sazumi_value : null;
    },
    sazumi_take: async function (sazumi_key) {
      const sazumi_entry = sazumi_read(sazumi_key);
      if (!sazumi_entry) return { sazumi_status: "missing", sazumi_value: null };
      if (sazumi_entry.sazumi_value === SAZUMI_USED) return { sazumi_status: "used", sazumi_value: null };
      const sazumi_value = sazumi_entry.sazumi_value;
      sazumi_entry.sazumi_value = SAZUMI_USED;
      return { sazumi_status: "pending", sazumi_value: sazumi_value };
    },
    sazumi_add: async function (sazumi_key, sazumi_amount, sazumi_ttl_ms) {
      return sazumi_increase(sazumi_key, sazumi_amount, sazumi_ttl_ms);
    },
    sazumi_counts: async function (sazumi_keys) {
      return sazumi_keys.map(function (sazumi_key) {
        const sazumi_entry = sazumi_read(sazumi_key);
        return sazumi_entry ? sazumi_entry.sazumi_value : 0;
      });
    },
    sazumi_hit: async function (sazumi_rules) {
      let sazumi_retry_ms = 0;
      sazumi_rules.forEach(function (sazumi_rule) {
        const sazumi_entry = sazumi_read(sazumi_rule.sazumi_key);
        if (sazumi_entry && sazumi_entry.sazumi_value >= sazumi_rule.sazumi_limit) {
          sazumi_retry_ms = Math.max(sazumi_retry_ms, sazumi_entry.sazumi_until - Date.now(), 1);
        }
      });
      if (sazumi_retry_ms) return { sazumi_allowed: false, sazumi_retry_ms: sazumi_retry_ms };
      sazumi_reserve(sazumi_rules.length);
      sazumi_rules.forEach(function (sazumi_rule) {
        sazumi_increase(sazumi_rule.sazumi_key, 1, sazumi_rule.sazumi_window_ms);
      });
      return { sazumi_allowed: true, sazumi_retry_ms: 0 };
    },
    sazumi_size: function () { return sazumi_map.size; }
  };
}

const sazumi_lua = {
  sazumi_take: [
    "local v = redis.call('GET', KEYS[1])",
    "if not v then return {'missing', ''} end",
    "if v == 'used' then return {'used', ''} end",
    "local t = redis.call('PTTL', KEYS[1])",
    "redis.call('SET', KEYS[1], 'used', 'PX', math.max(t, 1))",
    "return {'pending', v}"
  ].join("\n"),
  sazumi_add: [
    "local v = redis.call('INCRBY', KEYS[1], ARGV[1])",
    "if redis.call('PTTL', KEYS[1]) < 0 then redis.call('PEXPIRE', KEYS[1], ARGV[2]) end",
    "return v"
  ].join("\n"),
  sazumi_hit: [
    "local retry = 0",
    "for i, k in ipairs(KEYS) do",
    "  if tonumber(redis.call('GET', k) or '0') >= tonumber(ARGV[i * 2 - 1]) then",
    "    retry = math.max(retry, redis.call('PTTL', k), 1)",
    "  end",
    "end",
    "if retry > 0 then return retry end",
    "for i, k in ipairs(KEYS) do",
    "  redis.call('INCR', k)",
    "  if redis.call('PTTL', k) < 0 then redis.call('PEXPIRE', k, ARGV[i * 2]) end",
    "end",
    "return 0"
  ].join("\n")
};

function sazumi_create_redis_store(sazumi_opts) {
  const sazumi_command = sazumi_opts && sazumi_opts.sazumi_command;
  if (typeof sazumi_command !== "function") throw new Error("sazumi_redis_command_required");
  const sazumi_prefix = sazumi_opts.sazumi_prefix || "{sazumi}:";

  function sazumi_eval(sazumi_name, sazumi_keys, sazumi_args) {
    return sazumi_command(["EVAL", sazumi_lua[sazumi_name], String(sazumi_keys.length)]
      .concat(sazumi_keys.map(function (sazumi_key) { return sazumi_prefix + sazumi_key; }), sazumi_args.map(String)));
  }

  return {
    sazumi_kind: "redis",
    sazumi_set: async function (sazumi_key, sazumi_value, sazumi_ttl_ms) {
      await sazumi_command(["SET", sazumi_prefix + sazumi_key, String(sazumi_value), "PX", String(Math.ceil(sazumi_ttl_ms))]);
    },
    sazumi_get: async function (sazumi_key) {
      const sazumi_value = await sazumi_command(["GET", sazumi_prefix + sazumi_key]);
      return sazumi_value === undefined ? null : sazumi_value;
    },
    sazumi_take: async function (sazumi_key) {
      const sazumi_out = await sazumi_eval("sazumi_take", [sazumi_key], []);
      return { sazumi_status: String(sazumi_out[0]), sazumi_value: String(sazumi_out[0]) === "pending" ? String(sazumi_out[1]) : null };
    },
    sazumi_add: async function (sazumi_key, sazumi_amount, sazumi_ttl_ms) {
      return Number(await sazumi_eval("sazumi_add", [sazumi_key], [sazumi_amount, Math.ceil(sazumi_ttl_ms)]));
    },
    sazumi_counts: async function (sazumi_keys) {
      const sazumi_out = await sazumi_command(["MGET"].concat(sazumi_keys.map(function (sazumi_key) { return sazumi_prefix + sazumi_key; })));
      return sazumi_out.map(function (sazumi_value) { return Number(sazumi_value) || 0; });
    },
    sazumi_hit: async function (sazumi_rules) {
      const sazumi_args = [];
      sazumi_rules.forEach(function (sazumi_rule) {
        sazumi_args.push(sazumi_rule.sazumi_limit, Math.ceil(sazumi_rule.sazumi_window_ms));
      });
      const sazumi_retry = Number(await sazumi_eval("sazumi_hit", sazumi_rules.map(function (sazumi_rule) { return sazumi_rule.sazumi_key; }), sazumi_args));
      if (!Number.isFinite(sazumi_retry)) throw new Error("sazumi_redis_reply_invalid");
      return { sazumi_allowed: sazumi_retry === 0, sazumi_retry_ms: sazumi_retry };
    }
  };
}

module.exports = {
  sazumi_create_memory_store: sazumi_create_memory_store,
  sazumi_create_redis_store: sazumi_create_redis_store
};
