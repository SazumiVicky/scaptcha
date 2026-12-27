"use strict";

const sazumi_crypto = require("crypto");
const sazumi_network = require("./network.js");
const sazumi_tasks = require("./tasks.js");
const sazumi_store_kit = require("./store.js");
const sazumi_policy_kit = require("./policy.js");
const sazumi_http = require("./http.js");

const sazumi_scopes = ["ip", "session", "site", "action", "global"];
const sazumi_max_ttl_ms = 120000;
const sazumi_session_ttl_ms = 86400000;
const sazumi_strike_ttl_ms = 3600000;
const sazumi_puzzle_tolerance = 5.6;

const sazumi_default_limits = {
  create: { window_ms: 60000, ip: 60, session: 8, site: 3000, action: 1500, global: 6000 },
  verify: { window_ms: 60000, ip: 60, session: 8, site: 3000, action: 1500, global: 6000 },
  redeem: { window_ms: 60000, ip: 120, session: 30, site: 3000, action: 1500, global: 6000 },
  issue: { window_ms: 3600000, ip: 300, session: 60, site: 60000, action: 30000, global: 120000 },
  fail: { window_ms: 600000, ip: 40, session: 12, site: 20000, action: 10000, global: 40000 },
  session: { window_ms: 600000, ip: 60, global: 20000 },
  growth: { per_success: 2, session_max: 30 },
  block: { base_ms: 5000, max_ms: 900000, ip_after: 5 }
};

const sazumi_config_keys = [
  "sazumi_sites", "sazumi_store", "sazumi_policy", "sazumi_limits", "sazumi_trusted_proxies", "sazumi_client_ip_header",
  "sazumi_proxy_signals", "sazumi_cross_site", "sazumi_challenge_ttl_ms", "sazumi_token_ttl_ms", "sazumi_store_timeout_ms",
  "sazumi_log", "sazumi_dev"
];

function sazumi_fail(sazumi_status, sazumi_error, sazumi_reason, sazumi_extra) {
  return Object.assign(new Error(sazumi_reason), {
    sazumi_reply: { sazumi_status: sazumi_status, sazumi_body: Object.assign({ sazumi_success: false, sazumi_error: sazumi_error }, sazumi_extra || {}) }
  });
}

function sazumi_digest(sazumi_parts) {
  return sazumi_crypto.createHash("sha256").update(JSON.stringify(sazumi_parts), "utf8").digest("base64url");
}

function sazumi_random(sazumi_bytes, sazumi_encoding) {
  return sazumi_crypto.randomBytes(sazumi_bytes).toString(sazumi_encoding);
}

function sazumi_pow_valid(sazumi_id, sazumi_counter, sazumi_bits) {
  const sazumi_hash = sazumi_crypto.createHash("sha256").update("szm2:" + sazumi_id + ":" + sazumi_counter, "utf8").digest();
  return Math.clz32(sazumi_hash.readUInt32BE(0)) >= sazumi_bits;
}

function sazumi_ttl(sazumi_value, sazumi_name) {
  const sazumi_out = sazumi_value === undefined ? sazumi_max_ttl_ms : sazumi_value;
  if (!Number.isSafeInteger(sazumi_out) || sazumi_out < 1 || sazumi_out > sazumi_max_ttl_ms) throw new Error(sazumi_name + "_invalid");
  return sazumi_out;
}

function sazumi_read_sites(sazumi_sites) {
  const sazumi_out = new Map();
  const sazumi_entries = sazumi_sites && typeof sazumi_sites === "object" ? Object.entries(sazumi_sites) : [];
  if (!sazumi_entries.length) throw new Error("sazumi_sites_required");
  sazumi_entries.forEach(function (sazumi_entry) {
    const sazumi_site = sazumi_entry[1];
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(sazumi_entry[0]) || !sazumi_tasks.sazumi_has_keys(sazumi_site, ["sazumi_hostnames", "sazumi_actions"])) throw new Error("sazumi_site_invalid");
    const sazumi_hosts = sazumi_site.sazumi_hostnames;
    const sazumi_actions = sazumi_site.sazumi_actions;
    if (!Array.isArray(sazumi_hosts) || !sazumi_hosts.length || !sazumi_hosts.every(function (sazumi_host) {
      return typeof sazumi_host === "string" && /^[a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?$/.test(sazumi_host);
    })) throw new Error("sazumi_hostnames_invalid");
    if (!Array.isArray(sazumi_actions) || !sazumi_actions.length || !sazumi_actions.every(function (sazumi_action) {
      return typeof sazumi_action === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(sazumi_action);
    })) throw new Error("sazumi_actions_invalid");
    sazumi_out.set(sazumi_entry[0], { sazumi_hostnames: new Set(sazumi_hosts), sazumi_actions: new Set(sazumi_actions) });
  });
  return sazumi_out;
}

function sazumi_read_limits(sazumi_overrides) {
  const sazumi_out = {};
  Object.keys(sazumi_overrides || {}).forEach(function (sazumi_kind) {
    if (!Object.hasOwn(sazumi_default_limits, sazumi_kind)) throw new Error("sazumi_limit_unknown_" + sazumi_kind);
  });
  Object.keys(sazumi_default_limits).forEach(function (sazumi_kind) {
    sazumi_out[sazumi_kind] = Object.assign({}, sazumi_default_limits[sazumi_kind], (sazumi_overrides || {})[sazumi_kind]);
    Object.keys(sazumi_out[sazumi_kind]).forEach(function (sazumi_name) {
      const sazumi_value = sazumi_out[sazumi_kind][sazumi_name];
      if (!Object.hasOwn(sazumi_default_limits[sazumi_kind], sazumi_name) || !Number.isSafeInteger(sazumi_value) || sazumi_value < 1) {
        throw new Error("sazumi_limit_invalid_" + sazumi_kind + "_" + sazumi_name);
      }
    });
  });
  return sazumi_out;
}

function sazumi_create_guard(sazumi_config) {
  const sazumi_cfg = sazumi_config || {};
  Object.keys(sazumi_cfg).forEach(function (sazumi_key) {
    if (!sazumi_config_keys.includes(sazumi_key)) throw new Error("sazumi_config_unknown_" + sazumi_key);
  });
  const sazumi_dev = sazumi_cfg.sazumi_dev === true;
  const sazumi_store = sazumi_cfg.sazumi_store;
  const sazumi_sites = sazumi_read_sites(sazumi_cfg.sazumi_sites);
  const sazumi_limits = sazumi_read_limits(sazumi_cfg.sazumi_limits);
  const sazumi_policy = sazumi_cfg.sazumi_policy || sazumi_policy_kit.sazumi_create_policy();
  const sazumi_challenge_ttl = sazumi_ttl(sazumi_cfg.sazumi_challenge_ttl_ms, "sazumi_challenge_ttl_ms");
  const sazumi_token_ttl = sazumi_ttl(sazumi_cfg.sazumi_token_ttl_ms, "sazumi_token_ttl_ms");
  const sazumi_timeout_ms = sazumi_cfg.sazumi_store_timeout_ms === undefined ? 2000 : sazumi_cfg.sazumi_store_timeout_ms;
  const sazumi_proxies = sazumi_cfg.sazumi_trusted_proxies || [];
  const sazumi_ip_header = sazumi_cfg.sazumi_client_ip_header || null;
  const sazumi_log = sazumi_cfg.sazumi_log || function (sazumi_event) { console.warn(JSON.stringify(sazumi_event)); };

  if (sazumi_dev && process.env.NODE_ENV === "production") throw new Error("sazumi_dev_in_production");
  if (!sazumi_store || !["sazumi_set", "sazumi_get", "sazumi_take", "sazumi_add", "sazumi_counts", "sazumi_hit"].every(function (sazumi_name) {
    return typeof sazumi_store[sazumi_name] === "function";
  })) throw new Error("sazumi_store_required");
  if (sazumi_store.sazumi_kind === "memory" && !sazumi_dev) throw new Error("sazumi_memory_store_needs_sazumi_dev");
  if (typeof sazumi_policy.sazumi_decide !== "function" || typeof sazumi_policy.sazumi_difficulty !== "function") throw new Error("sazumi_policy_invalid");
  if (!Array.isArray(sazumi_proxies)) throw new Error("sazumi_trusted_proxies_invalid");
  if (sazumi_ip_header && !["cf-connecting-ip", "x-forwarded-for"].includes(sazumi_ip_header)) throw new Error("sazumi_client_ip_header_invalid");
  if ((sazumi_ip_header || sazumi_cfg.sazumi_proxy_signals) && !sazumi_proxies.length) throw new Error("sazumi_trusted_proxies_required");
  if (sazumi_cfg.sazumi_proxy_signals && typeof sazumi_cfg.sazumi_proxy_signals !== "function") throw new Error("sazumi_proxy_signals_invalid");
  if (!Number.isSafeInteger(sazumi_timeout_ms) || sazumi_timeout_ms < 1) throw new Error("sazumi_store_timeout_ms_invalid");
  if (typeof sazumi_log !== "function") throw new Error("sazumi_log_invalid");

  const sazumi_is_trusted = sazumi_network.sazumi_create_trust(sazumi_proxies);
  const sazumi_cookie_name = sazumi_dev ? "sazumi_sid" : "__Host-sazumi_sid";

  function sazumi_db(sazumi_method, sazumi_a, sazumi_b, sazumi_c) {
    let sazumi_timer = null;
    return Promise.race([
      Promise.resolve(sazumi_store[sazumi_method](sazumi_a, sazumi_b, sazumi_c)),
      new Promise(function (sazumi_resolve, sazumi_reject) {
        sazumi_timer = setTimeout(function () { sazumi_reject(new Error("sazumi_store_timeout")); }, sazumi_timeout_ms);
      })
    ]).finally(function () { clearTimeout(sazumi_timer); });
  }

  function sazumi_note(sazumi_event, sazumi_reason, sazumi_ctx) {
    try {
      sazumi_log({
        sazumi_event: sazumi_event,
        sazumi_reason: sazumi_reason,
        sazumi_client: sazumi_ctx ? sazumi_digest(["log", sazumi_ctx.sazumi_group]).slice(0, 12) : null
      });
    } catch (sazumi_err) {}
  }

  function sazumi_read_cookie(sazumi_header) {
    if (typeof sazumi_header !== "string" || sazumi_header.length > 16384) return null;
    const sazumi_found = sazumi_header.split(";").map(function (sazumi_part) { return sazumi_part.trim(); }).filter(function (sazumi_part) {
      return sazumi_part.startsWith(sazumi_cookie_name + "=");
    });
    const sazumi_value = sazumi_found.length === 1 ? sazumi_found[0].slice(sazumi_cookie_name.length + 1) : "";
    return /^[A-Za-z0-9_-]{43}$/.test(sazumi_value) ? sazumi_digest(["session", sazumi_value]) : null;
  }

  function sazumi_read_origin(sazumi_origin) {
    if (typeof sazumi_origin !== "string" || sazumi_origin.length > 512) return null;
    try {
      const sazumi_url = new URL(sazumi_origin);
      if (sazumi_url.origin !== sazumi_origin) return null;
      return sazumi_url.protocol === "https:" || (sazumi_dev && sazumi_url.protocol === "http:") ? sazumi_url.hostname : null;
    } catch (sazumi_err) {
      return null;
    }
  }

  function sazumi_read_proxy(sazumi_headers) {
    const sazumi_out = sazumi_cfg.sazumi_proxy_signals(sazumi_headers) || {};
    const sazumi_score = sazumi_out.sazumi_bot_score === undefined ? 0 : sazumi_out.sazumi_bot_score;
    if (!sazumi_tasks.sazumi_is_number(sazumi_score, 0, 1)) throw new Error("sazumi_proxy_signal_invalid");
    return { sazumi_bot_score: sazumi_score, sazumi_tls: typeof sazumi_out.sazumi_tls === "string" ? sazumi_digest(["tls", sazumi_out.sazumi_tls]) : null };
  }

  function sazumi_context(sazumi_request) {
    const sazumi_headers = (sazumi_request && sazumi_request.headers) || {};
    const sazumi_socket = (sazumi_request && sazumi_request.socket) || {};
    const sazumi_client = sazumi_network.sazumi_client_ip(sazumi_socket.remoteAddress, sazumi_headers, sazumi_ip_header, sazumi_is_trusted);
    if (!sazumi_client) throw sazumi_fail(400, "invalid_request", "client_ip_invalid");
    const sazumi_agent = typeof sazumi_headers["user-agent"] === "string" ? sazumi_headers["user-agent"].slice(0, 512) : "";
    const sazumi_version = sazumi_agent.match(/(?:Chrome|Firefox)\/(\d+)/);
    const sazumi_proxy = sazumi_client.sazumi_trusted && sazumi_cfg.sazumi_proxy_signals
      ? sazumi_read_proxy(sazumi_headers)
      : { sazumi_bot_score: 0, sazumi_tls: null };
    return {
      sazumi_group: sazumi_network.sazumi_ip_group(sazumi_client.sazumi_ip),
      sazumi_session: sazumi_read_cookie(sazumi_headers.cookie),
      sazumi_has_origin: sazumi_headers.origin !== undefined,
      sazumi_hostname: sazumi_read_origin(sazumi_headers.origin),
      sazumi_agent: sazumi_agent,
      sazumi_header_print: sazumi_digest(["headers", sazumi_agent, String(sazumi_headers["accept-language"] || "")]),
      sazumi_tool_agent: !sazumi_agent || /curl|wget|python|httpie|go-http|axios|okhttp|scrapy|\bnode\b|undici|headless/i.test(sazumi_agent),
      sazumi_no_fetch_metadata: Boolean(sazumi_version && Number(sazumi_version[1]) >= 90 && !sazumi_headers["sec-fetch-site"]),
      sazumi_bot_score: sazumi_proxy.sazumi_bot_score,
      sazumi_tls: sazumi_proxy.sazumi_tls
    };
  }

  function sazumi_scope_values(sazumi_ctx, sazumi_target) {
    const sazumi_target_known = Boolean(sazumi_target);
    return {
      ip: sazumi_ctx.sazumi_group,
      session: sazumi_ctx.sazumi_session,
      site: sazumi_target_known ? sazumi_target.sazumi_sitekey : null,
      action: sazumi_target_known ? [sazumi_target.sazumi_sitekey, sazumi_target.sazumi_action] : null,
      global: "all"
    };
  }

  function sazumi_quota_key(sazumi_kind, sazumi_scope, sazumi_value) {
    return "q:" + sazumi_digest([sazumi_kind, sazumi_scope, sazumi_value]);
  }

  function sazumi_quota_rules(sazumi_kind, sazumi_values, sazumi_limit_overrides) {
    const sazumi_limit = Object.assign({}, sazumi_limits[sazumi_kind], sazumi_limit_overrides || {});
    return sazumi_scopes.filter(function (sazumi_scope) {
      return sazumi_values[sazumi_scope] && sazumi_limit[sazumi_scope];
    }).map(function (sazumi_scope) {
      return {
        sazumi_key: sazumi_quota_key(sazumi_kind, sazumi_scope, sazumi_values[sazumi_scope]),
        sazumi_limit: sazumi_limit[sazumi_scope],
        sazumi_window_ms: sazumi_limit.window_ms
      };
    });
  }

  async function sazumi_spend(sazumi_rules, sazumi_reason) {
    const sazumi_out = await sazumi_db("sazumi_hit", sazumi_rules);
    if (!sazumi_out.sazumi_allowed) {
      throw sazumi_fail(429, "rate_limited", sazumi_reason, { sazumi_retry_after_ms: Math.ceil(sazumi_out.sazumi_retry_ms) });
    }
  }

  async function sazumi_check_blocked(sazumi_ctx) {
    const sazumi_until = await Promise.all([
      sazumi_db("sazumi_get", "b:" + sazumi_digest(["ip", sazumi_ctx.sazumi_group])),
      sazumi_ctx.sazumi_session ? sazumi_db("sazumi_get", "b:" + sazumi_digest(["session", sazumi_ctx.sazumi_session])) : null
    ]);
    const sazumi_left = Math.max(Number(sazumi_until[0]) || 0, Number(sazumi_until[1]) || 0) - Date.now();
    if (sazumi_left > 0) throw sazumi_fail(429, "rate_limited", "blocked", { sazumi_retry_after_ms: sazumi_left });
  }

  async function sazumi_check_failures(sazumi_ctx, sazumi_target) {
    const sazumi_rules = sazumi_quota_rules("fail", sazumi_scope_values(sazumi_ctx, sazumi_target));
    const sazumi_counts = await sazumi_db("sazumi_counts", sazumi_rules.map(function (sazumi_rule) { return sazumi_rule.sazumi_key; }));
    if (sazumi_rules.some(function (sazumi_rule, sazumi_i) { return sazumi_counts[sazumi_i] >= sazumi_rule.sazumi_limit; })) {
      throw sazumi_fail(429, "rate_limited", "failure_quota", { sazumi_retry_after_ms: 60000 });
    }
  }

  async function sazumi_history(sazumi_ctx) {
    const sazumi_session = sazumi_ctx.sazumi_session || "none";
    const sazumi_counts = await sazumi_db("sazumi_counts", [
      "step:" + sazumi_session,
      "good:" + sazumi_session,
      sazumi_quota_key("fail", "session", sazumi_session),
      sazumi_quota_key("fail", "ip", sazumi_ctx.sazumi_group)
    ]);
    return { sazumi_step: sazumi_counts[0], sazumi_good: sazumi_counts[1], sazumi_session_failures: sazumi_counts[2], sazumi_ip_failures: sazumi_counts[3] };
  }

  function sazumi_session_limit(sazumi_kind, sazumi_history_data) {
    const sazumi_grown = Math.min(
      Math.max(sazumi_limits.growth.session_max, sazumi_limits[sazumi_kind].session),
      sazumi_limits[sazumi_kind].session + sazumi_history_data.sazumi_good * sazumi_limits.growth.per_success
    );
    return { session: Math.max(2, sazumi_grown - sazumi_history_data.sazumi_step * 2) };
  }

  async function sazumi_record_failure(sazumi_ctx, sazumi_target) {
    await Promise.all(sazumi_quota_rules("fail", sazumi_scope_values(sazumi_ctx, sazumi_target)).map(function (sazumi_rule) {
      return sazumi_db("sazumi_add", sazumi_rule.sazumi_key, 1, sazumi_rule.sazumi_window_ms);
    }));
  }

  async function sazumi_strike(sazumi_ctx, sazumi_target) {
    await sazumi_record_failure(sazumi_ctx, sazumi_target);
    const sazumi_owners = [["ip", sazumi_ctx.sazumi_group, sazumi_limits.block.ip_after]];
    if (sazumi_ctx.sazumi_session) sazumi_owners.push(["session", sazumi_ctx.sazumi_session, 0]);
    await Promise.all(sazumi_owners.map(async function (sazumi_owner) {
      const sazumi_key = sazumi_digest([sazumi_owner[0], sazumi_owner[1]]);
      const sazumi_count = await sazumi_db("sazumi_add", "s:" + sazumi_key, 1, sazumi_strike_ttl_ms) - sazumi_owner[2];
      if (sazumi_count < 1) return;
      const sazumi_wait = Math.min(sazumi_limits.block.max_ms, sazumi_limits.block.base_ms * Math.pow(2, Math.min(sazumi_count - 1, 30)));
      await sazumi_db("sazumi_set", "b:" + sazumi_key, String(Date.now() + sazumi_wait), sazumi_wait);
    }));
  }

  function sazumi_find_target(sazumi_ctx, sazumi_sitekey, sazumi_action) {
    const sazumi_site = typeof sazumi_sitekey === "string" ? sazumi_sites.get(sazumi_sitekey) : null;
    if (!sazumi_site || typeof sazumi_action !== "string" || !sazumi_site.sazumi_actions.has(sazumi_action)) return null;
    return { sazumi_sitekey: sazumi_sitekey, sazumi_action: sazumi_action, sazumi_host_allowed: sazumi_site.sazumi_hostnames.has(sazumi_ctx.sazumi_hostname) };
  }

  async function sazumi_run(sazumi_event, sazumi_request, sazumi_work) {
    let sazumi_ctx = null;
    try {
      sazumi_ctx = sazumi_context(sazumi_request);
      return await sazumi_work(sazumi_ctx);
    } catch (sazumi_err) {
      sazumi_note(sazumi_event, sazumi_err && sazumi_err.sazumi_reply ? sazumi_err.message : "internal:" + String(sazumi_err && sazumi_err.message).slice(0, 80), sazumi_ctx);
      return (sazumi_err && sazumi_err.sazumi_reply) || { sazumi_status: 503, sazumi_body: { sazumi_success: false, sazumi_error: "unavailable" } };
    }
  }

  function sazumi_create_challenge(sazumi_request, sazumi_body) {
    return sazumi_run("create", sazumi_request, async function (sazumi_ctx) {
      await sazumi_check_blocked(sazumi_ctx);
      const sazumi_valid = sazumi_tasks.sazumi_has_keys(sazumi_body, ["sazumi_sitekey", "sazumi_action"], ["sazumi_puzzle"]) &&
        (sazumi_body.sazumi_puzzle === undefined || typeof sazumi_body.sazumi_puzzle === "boolean");
      const sazumi_target = sazumi_valid ? sazumi_find_target(sazumi_ctx, sazumi_body.sazumi_sitekey, sazumi_body.sazumi_action) : null;
      if (!sazumi_target || !sazumi_target.sazumi_host_allowed) {
        await sazumi_spend(sazumi_quota_rules("create", sazumi_scope_values(sazumi_ctx, null)), "create_quota");
        throw sazumi_fail(400, "invalid_request", sazumi_target ? "origin_not_allowed" : "create_schema");
      }

      let sazumi_cookie = null;
      if (!sazumi_ctx.sazumi_session || !(await sazumi_db("sazumi_get", "sid:" + sazumi_ctx.sazumi_session))) {
        sazumi_cookie = sazumi_random(32, "base64url");
        sazumi_ctx.sazumi_session = null;
      }
      await sazumi_check_failures(sazumi_ctx, sazumi_target);
      const sazumi_past = await sazumi_history(sazumi_ctx);
      const sazumi_rules = sazumi_quota_rules("create", sazumi_scope_values(sazumi_ctx, sazumi_target), sazumi_session_limit("create", sazumi_past));
      if (sazumi_cookie) sazumi_rules.push.apply(sazumi_rules, sazumi_quota_rules("session", { ip: sazumi_ctx.sazumi_group, global: "all" }));
      await sazumi_spend(sazumi_rules, "create_quota");
      if (sazumi_cookie) {
        sazumi_ctx.sazumi_session = sazumi_digest(["session", sazumi_cookie]);
        await sazumi_db("sazumi_set", "sid:" + sazumi_ctx.sazumi_session, "1", sazumi_session_ttl_ms);
        await sazumi_db("sazumi_add", sazumi_quota_key("create", "session", sazumi_ctx.sazumi_session), 1, sazumi_limits.create.window_ms);
      }

      const sazumi_bits = sazumi_policy.sazumi_difficulty(Object.assign({ sazumi_bot_score: sazumi_ctx.sazumi_bot_score }, sazumi_past));
      if (!Number.isFinite(sazumi_bits)) throw new Error("sazumi_policy_bits_invalid");
      const sazumi_id = sazumi_random(16, "hex");
      const sazumi_challenge = {
        sazumi_sitekey: sazumi_target.sazumi_sitekey,
        sazumi_action: sazumi_target.sazumi_action,
        sazumi_hostname: sazumi_ctx.sazumi_hostname,
        sazumi_group: sazumi_ctx.sazumi_group,
        sazumi_session: sazumi_ctx.sazumi_session,
        sazumi_header_print: sazumi_ctx.sazumi_header_print,
        sazumi_tls: sazumi_ctx.sazumi_tls,
        sazumi_tasks: sazumi_tasks.sazumi_make_tasks(),
        sazumi_pow_bits: Math.max(16, Math.min(20, Math.round(sazumi_bits))),
        sazumi_puzzle: sazumi_body.sazumi_puzzle
          ? { x: sazumi_crypto.randomInt(150, 281), y: sazumi_crypto.randomInt(60, 101), palette: sazumi_crypto.randomInt(0, 3) }
          : null,
        sazumi_created: Date.now()
      };
      await sazumi_db("sazumi_set", "c:" + sazumi_id, JSON.stringify(sazumi_challenge), sazumi_challenge_ttl);
      const sazumi_reply = {
        sazumi_success: true,
        sazumi_id: sazumi_id,
        sazumi_pow_bits: sazumi_challenge.sazumi_pow_bits,
        sazumi_tasks: sazumi_challenge.sazumi_tasks,
        sazumi_expires_ms: sazumi_challenge_ttl
      };
      if (sazumi_challenge.sazumi_puzzle) sazumi_reply.sazumi_puzzle = sazumi_challenge.sazumi_puzzle;
      return {
        sazumi_status: 200,
        sazumi_body: sazumi_reply,
        sazumi_cookie: sazumi_cookie
          ? sazumi_cookie_name + "=" + sazumi_cookie + "; Path=/; Max-Age=" + sazumi_session_ttl_ms / 1000 + "; HttpOnly" +
            (sazumi_dev ? "" : "; Secure") + (sazumi_cfg.sazumi_cross_site && !sazumi_dev ? "; SameSite=None; Partitioned" : "; SameSite=Lax")
          : null
      };
    });
  }

  function sazumi_verify_challenge(sazumi_request, sazumi_body) {
    return sazumi_run("verify", sazumi_request, async function (sazumi_ctx) {
      await sazumi_check_blocked(sazumi_ctx);
      const sazumi_past = await sazumi_history(sazumi_ctx);
      await sazumi_spend(sazumi_quota_rules("verify", sazumi_scope_values(sazumi_ctx, null), sazumi_session_limit("verify", sazumi_past)), "verify_quota");

      const sazumi_id = sazumi_body && typeof sazumi_body === "object" ? sazumi_body.sazumi_id : null;
      if (typeof sazumi_id !== "string" || !/^[0-9a-f]{32}$/.test(sazumi_id)) {
        await sazumi_strike(sazumi_ctx, null);
        throw sazumi_fail(400, "invalid_request", "id_format");
      }
      const sazumi_taken = await sazumi_db("sazumi_take", "c:" + sazumi_id);
      if (sazumi_taken.sazumi_status !== "pending") {
        await sazumi_record_failure(sazumi_ctx, null);
        throw sazumi_fail(403, "rejected", "challenge_" + sazumi_taken.sazumi_status, { sazumi_retry: sazumi_taken.sazumi_status === "missing" });
      }
      const sazumi_challenge = JSON.parse(sazumi_taken.sazumi_value);
      const sazumi_elapsed = Date.now() - sazumi_challenge.sazumi_created;
      const sazumi_target_scopes = sazumi_scope_values(sazumi_ctx, sazumi_challenge);
      await sazumi_spend(sazumi_quota_rules("verify", { site: sazumi_target_scopes.site, action: sazumi_target_scopes.action }), "verify_quota");
      if (sazumi_elapsed > sazumi_challenge_ttl) throw sazumi_fail(403, "rejected", "challenge_expired", { sazumi_retry: true });
      if (sazumi_challenge.sazumi_session !== sazumi_ctx.sazumi_session || sazumi_challenge.sazumi_group !== sazumi_ctx.sazumi_group) {
        throw sazumi_fail(403, "rejected", "context_changed", { sazumi_retry: true });
      }

      const sazumi_refuse = async function (sazumi_status, sazumi_error, sazumi_reason) {
        await sazumi_strike(sazumi_ctx, sazumi_challenge);
        throw sazumi_fail(sazumi_status, sazumi_error, sazumi_reason);
      };
      if (sazumi_challenge.sazumi_hostname !== sazumi_ctx.sazumi_hostname) await sazumi_refuse(403, "rejected", "origin_changed");
      const sazumi_fields = ["sazumi_id", "sazumi_counter", "sazumi_results"].concat(sazumi_challenge.sazumi_puzzle ? ["sazumi_puzzle_x"] : []);
      if (!sazumi_tasks.sazumi_has_keys(sazumi_body, sazumi_fields) || !Number.isSafeInteger(sazumi_body.sazumi_counter) ||
        !sazumi_tasks.sazumi_is_number(sazumi_body.sazumi_counter, 0, 4294967295) ||
        (sazumi_challenge.sazumi_puzzle && !sazumi_tasks.sazumi_is_number(sazumi_body.sazumi_puzzle_x, 0, 360))) {
        await sazumi_refuse(400, "invalid_request", "verify_schema");
      }
      if (!sazumi_pow_valid(sazumi_id, sazumi_body.sazumi_counter, sazumi_challenge.sazumi_pow_bits)) await sazumi_refuse(403, "rejected", "pow_invalid");
      const sazumi_checks = sazumi_tasks.sazumi_check_tasks(sazumi_challenge.sazumi_tasks, sazumi_body.sazumi_results, sazumi_elapsed);
      if (!sazumi_checks) await sazumi_refuse(400, "invalid_request", "results_schema");

      const sazumi_worker_index = sazumi_challenge.sazumi_tasks.findIndex(function (sazumi_task) { return sazumi_task.sazumi_kind === "worker"; });
      const sazumi_worker_result = sazumi_body.sazumi_results[sazumi_worker_index];
      const sazumi_decision = sazumi_policy.sazumi_decide(Object.assign({
        sazumi_checks: sazumi_checks,
        sazumi_elapsed_ms: sazumi_elapsed,
        sazumi_worker_agent_mismatch: Boolean(sazumi_worker_result && sazumi_worker_result.sazumi_agent !== sazumi_ctx.sazumi_agent),
        sazumi_header_changed: sazumi_challenge.sazumi_header_print !== sazumi_ctx.sazumi_header_print,
        sazumi_no_fetch_metadata: sazumi_ctx.sazumi_no_fetch_metadata,
        sazumi_tool_agent: sazumi_ctx.sazumi_tool_agent,
        sazumi_tls_changed: sazumi_challenge.sazumi_tls !== sazumi_ctx.sazumi_tls,
        sazumi_bot_score: sazumi_ctx.sazumi_bot_score
      }, sazumi_past));
      if (!sazumi_decision || !["low", "medium", "high"].includes(sazumi_decision.sazumi_level)) throw new Error("sazumi_policy_level_invalid");
      const sazumi_reason = sazumi_decision.sazumi_level + ":" + (sazumi_decision.sazumi_reasons || []).join(",");
      if (sazumi_decision.sazumi_level === "high") await sazumi_refuse(403, "rejected", sazumi_reason);
      if (sazumi_decision.sazumi_level === "medium") {
        await sazumi_record_failure(sazumi_ctx, sazumi_challenge);
        await sazumi_db("sazumi_add", "step:" + sazumi_ctx.sazumi_session, 1, sazumi_limits.fail.window_ms);
        throw sazumi_fail(403, "rejected", sazumi_reason, { sazumi_retry: true });
      }
      if (sazumi_challenge.sazumi_puzzle && Math.abs(sazumi_body.sazumi_puzzle_x - sazumi_challenge.sazumi_puzzle.x) > sazumi_puzzle_tolerance) {
        await sazumi_record_failure(sazumi_ctx, sazumi_challenge);
        throw sazumi_fail(403, "puzzle_mismatch", "puzzle_mismatch");
      }

      await sazumi_spend(sazumi_quota_rules("issue", sazumi_target_scopes), "issue_quota");
      const sazumi_token = "szm2_" + sazumi_random(32, "base64url");
      await sazumi_db("sazumi_set", "t:" + sazumi_digest(["token", sazumi_token]), JSON.stringify({
        sazumi_sitekey: sazumi_challenge.sazumi_sitekey,
        sazumi_action: sazumi_challenge.sazumi_action,
        sazumi_hostname: sazumi_challenge.sazumi_hostname,
        sazumi_group: sazumi_challenge.sazumi_group,
        sazumi_session: sazumi_challenge.sazumi_session,
        sazumi_puzzle: Boolean(sazumi_challenge.sazumi_puzzle),
        sazumi_expires: Date.now() + sazumi_token_ttl
      }), sazumi_token_ttl);
      return { sazumi_status: 200, sazumi_body: { sazumi_success: true, sazumi_token: sazumi_token, sazumi_expires_ms: sazumi_token_ttl } };
    });
  }

  async function sazumi_redeem_token(sazumi_token, sazumi_expect) {
    const sazumi_want = sazumi_expect || {};
    const sazumi_reply = await sazumi_run("redeem", sazumi_want.sazumi_request, async function (sazumi_ctx) {
      const sazumi_target = sazumi_find_target(sazumi_ctx, sazumi_want.sazumi_sitekey, sazumi_want.sazumi_action);
      if (!sazumi_target) throw new Error("sazumi_redeem_target_invalid");
      await sazumi_check_blocked(sazumi_ctx);
      await sazumi_check_failures(sazumi_ctx, sazumi_target);
      await sazumi_spend(sazumi_quota_rules("redeem", sazumi_scope_values(sazumi_ctx, sazumi_target)), "redeem_quota");
      const sazumi_refuse = async function (sazumi_reason) {
        await sazumi_record_failure(sazumi_ctx, sazumi_target);
        throw sazumi_fail(403, "rejected", sazumi_reason);
      };
      if (typeof sazumi_token !== "string" || !/^szm2_[A-Za-z0-9_-]{43}$/.test(sazumi_token)) await sazumi_refuse("token_format");
      const sazumi_taken = await sazumi_db("sazumi_take", "t:" + sazumi_digest(["token", sazumi_token]));
      if (sazumi_taken.sazumi_status !== "pending") await sazumi_refuse("token_" + sazumi_taken.sazumi_status);
      const sazumi_record = JSON.parse(sazumi_taken.sazumi_value);
      const sazumi_hostname = sazumi_ctx.sazumi_has_origin ? sazumi_ctx.sazumi_hostname : sazumi_want.sazumi_hostname;
      if (Date.now() > sazumi_record.sazumi_expires) await sazumi_refuse("token_expired");
      if (sazumi_record.sazumi_sitekey !== sazumi_target.sazumi_sitekey) await sazumi_refuse("token_sitekey");
      if (sazumi_record.sazumi_action !== sazumi_target.sazumi_action) await sazumi_refuse("token_action");
      if (sazumi_record.sazumi_hostname !== sazumi_hostname ||
        (sazumi_want.sazumi_hostname !== undefined && sazumi_record.sazumi_hostname !== sazumi_want.sazumi_hostname)) await sazumi_refuse("token_hostname");
      if (sazumi_record.sazumi_group !== sazumi_ctx.sazumi_group) await sazumi_refuse("token_ip");
      if (sazumi_record.sazumi_session !== sazumi_ctx.sazumi_session) await sazumi_refuse("token_session");
      if (sazumi_want.sazumi_require_puzzle && !sazumi_record.sazumi_puzzle) await sazumi_refuse("puzzle_required");
      await sazumi_db("sazumi_add", "good:" + sazumi_ctx.sazumi_session, 1, sazumi_session_ttl_ms);
      return {
        sazumi_status: 200,
        sazumi_body: {
          sazumi_success: true,
          sazumi_sitekey: sazumi_record.sazumi_sitekey,
          sazumi_action: sazumi_record.sazumi_action,
          sazumi_hostname: sazumi_record.sazumi_hostname,
          sazumi_puzzle: sazumi_record.sazumi_puzzle
        }
      };
    });
    return Object.assign({}, sazumi_reply.sazumi_body);
  }

  return {
    sazumi_create_challenge: sazumi_create_challenge,
    sazumi_verify_challenge: sazumi_verify_challenge,
    sazumi_redeem_token: sazumi_redeem_token,
    sazumi_origin_allowed: function (sazumi_origin) {
      const sazumi_hostname = sazumi_read_origin(sazumi_origin);
      return Boolean(sazumi_hostname) && Array.from(sazumi_sites.values()).some(function (sazumi_site) {
        return sazumi_site.sazumi_hostnames.has(sazumi_hostname);
      });
    },
    sazumi_has_target: function (sazumi_sitekey, sazumi_action) {
      return Boolean(sazumi_find_target({}, sazumi_sitekey, sazumi_action));
    }
  };
}

module.exports = {
  sazumi_create_guard: sazumi_create_guard,
  sazumi_create_policy: sazumi_policy_kit.sazumi_create_policy,
  sazumi_create_memory_store: sazumi_store_kit.sazumi_create_memory_store,
  sazumi_create_redis_store: sazumi_store_kit.sazumi_create_redis_store,
  sazumi_create_handlers: sazumi_http.sazumi_create_handlers,
  sazumi_middleware: sazumi_http.sazumi_middleware
};
