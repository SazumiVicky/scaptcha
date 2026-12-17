"use strict";

const sazumi_crypto = require("crypto");

const sazumi_used_nonces = new Map();
const sazumi_ip_buckets = new Map();

function sazumi_zero_bits(sazumi_hex) {
  let sazumi_bits = 0;
  for (let sazumi_i = 0; sazumi_i < sazumi_hex.length; sazumi_i++) {
    const sazumi_n = parseInt(sazumi_hex[sazumi_i], 16);
    if (sazumi_n === 0) {
      sazumi_bits += 4;
    } else {
      if (sazumi_n < 2) sazumi_bits += 3;
      else if (sazumi_n < 4) sazumi_bits += 2;
      else if (sazumi_n < 8) sazumi_bits += 1;
      break;
    }
  }
  return sazumi_bits;
}

function sazumi_sha256(sazumi_text) {
  return sazumi_crypto.createHash("sha256").update(String(sazumi_text), "utf8").digest("hex");
}

function sazumi_hmac(sazumi_secret, sazumi_message) {
  return sazumi_crypto.createHmac("sha256", String(sazumi_secret)).update(String(sazumi_message), "utf8").digest("hex");
}

function sazumi_cleanup_stores() {
  const sazumi_now = Date.now();
  sazumi_used_nonces.forEach(function (sazumi_exp, sazumi_key) {
    if (sazumi_now > sazumi_exp) sazumi_used_nonces.delete(sazumi_key);
  });
  sazumi_ip_buckets.forEach(function (sazumi_list, sazumi_ip) {
    const sazumi_kept = sazumi_list.filter(function (sazumi_t) { return sazumi_now - sazumi_t < 60000; });
    if (sazumi_kept.length === 0) sazumi_ip_buckets.delete(sazumi_ip);
    else sazumi_ip_buckets.set(sazumi_ip, sazumi_kept);
  });
}

function sazumi_track_ip_velocity(sazumi_ip, sazumi_max_per_min) {
  sazumi_cleanup_stores();
  const sazumi_key = sazumi_ip || "0.0.0.0";
  const sazumi_now = Date.now();
  const sazumi_list = sazumi_ip_buckets.get(sazumi_key) || [];
  sazumi_list.push(sazumi_now);
  sazumi_ip_buckets.set(sazumi_key, sazumi_list);
  const sazumi_limit = sazumi_max_per_min || 30;
  const sazumi_extra = Math.min(7, Math.floor((sazumi_list.length - 1) / 4));
  return {
    sazumi_allowed: sazumi_list.length <= sazumi_limit,
    sazumi_hits: sazumi_list.length,
    sazumi_extra_difficulty: sazumi_extra
  };
}

function sazumi_create_challenge(sazumi_opts) {
  const sazumi_cfg = sazumi_opts || {};
  if (!sazumi_cfg.sazumi_secret) {
    throw new Error("sazumi_secret_required");
  }
  const sazumi_vel = sazumi_track_ip_velocity(sazumi_cfg.sazumi_ip, sazumi_cfg.sazumi_max_rpm);
  if (!sazumi_vel.sazumi_allowed) {
    return { sazumi_blocked: true, sazumi_error: "ddos_rate_exceeded" };
  }

  const sazumi_base_diff = Math.max(10, Math.min(22, sazumi_cfg.sazumi_difficulty || 14));
  const sazumi_difficulty = Math.min(22, sazumi_base_diff + sazumi_vel.sazumi_extra_difficulty);
  const sazumi_ttl_ms = (sazumi_cfg.sazumi_ttl || 300) * 1000;
  const sazumi_iat = Date.now();
  const sazumi_exp = sazumi_iat + sazumi_ttl_ms;
  const sazumi_nonce = sazumi_crypto.randomBytes(16).toString("hex");
  const sazumi_salt = sazumi_crypto.randomBytes(12).toString("hex");
  const sazumi_hostname = String(sazumi_cfg.sazumi_hostname || "localhost");
  const sazumi_ip_tag = sazumi_cfg.sazumi_ip ? sazumi_sha256(sazumi_cfg.sazumi_ip + "|" + sazumi_cfg.sazumi_secret).slice(0, 16) : "any";

  const sazumi_sig_input = [
    sazumi_nonce,
    sazumi_salt,
    sazumi_difficulty,
    sazumi_hostname,
    sazumi_iat,
    sazumi_exp,
    sazumi_ip_tag
  ].join("|");

  const sazumi_signature = sazumi_hmac(sazumi_cfg.sazumi_secret, sazumi_sig_input);

  return {
    sazumi_nonce: sazumi_nonce,
    sazumi_salt: sazumi_salt,
    sazumi_difficulty: sazumi_difficulty,
    sazumi_hostname: sazumi_hostname,
    sazumi_iat: sazumi_iat,
    sazumi_exp: sazumi_exp,
    sazumi_signature: sazumi_signature
  };
}

function sazumi_verify_token(sazumi_token_str, sazumi_opts) {
  sazumi_cleanup_stores();
  const sazumi_cfg = sazumi_opts || {};
  if (typeof sazumi_token_str !== "string") {
    return { sazumi_success: false, sazumi_error: "missing_token" };
  }

  const sazumi_parts = sazumi_token_str.split(".");
  if (sazumi_parts.length !== 3 || sazumi_parts[0] !== "szm_v1") {
    return { sazumi_success: false, sazumi_error: "invalid_token_header" };
  }

  let sazumi_payload = null;
  try {
    const sazumi_raw = Buffer.from(sazumi_parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    sazumi_payload = JSON.parse(sazumi_raw);
  } catch (sazumi_err) {
    return { sazumi_success: false, sazumi_error: "corrupted_payload" };
  }

  const sazumi_now = Date.now();
  if (!sazumi_payload.sazumi_exp || sazumi_now > sazumi_payload.sazumi_exp) {
    return { sazumi_success: false, sazumi_error: "token_expired" };
  }

  if (sazumi_cfg.sazumi_sitekey && sazumi_payload.sazumi_sitekey !== sazumi_cfg.sazumi_sitekey) {
    return { sazumi_success: false, sazumi_error: "sitekey_mismatch" };
  }

  if (sazumi_cfg.sazumi_hostname && sazumi_payload.sazumi_hostname !== sazumi_cfg.sazumi_hostname) {
    return { sazumi_success: false, sazumi_error: "hostname_mismatch" };
  }

  if (sazumi_used_nonces.has(sazumi_payload.sazumi_nonce)) {
    return { sazumi_success: false, sazumi_error: "replay_attack_detected" };
  }

  const sazumi_expected_bind = sazumi_sha256(sazumi_parts[1] + "." + sazumi_payload.sazumi_pow_hash).slice(0, 32);
  if (sazumi_expected_bind !== sazumi_parts[2]) {
    return { sazumi_success: false, sazumi_error: "binding_integrity_failed" };
  }

  if (sazumi_cfg.sazumi_secret) {
    if (!sazumi_payload.sazumi_signature) {
      return { sazumi_success: false, sazumi_error: "unsigned_challenge" };
    }
    const sazumi_ip_tag = sazumi_cfg.sazumi_ip
      ? sazumi_sha256(sazumi_cfg.sazumi_ip + "|" + sazumi_cfg.sazumi_secret).slice(0, 16)
      : "any";
    const sazumi_sig_input = [
      sazumi_payload.sazumi_nonce,
      sazumi_payload.sazumi_salt,
      sazumi_payload.sazumi_difficulty,
      sazumi_payload.sazumi_hostname,
      sazumi_payload.sazumi_iat,
      sazumi_payload.sazumi_exp,
      sazumi_ip_tag
    ].join("|");
    const sazumi_expected_sig = sazumi_hmac(sazumi_cfg.sazumi_secret, sazumi_sig_input);
    const sazumi_buf_a = Buffer.from(sazumi_expected_sig, "utf8");
    const sazumi_buf_b = Buffer.from(String(sazumi_payload.sazumi_signature), "utf8");
    if (sazumi_buf_a.length !== sazumi_buf_b.length || !sazumi_crypto.timingSafeEqual(sazumi_buf_a, sazumi_buf_b)) {
      return { sazumi_success: false, sazumi_error: "hmac_signature_invalid" };
    }
  }

  const sazumi_min_diff = sazumi_cfg.sazumi_min_difficulty || 10;
  if ((sazumi_payload.sazumi_difficulty | 0) < sazumi_min_diff) {
    return { sazumi_success: false, sazumi_error: "difficulty_below_policy" };
  }

  const sazumi_seed = [
    sazumi_payload.sazumi_nonce,
    sazumi_payload.sazumi_salt,
    sazumi_payload.sazumi_hostname,
    sazumi_payload.sazumi_fp
  ].join("|");

  const sazumi_computed_hash = sazumi_sha256(sazumi_seed + ":" + sazumi_payload.sazumi_counter);
  if (sazumi_computed_hash !== sazumi_payload.sazumi_pow_hash) {
    return { sazumi_success: false, sazumi_error: "pow_hash_mismatch" };
  }

  if (sazumi_zero_bits(sazumi_computed_hash) < (sazumi_payload.sazumi_difficulty | 0)) {
    return { sazumi_success: false, sazumi_error: "pow_zero_bits_insufficient" };
  }

  const sazumi_min_trust = sazumi_cfg.sazumi_min_trust || 45;
  if ((sazumi_payload.sazumi_trust | 0) < sazumi_min_trust) {
    return { sazumi_success: false, sazumi_error: "low_trust_score" };
  }

  sazumi_used_nonces.set(sazumi_payload.sazumi_nonce, sazumi_payload.sazumi_exp);

  return {
    sazumi_success: true,
    sazumi_hostname: sazumi_payload.sazumi_hostname,
    sazumi_trust: sazumi_payload.sazumi_trust,
    sazumi_difficulty: sazumi_payload.sazumi_difficulty,
    sazumi_fingerprint: sazumi_payload.sazumi_fp
  };
}

function sazumi_middleware(sazumi_opts) {
  const sazumi_cfg = sazumi_opts || {};
  const sazumi_field = sazumi_cfg.sazumi_input_name || "sazumi-captcha-response";
  return function (sazumi_req, sazumi_res, sazumi_next) {
    const sazumi_tok = (sazumi_req.body && (sazumi_req.body[sazumi_field] || sazumi_req.body.sazumi_token)) ||
      (sazumi_req.headers && sazumi_req.headers["x-sazumi-token"]);
    const sazumi_ip = (sazumi_req.headers && sazumi_req.headers["x-forwarded-for"]
      ? String(sazumi_req.headers["x-forwarded-for"]).split(",")[0].trim()
      : (sazumi_req.socket && sazumi_req.socket.remoteAddress)) || "";
    const sazumi_out = sazumi_verify_token(sazumi_tok, Object.assign({}, sazumi_cfg, {
      sazumi_ip: sazumi_cfg.sazumi_bind_ip ? sazumi_ip : undefined
    }));
    if (!sazumi_out.sazumi_success) {
      sazumi_res.status(403).json(sazumi_out);
      return;
    }
    sazumi_req.sazumi_verification = sazumi_out;
    sazumi_next();
  };
}

module.exports = {
  sazumi_create_challenge: sazumi_create_challenge,
  sazumi_verify_token: sazumi_verify_token,
  sazumi_middleware: sazumi_middleware
};

