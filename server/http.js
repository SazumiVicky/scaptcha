"use strict";

const sazumi_max_body = 16384;

function sazumi_read_body(sazumi_req) {
  if (sazumi_req.body !== undefined) {
    return Promise.resolve(Number(sazumi_req.headers["content-length"] || 0) > sazumi_max_body ? undefined : sazumi_req.body);
  }
  return new Promise(function (sazumi_resolve) {
    const sazumi_chunks = [];
    let sazumi_size = 0;
    const sazumi_timer = setTimeout(function () { sazumi_resolve(undefined); }, 10000);
    const sazumi_done = function (sazumi_value) {
      clearTimeout(sazumi_timer);
      sazumi_resolve(sazumi_value);
    };
    sazumi_req.on("data", function (sazumi_chunk) {
      sazumi_size += sazumi_chunk.length;
      if (sazumi_size > sazumi_max_body) sazumi_done(undefined);
      else sazumi_chunks.push(sazumi_chunk);
    });
    sazumi_req.on("error", function () { sazumi_done(undefined); });
    sazumi_req.on("aborted", function () { sazumi_done(undefined); });
    sazumi_req.on("end", function () {
      try {
        sazumi_done(JSON.parse(Buffer.concat(sazumi_chunks).toString("utf8")));
      } catch (sazumi_err) {
        sazumi_done(undefined);
      }
    });
  });
}

function sazumi_send(sazumi_res, sazumi_status, sazumi_body, sazumi_headers) {
  sazumi_res.writeHead(sazumi_status, Object.assign({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  }, sazumi_headers || {}));
  sazumi_res.end(sazumi_body === null ? undefined : JSON.stringify(sazumi_body));
}

function sazumi_create_handlers(sazumi_guard) {
  function sazumi_wrap(sazumi_method) {
    return async function (sazumi_req, sazumi_res) {
      const sazumi_headers = { Vary: "Origin" };
      if (sazumi_guard.sazumi_origin_allowed(sazumi_req.headers.origin)) {
        sazumi_headers["Access-Control-Allow-Origin"] = sazumi_req.headers.origin;
        sazumi_headers["Access-Control-Allow-Credentials"] = "true";
      }
      if (sazumi_req.method === "OPTIONS") {
        sazumi_headers["Access-Control-Allow-Methods"] = "POST";
        sazumi_headers["Access-Control-Allow-Headers"] = "content-type";
        sazumi_send(sazumi_res, 204, null, sazumi_headers);
        return;
      }
      if (sazumi_req.method !== "POST" || !/^application\/json\b/i.test(sazumi_req.headers["content-type"] || "")) {
        sazumi_send(sazumi_res, 400, { sazumi_success: false, sazumi_error: "invalid_request" }, sazumi_headers);
        return;
      }
      const sazumi_body = await sazumi_read_body(sazumi_req);
      if (sazumi_body === undefined) sazumi_headers.Connection = "close";
      const sazumi_reply = await sazumi_guard[sazumi_method](sazumi_req, sazumi_body);
      if (sazumi_reply.sazumi_cookie) sazumi_headers["Set-Cookie"] = sazumi_reply.sazumi_cookie;
      if (sazumi_reply.sazumi_body.sazumi_retry_after_ms) sazumi_headers["Retry-After"] = String(Math.ceil(sazumi_reply.sazumi_body.sazumi_retry_after_ms / 1000));
      sazumi_send(sazumi_res, sazumi_reply.sazumi_status, sazumi_reply.sazumi_body, sazumi_headers);
    };
  }
  return {
    sazumi_challenge: sazumi_wrap("sazumi_create_challenge"),
    sazumi_verify: sazumi_wrap("sazumi_verify_challenge")
  };
}

function sazumi_middleware(sazumi_guard, sazumi_opts) {
  const sazumi_cfg = sazumi_opts || {};
  if (!sazumi_guard || typeof sazumi_guard.sazumi_redeem_token !== "function" || !sazumi_guard.sazumi_has_target(sazumi_cfg.sazumi_sitekey, sazumi_cfg.sazumi_action)) {
    throw new Error("sazumi_middleware_config_invalid");
  }
  const sazumi_field = sazumi_cfg.sazumi_input_name || "sazumi-captcha-response";
  return async function (sazumi_req, sazumi_res, sazumi_next) {
    const sazumi_body = sazumi_req.body && typeof sazumi_req.body === "object" ? sazumi_req.body : {};
    const sazumi_out = await sazumi_guard.sazumi_redeem_token(sazumi_body[sazumi_field] || sazumi_req.headers["x-sazumi-token"], {
      sazumi_request: sazumi_req,
      sazumi_sitekey: sazumi_cfg.sazumi_sitekey,
      sazumi_action: sazumi_cfg.sazumi_action,
      sazumi_hostname: sazumi_cfg.sazumi_hostname,
      sazumi_require_puzzle: sazumi_cfg.sazumi_require_puzzle
    });
    if (!sazumi_out.sazumi_success) {
      const sazumi_status = { rate_limited: 429, unavailable: 503 }[sazumi_out.sazumi_error] || 403;
      sazumi_send(sazumi_res, sazumi_status, sazumi_out);
      return;
    }
    sazumi_req.sazumi_verification = sazumi_out;
    sazumi_next();
  };
}

module.exports = {
  sazumi_create_handlers: sazumi_create_handlers,
  sazumi_middleware: sazumi_middleware
};
