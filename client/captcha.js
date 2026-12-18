(function (sazumi_root, sazumi_factory) {
  const sazumi_api = sazumi_factory();
  if (sazumi_root) {
    sazumi_root.sazumi_captcha = sazumi_api;
    sazumi_root.SazumiCaptcha = sazumi_api;
    sazumi_root.scaptcha = sazumi_api;
    sazumi_root.sazumi_init = sazumi_api.sazumi_render;
    sazumi_root.sazumi_protect = sazumi_api.sazumi_protect;
  }
  if (typeof module === "object" && module.exports) {
    module.exports = sazumi_api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const sazumi_win = typeof window !== "undefined" ? window : globalThis;
  const sazumi_doc = typeof document !== "undefined" ? document : null;
  const sazumi_nav = typeof navigator !== "undefined" ? navigator : {};

  const sazumi_native = {
    sazumi_now: sazumi_win.performance && sazumi_win.performance.now
      ? sazumi_win.performance.now.bind(sazumi_win.performance)
      : Date.now.bind(Date),
    sazumi_date_now: Date.now.bind(Date),
    sazumi_fn_str: Function.prototype.toString,
    sazumi_desc: Object.getOwnPropertyDescriptor,
    sazumi_proto: Object.getPrototypeOf,
    sazumi_keys: Object.getOwnPropertyNames,
    sazumi_worker: sazumi_win.Worker || null,
    sazumi_blob: sazumi_win.Blob || null,
    sazumi_url: sazumi_win.URL || sazumi_win.webkitURL || null,
    sazumi_crypto: sazumi_win.crypto || sazumi_win.msCrypto || null,
    sazumi_raf: sazumi_win.requestAnimationFrame
      ? sazumi_win.requestAnimationFrame.bind(sazumi_win)
      : function (sazumi_cb) { return setTimeout(sazumi_cb, 16); }
  };

  const sazumi_sha_k = new Int32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function sazumi_sha256_hex(sazumi_input) {
    const sazumi_bytes = typeof TextEncoder !== "undefined"
      ? new TextEncoder().encode(sazumi_input)
      : (function (sazumi_s) {
          const sazumi_arr = [];
          for (let sazumi_i = 0; sazumi_i < sazumi_s.length; sazumi_i++) {
            const sazumi_c = sazumi_s.charCodeAt(sazumi_i);
            if (sazumi_c < 0x80) sazumi_arr.push(sazumi_c);
            else if (sazumi_c < 0x800) sazumi_arr.push(0xc0 | (sazumi_c >> 6), 0x80 | (sazumi_c & 0x3f));
            else sazumi_arr.push(0xe0 | (sazumi_c >> 12), 0x80 | ((sazumi_c >> 6) & 0x3f), 0x80 | (sazumi_c & 0x3f));
          }
          return new Uint8Array(sazumi_arr);
        })(sazumi_input);

    const sazumi_bit_len = sazumi_bytes.length * 8;
    const sazumi_pad_len = ((sazumi_bytes.length + 9 + 63) >> 6) << 6;
    const sazumi_buf = new Uint8Array(sazumi_pad_len);
    sazumi_buf.set(sazumi_bytes);
    sazumi_buf[sazumi_bytes.length] = 0x80;
    const sazumi_hi = Math.floor(sazumi_bit_len / 4294967296);
    const sazumi_lo = sazumi_bit_len >>> 0;
    sazumi_buf[sazumi_pad_len - 8] = (sazumi_hi >>> 24) & 0xff;
    sazumi_buf[sazumi_pad_len - 7] = (sazumi_hi >>> 16) & 0xff;
    sazumi_buf[sazumi_pad_len - 6] = (sazumi_hi >>> 8) & 0xff;
    sazumi_buf[sazumi_pad_len - 5] = sazumi_hi & 0xff;
    sazumi_buf[sazumi_pad_len - 4] = (sazumi_lo >>> 24) & 0xff;
    sazumi_buf[sazumi_pad_len - 3] = (sazumi_lo >>> 16) & 0xff;
    sazumi_buf[sazumi_pad_len - 2] = (sazumi_lo >>> 8) & 0xff;
    sazumi_buf[sazumi_pad_len - 1] = sazumi_lo & 0xff;

    let sazumi_h0 = 0x6a09e667, sazumi_h1 = 0xbb67ae85, sazumi_h2 = 0x3c6ef372, sazumi_h3 = 0xa54ff53a;
    let sazumi_h4 = 0x510e527f, sazumi_h5 = 0x9b05688c, sazumi_h6 = 0x1f83d9ab, sazumi_h7 = 0x5be0cd19;
    const sazumi_w = new Int32Array(64);

    for (let sazumi_off = 0; sazumi_off < sazumi_pad_len; sazumi_off += 64) {
      for (let sazumi_i = 0; sazumi_i < 16; sazumi_i++) {
        const sazumi_j = sazumi_off + sazumi_i * 4;
        sazumi_w[sazumi_i] = (
          (sazumi_buf[sazumi_j] << 24) |
          (sazumi_buf[sazumi_j + 1] << 16) |
          (sazumi_buf[sazumi_j + 2] << 8) |
          sazumi_buf[sazumi_j + 3]
        );
      }
      for (let sazumi_i = 16; sazumi_i < 64; sazumi_i++) {
        const sazumi_x15 = sazumi_w[sazumi_i - 15];
        const sazumi_x2 = sazumi_w[sazumi_i - 2];
        const sazumi_s0 = ((sazumi_x15 >>> 7) | (sazumi_x15 << 25)) ^ ((sazumi_x15 >>> 18) | (sazumi_x15 << 14)) ^ (sazumi_x15 >>> 3);
        const sazumi_s1 = ((sazumi_x2 >>> 17) | (sazumi_x2 << 15)) ^ ((sazumi_x2 >>> 19) | (sazumi_x2 << 13)) ^ (sazumi_x2 >>> 10);
        sazumi_w[sazumi_i] = (sazumi_w[sazumi_i - 16] + sazumi_s0 + sazumi_w[sazumi_i - 7] + sazumi_s1) | 0;
      }

      let sazumi_a = sazumi_h0, sazumi_b = sazumi_h1, sazumi_c = sazumi_h2, sazumi_d = sazumi_h3;
      let sazumi_e = sazumi_h4, sazumi_f = sazumi_h5, sazumi_g = sazumi_h6, sazumi_h = sazumi_h7;

      for (let sazumi_i = 0; sazumi_i < 64; sazumi_i++) {
        const sazumi_S1 = ((sazumi_e >>> 6) | (sazumi_e << 26)) ^ ((sazumi_e >>> 11) | (sazumi_e << 21)) ^ ((sazumi_e >>> 25) | (sazumi_e << 7));
        const sazumi_ch = (sazumi_e & sazumi_f) ^ ((~sazumi_e) & sazumi_g);
        const sazumi_t1 = (sazumi_h + sazumi_S1 + sazumi_ch + sazumi_sha_k[sazumi_i] + sazumi_w[sazumi_i]) | 0;
        const sazumi_S0 = ((sazumi_a >>> 2) | (sazumi_a << 30)) ^ ((sazumi_a >>> 13) | (sazumi_a << 19)) ^ ((sazumi_a >>> 22) | (sazumi_a << 10));
        const sazumi_maj = (sazumi_a & sazumi_b) ^ (sazumi_a & sazumi_c) ^ (sazumi_b & sazumi_c);
        const sazumi_t2 = (sazumi_S0 + sazumi_maj) | 0;
        sazumi_h = sazumi_g;
        sazumi_g = sazumi_f;
        sazumi_f = sazumi_e;
        sazumi_e = (sazumi_d + sazumi_t1) | 0;
        sazumi_d = sazumi_c;
        sazumi_c = sazumi_b;
        sazumi_b = sazumi_a;
        sazumi_a = (sazumi_t1 + sazumi_t2) | 0;
      }

      sazumi_h0 = (sazumi_h0 + sazumi_a) | 0;
      sazumi_h1 = (sazumi_h1 + sazumi_b) | 0;
      sazumi_h2 = (sazumi_h2 + sazumi_c) | 0;
      sazumi_h3 = (sazumi_h3 + sazumi_d) | 0;
      sazumi_h4 = (sazumi_h4 + sazumi_e) | 0;
      sazumi_h5 = (sazumi_h5 + sazumi_f) | 0;
      sazumi_h6 = (sazumi_h6 + sazumi_g) | 0;
      sazumi_h7 = (sazumi_h7 + sazumi_h) | 0;
    }

    const sazumi_out = [sazumi_h0, sazumi_h1, sazumi_h2, sazumi_h3, sazumi_h4, sazumi_h5, sazumi_h6, sazumi_h7];
    let sazumi_hex = "";
    for (let sazumi_i = 0; sazumi_i < 8; sazumi_i++) {
      sazumi_hex += (sazumi_out[sazumi_i] >>> 0).toString(16).padStart(8, "0");
    }
    return sazumi_hex;
  }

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

  function sazumi_random_hex(sazumi_byte_count) {
    const sazumi_arr = new Uint8Array(sazumi_byte_count);
    if (sazumi_native.sazumi_crypto && sazumi_native.sazumi_crypto.getRandomValues) {
      sazumi_native.sazumi_crypto.getRandomValues(sazumi_arr);
    } else {
      for (let sazumi_i = 0; sazumi_i < sazumi_byte_count; sazumi_i++) {
        sazumi_arr[sazumi_i] = Math.floor(Math.random() * 256);
      }
    }
    let sazumi_res = "";
    for (let sazumi_i = 0; sazumi_i < sazumi_arr.length; sazumi_i++) {
      sazumi_res += sazumi_arr[sazumi_i].toString(16).padStart(2, "0");
    }
    return sazumi_res;
  }

  function sazumi_b64url_encode(sazumi_obj) {
    const sazumi_json = typeof sazumi_obj === "string" ? sazumi_obj : JSON.stringify(sazumi_obj);
    const sazumi_utf8 = encodeURIComponent(sazumi_json).replace(/%([0-9A-F]{2})/g, function (sazumi_match, sazumi_p) {
      return String.fromCharCode(parseInt(sazumi_p, 16));
    });
    return btoa(sazumi_utf8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  const sazumi_behavior = {
    sazumi_boot_ts: sazumi_native.sazumi_now(),
    sazumi_points: [],
    sazumi_intervals: [],
    sazumi_angles: [],
    sazumi_velocities: [],
    sazumi_touches: 0,
    sazumi_keys: 0,
    sazumi_scrolls: 0,
    sazumi_untrusted: 0,
    sazumi_last_ts: 0,
    sazumi_listeners_ready: false
  };

  function sazumi_start_telemetry() {
    if (sazumi_behavior.sazumi_listeners_ready || !sazumi_win.addEventListener) return;
    sazumi_behavior.sazumi_listeners_ready = true;

    const sazumi_on_move = function (sazumi_e) {
      if (!sazumi_e.isTrusted) {
        sazumi_behavior.sazumi_untrusted++;
        return;
      }
      const sazumi_t = sazumi_native.sazumi_now();
      const sazumi_dt = sazumi_t - sazumi_behavior.sazumi_last_ts;
      if (sazumi_dt < 6) return;

      const sazumi_x = typeof sazumi_e.clientX === "number"
        ? sazumi_e.clientX
        : (sazumi_e.touches && sazumi_e.touches[0] ? sazumi_e.touches[0].clientX : 0);
      const sazumi_y = typeof sazumi_e.clientY === "number"
        ? sazumi_e.clientY
        : (sazumi_e.touches && sazumi_e.touches[0] ? sazumi_e.touches[0].clientY : 0);

      const sazumi_len = sazumi_behavior.sazumi_points.length;
      if (sazumi_len > 0) {
        const sazumi_prev = sazumi_behavior.sazumi_points[sazumi_len - 1];
        const sazumi_dx = sazumi_x - sazumi_prev.sazumi_x;
        const sazumi_dy = sazumi_y - sazumi_prev.sazumi_y;
        const sazumi_dist = Math.hypot(sazumi_dx, sazumi_dy);
        if (sazumi_dist > 0.4) {
          sazumi_behavior.sazumi_intervals.push(sazumi_dt);
          sazumi_behavior.sazumi_velocities.push(sazumi_dist / Math.max(sazumi_dt, 1));
          const sazumi_ang = Math.atan2(sazumi_dy, sazumi_dx);
          sazumi_behavior.sazumi_angles.push(sazumi_ang);
          if (sazumi_behavior.sazumi_intervals.length > 48) {
            sazumi_behavior.sazumi_intervals.shift();
            sazumi_behavior.sazumi_velocities.shift();
            sazumi_behavior.sazumi_angles.shift();
          }
        }
      }
      sazumi_behavior.sazumi_points.push({ sazumi_x: sazumi_x, sazumi_y: sazumi_y, sazumi_t: sazumi_t });
      if (sazumi_behavior.sazumi_points.length > 48) sazumi_behavior.sazumi_points.shift();
      sazumi_behavior.sazumi_last_ts = sazumi_t;
    };

    sazumi_win.addEventListener("pointermove", sazumi_on_move, { passive: true, capture: true });
    sazumi_win.addEventListener("touchmove", sazumi_on_move, { passive: true, capture: true });
    sazumi_win.addEventListener("touchstart", function (sazumi_e) {
      if (sazumi_e.isTrusted) sazumi_behavior.sazumi_touches++;
      else sazumi_behavior.sazumi_untrusted++;
    }, { passive: true, capture: true });
    sazumi_win.addEventListener("wheel", function (sazumi_e) {
      if (sazumi_e.isTrusted) sazumi_behavior.sazumi_scrolls++;
    }, { passive: true, capture: true });
    sazumi_win.addEventListener("keydown", function (sazumi_e) {
      if (sazumi_e.isTrusted) sazumi_behavior.sazumi_keys++;
      else sazumi_behavior.sazumi_untrusted++;
    }, { passive: true, capture: true });
  }

  function sazumi_calc_variance(sazumi_arr) {
    if (!sazumi_arr || sazumi_arr.length < 2) return 0;
    let sazumi_sum = 0;
    for (let sazumi_i = 0; sazumi_i < sazumi_arr.length; sazumi_i++) sazumi_sum += sazumi_arr[sazumi_i];
    const sazumi_mean = sazumi_sum / sazumi_arr.length;
    let sazumi_sq = 0;
    for (let sazumi_i = 0; sazumi_i < sazumi_arr.length; sazumi_i++) {
      const sazumi_d = sazumi_arr[sazumi_i] - sazumi_mean;
      sazumi_sq += sazumi_d * sazumi_d;
    }
    return sazumi_sq / sazumi_arr.length;
  }

  function sazumi_check_native_fn(sazumi_fn) {
    if (typeof sazumi_fn !== "function") return false;
    try {
      const sazumi_src = sazumi_native.sazumi_fn_str.call(sazumi_fn);
      return /\[native code\]/.test(sazumi_src) && sazumi_src.length < 140;
    } catch (sazumi_err) {
      return false;
    }
  }

  function sazumi_audit_environment() {
    const sazumi_flags = [];
    let sazumi_risk = 0;

    if (!sazumi_check_native_fn(Function.prototype.toString)) {
      sazumi_flags.push("tampered_tostring");
      sazumi_risk += 65;
    }

    if (sazumi_nav.webdriver === true) {
      sazumi_flags.push("webdriver_active");
      sazumi_risk += 85;
    }

    try {
      const sazumi_nav_proto = sazumi_native.sazumi_proto(sazumi_nav);
      const sazumi_wd_desc = sazumi_nav_proto ? sazumi_native.sazumi_desc(sazumi_nav_proto, "webdriver") : null;
      if (sazumi_nav_proto && Object.prototype.hasOwnProperty.call(sazumi_nav, "webdriver")) {
        sazumi_flags.push("webdriver_instance_override");
        sazumi_risk += 55;
      }
      if (sazumi_wd_desc && sazumi_wd_desc.get && !sazumi_check_native_fn(sazumi_wd_desc.get)) {
        sazumi_flags.push("webdriver_getter_hooked");
        sazumi_risk += 70;
      }
    } catch (sazumi_err) {
      sazumi_risk += 15;
    }

    const sazumi_bot_globals = [
      "_phantom", "callPhantom", "__nightmare", "domAutomation",
      "domAutomationController", "__playwright", "__pw_manual",
      "_selenium", "__webdriver_script_fn", "Cypress", "__cypress"
    ];
    for (let sazumi_i = 0; sazumi_i < sazumi_bot_globals.length; sazumi_i++) {
      if (sazumi_bot_globals[sazumi_i] in sazumi_win) {
        sazumi_flags.push("automation_global");
        sazumi_risk += 90;
        break;
      }
    }

    if (sazumi_doc) {
      const sazumi_doc_props = [
        "__webdriver_evaluate", "__selenium_evaluate", "__webdriver_script_function",
        "__driver_evaluate", "__webdriver_unwrapped", "__selenium_unwrapped", "__fxdriver_evaluate"
      ];
      for (let sazumi_i = 0; sazumi_i < sazumi_doc_props.length; sazumi_i++) {
        if (sazumi_doc_props[sazumi_i] in sazumi_doc) {
          sazumi_flags.push("selenium_dom_hook");
          sazumi_risk += 90;
          break;
        }
      }
      try {
        const sazumi_w_keys = sazumi_native.sazumi_keys(sazumi_win);
        const sazumi_d_keys = sazumi_native.sazumi_keys(sazumi_doc);
        const sazumi_cdc_re = /^(\$cdc_|cdc_[a-zA-Z0-9]+_|\$wdc_)/;
        for (let sazumi_i = 0; sazumi_i < sazumi_d_keys.length; sazumi_i++) {
          if (sazumi_cdc_re.test(sazumi_d_keys[sazumi_i])) {
            sazumi_flags.push("chromedriver_cdc");
            sazumi_risk += 90;
            break;
          }
        }
        for (let sazumi_i = 0; sazumi_i < sazumi_w_keys.length; sazumi_i++) {
          if (sazumi_cdc_re.test(sazumi_w_keys[sazumi_i])) {
            sazumi_flags.push("chromedriver_win_cdc");
            sazumi_risk += 90;
            break;
          }
        }
      } catch (sazumi_err) {}
    }

    const sazumi_ua = String(sazumi_nav.userAgent || "");
    if (/HeadlessChrome|PhantomJS|SlimerJS|Puppeteer|Playwright|Selenium|Scrapy|python-requests|curl\/|wget\/|Go-http-client/i.test(sazumi_ua)) {
      sazumi_flags.push("headless_ua");
      sazumi_risk += 95;
    }

    const sazumi_is_mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(sazumi_ua) || (sazumi_nav.maxTouchPoints > 1);
    if (/Chrome\//.test(sazumi_ua) && !/Edg\/|OPR\/|CriOS|Mobile/.test(sazumi_ua) && !sazumi_is_mobile && !sazumi_win.chrome) {
      sazumi_flags.push("missing_chrome_runtime");
      sazumi_risk += 30;
    }

    if (sazumi_win.outerWidth === 0 && sazumi_win.outerHeight === 0) {
      sazumi_flags.push("zero_outer_viewport");
      sazumi_risk += 45;
    }

    if (!sazumi_nav.languages || sazumi_nav.languages.length === 0) {
      sazumi_flags.push("empty_languages");
      sazumi_risk += 25;
    }

    if (typeof HTMLCanvasElement !== "undefined" && !sazumi_check_native_fn(HTMLCanvasElement.prototype.toDataURL)) {
      sazumi_flags.push("canvas_hooked");
      sazumi_risk += 35;
    }

    if (sazumi_behavior.sazumi_untrusted > 0) {
      sazumi_flags.push("synthetic_events");
      sazumi_risk += 50;
    }

    return {
      sazumi_risk: Math.min(100, sazumi_risk),
      sazumi_flags: sazumi_flags,
      sazumi_is_mobile: sazumi_is_mobile
    };
  }

  function sazumi_attest_hardware() {
    const sazumi_parts = [];
    let sazumi_gpu_penalty = 0;
    let sazumi_gpu_label = "standard";

    try {
      if (sazumi_doc) {
        const sazumi_cv = sazumi_doc.createElement("canvas");
        sazumi_cv.width = 160;
        sazumi_cv.height = 44;
        const sazumi_ctx = sazumi_cv.getContext("2d");
        if (sazumi_ctx) {
          const sazumi_grad = sazumi_ctx.createLinearGradient(0, 0, 160, 44);
          sazumi_grad.addColorStop(0, "#30d158");
          sazumi_grad.addColorStop(0.5, "#0a84ff");
          sazumi_grad.addColorStop(1, "#5e5ce6");
          sazumi_ctx.fillStyle = sazumi_grad;
          sazumi_ctx.fillRect(2, 2, 156, 40);
          sazumi_ctx.globalCompositeOperation = "multiply";
          sazumi_ctx.fillStyle = "rgba(255,95,109,0.75)";
          sazumi_ctx.beginPath();
          sazumi_ctx.arc(54, 22, 16, 0, Math.PI * 2);
          sazumi_ctx.fill();
          sazumi_ctx.globalCompositeOperation = "source-over";
          sazumi_ctx.fillStyle = "#ffffff";
          sazumi_ctx.font = "600 13px system-ui, sans-serif";
          sazumi_ctx.fillText("SazumiShield:v1", 10, 27);
          sazumi_parts.push(sazumi_sha256_hex(sazumi_cv.toDataURL()).slice(0, 16));
        }

        const sazumi_gl_cv = sazumi_doc.createElement("canvas");
        const sazumi_gl = sazumi_gl_cv.getContext("webgl") || sazumi_gl_cv.getContext("experimental-webgl");
        if (sazumi_gl) {
          const sazumi_dbg = sazumi_gl.getExtension("WEBGL_debug_renderer_info");
          const sazumi_vendor = sazumi_dbg ? String(sazumi_gl.getParameter(sazumi_dbg.UNMASKED_VENDOR_WEBGL) || "") : "";
          const sazumi_renderer = sazumi_dbg ? String(sazumi_gl.getParameter(sazumi_dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
          sazumi_gpu_label = sazumi_renderer || sazumi_vendor || "webgl";
          if (/SwiftShader|llvmpipe|Software Rasterizer|Mesa OffScreen/i.test(sazumi_renderer)) {
            sazumi_gpu_penalty += 32;
          }
          sazumi_parts.push(sazumi_sha256_hex(sazumi_vendor + "|" + sazumi_renderer).slice(0, 16));
        } else {
          sazumi_gpu_penalty += 15;
          sazumi_parts.push("nogl");
        }
      }
    } catch (sazumi_err) {
      sazumi_parts.push("hw_err");
    }

    const sazumi_AudioCtx = sazumi_win.OfflineAudioContext || sazumi_win.webkitOfflineAudioContext;
    sazumi_parts.push(sazumi_AudioCtx ? "aud1" : "aud0");
    sazumi_parts.push(String(sazumi_nav.hardwareConcurrency || 0));
    sazumi_parts.push(String(sazumi_nav.deviceMemory || 0));
    sazumi_parts.push(String(sazumi_nav.maxTouchPoints || 0));
    sazumi_parts.push(String(sazumi_win.devicePixelRatio || 1));
    sazumi_parts.push(sazumi_win.screen ? sazumi_win.screen.width + "x" + sazumi_win.screen.height + "x" + sazumi_win.screen.colorDepth : "0");

    try {
      sazumi_parts.push(Intl.DateTimeFormat().resolvedOptions().timeZone || "utc");
    } catch (sazumi_err) {
      sazumi_parts.push("utc");
    }

    return {
      sazumi_fingerprint: sazumi_sha256_hex(sazumi_parts.join("::")).slice(0, 32),
      sazumi_gpu_penalty: sazumi_gpu_penalty,
      sazumi_gpu_label: sazumi_gpu_label
    };
  }

  function sazumi_evaluate_humanity(sazumi_sensitivity, sazumi_click_meta) {
    const sazumi_env = sazumi_audit_environment();
    const sazumi_hw = sazumi_attest_hardware();

    let sazumi_risk = sazumi_env.sazumi_risk + sazumi_hw.sazumi_gpu_penalty;
    const sazumi_vel_var = sazumi_calc_variance(sazumi_behavior.sazumi_velocities);
    const sazumi_ang_var = sazumi_calc_variance(sazumi_behavior.sazumi_angles);
    const sazumi_int_var = sazumi_calc_variance(sazumi_behavior.sazumi_intervals);

    const sazumi_has_natural_motion = (
      (sazumi_behavior.sazumi_points.length >= 4 && sazumi_vel_var > 0.0002 && sazumi_ang_var > 0.002) ||
      (sazumi_behavior.sazumi_touches >= 1) ||
      (sazumi_behavior.sazumi_scrolls >= 1)
    );

    if (sazumi_behavior.sazumi_points.length >= 10 && sazumi_ang_var === 0 && sazumi_int_var < 0.05) {
      sazumi_risk += 45;
      sazumi_env.sazumi_flags.push("linear_robotic_cursor");
    }

    if (sazumi_has_natural_motion && sazumi_risk < 40) {
      sazumi_risk = Math.max(0, sazumi_risk - 12);
    }

    if (sazumi_doc && sazumi_doc.visibilityState === "hidden") {
      sazumi_risk += 20;
    }

    if (sazumi_click_meta) {
      if (!sazumi_click_meta.sazumi_trusted) {
        sazumi_risk += 95;
        sazumi_env.sazumi_flags.push("untrusted_click");
      }
      if (sazumi_click_meta.sazumi_hold_ms > 0 && sazumi_click_meta.sazumi_hold_ms < 12 && !sazumi_click_meta.sazumi_keyboard) {
        sazumi_risk += 35;
        sazumi_env.sazumi_flags.push("zero_duration_click");
      }
      if (sazumi_click_meta.sazumi_trusted && sazumi_click_meta.sazumi_hold_ms >= 18 && sazumi_click_meta.sazumi_hold_ms <= 2800) {
        sazumi_risk = Math.max(0, sazumi_risk - 14);
      }
    }

    const sazumi_thresholds = {
      low: { sazumi_auto_max: 35, sazumi_block_min: 80 },
      balanced: { sazumi_auto_max: 24, sazumi_block_min: 70 },
      strict: { sazumi_auto_max: 12, sazumi_block_min: 55 },
      fortress: { sazumi_auto_max: -1, sazumi_block_min: 45 }
    };
    const sazumi_rule = sazumi_thresholds[sazumi_sensitivity] || sazumi_thresholds.balanced;

    const sazumi_trust_score = Math.max(0, Math.min(100, 100 - sazumi_risk));
    const sazumi_blocked = sazumi_risk >= sazumi_rule.sazumi_block_min;
    const sazumi_can_auto = !sazumi_blocked && (
      sazumi_risk <= sazumi_rule.sazumi_auto_max &&
      (sazumi_sensitivity !== "strict" || sazumi_has_natural_motion)
    );

    return {
      sazumi_risk: sazumi_risk,
      sazumi_trust_score: sazumi_trust_score,
      sazumi_blocked: sazumi_blocked,
      sazumi_can_auto: sazumi_can_auto,
      sazumi_has_motion: sazumi_has_natural_motion,
      sazumi_flags: sazumi_env.sazumi_flags,
      sazumi_fingerprint: sazumi_hw.sazumi_fingerprint,
      sazumi_is_mobile: sazumi_env.sazumi_is_mobile
    };
  }

  function sazumi_solve_pow(sazumi_seed, sazumi_difficulty) {
    const sazumi_target_bits = Math.max(8, Math.min(22, sazumi_difficulty | 0));
    const sazumi_t0 = sazumi_native.sazumi_now();

    return new Promise(function (sazumi_resolve) {
      let sazumi_used_worker = false;
      let sazumi_settled = false;

      function sazumi_finish(sazumi_res_obj) {
        if (sazumi_settled) return;
        sazumi_settled = true;
        sazumi_resolve(sazumi_res_obj);
      }

      if (sazumi_native.sazumi_worker && sazumi_native.sazumi_blob && sazumi_native.sazumi_url) {
        try {
          const sazumi_worker_src = [
            "const sazumi_sha_k = new Int32Array([" + Array.from(sazumi_sha_k).join(",") + "]);",
            sazumi_sha256_hex.toString(),
            sazumi_zero_bits.toString(),
            "self.onmessage = function(sazumi_ev) {",
            "  const sazumi_p = sazumi_ev.data.sazumi_seed;",
            "  const sazumi_d = sazumi_ev.data.sazumi_bits;",
            "  let sazumi_n = 0;",
            "  while (true) {",
            "    const sazumi_h = sazumi_sha256_hex(sazumi_p + ':' + sazumi_n);",
            "    const sazumi_zb = sazumi_zero_bits(sazumi_h);",
            "    if (sazumi_zb >= sazumi_d) {",
            "      self.postMessage({ sazumi_nonce: sazumi_n, sazumi_hash: sazumi_h, sazumi_bits: sazumi_zb });",
            "      break;",
            "    }",
            "    sazumi_n++;",
            "  }",
            "};"
          ].join("\n");

          const sazumi_blob_obj = new sazumi_native.sazumi_blob([sazumi_worker_src], { type: "application/javascript" });
          const sazumi_blob_url = sazumi_native.sazumi_url.createObjectURL(sazumi_blob_obj);
          const sazumi_wk = new sazumi_native.sazumi_worker(sazumi_blob_url);
          sazumi_used_worker = true;

          const sazumi_wk_guard = setTimeout(function () {
            if (!sazumi_settled) {
              try { sazumi_wk.terminate(); } catch (sazumi_e) {}
              try { sazumi_native.sazumi_url.revokeObjectURL(sazumi_blob_url); } catch (sazumi_e) {}
              sazumi_fallback_slice();
            }
          }, 1600);

          sazumi_wk.onmessage = function (sazumi_msg) {
            clearTimeout(sazumi_wk_guard);
            sazumi_wk.terminate();
            sazumi_native.sazumi_url.revokeObjectURL(sazumi_blob_url);
            sazumi_finish({
              sazumi_nonce: sazumi_msg.data.sazumi_nonce,
              sazumi_hash: sazumi_msg.data.sazumi_hash,
              sazumi_bits: sazumi_msg.data.sazumi_bits,
              sazumi_elapsed_ms: Math.round(sazumi_native.sazumi_now() - sazumi_t0),
              sazumi_thread: "worker"
            });
          };

          sazumi_wk.onerror = function () {
            clearTimeout(sazumi_wk_guard);
            sazumi_wk.terminate();
            sazumi_native.sazumi_url.revokeObjectURL(sazumi_blob_url);
            sazumi_fallback_slice();
          };

          sazumi_wk.postMessage({ sazumi_seed: sazumi_seed, sazumi_bits: sazumi_target_bits });
          return;
        } catch (sazumi_err) {
          sazumi_used_worker = false;
        }
      }

      if (!sazumi_used_worker) {
        sazumi_fallback_slice();
      }

      function sazumi_fallback_slice() {
        if (sazumi_settled) return;
        let sazumi_counter = 0;
        function sazumi_step() {
          if (sazumi_settled) return;
          const sazumi_slice_start = sazumi_native.sazumi_now();
          while (sazumi_native.sazumi_now() - sazumi_slice_start < 7) {
            const sazumi_digest = sazumi_sha256_hex(sazumi_seed + ":" + sazumi_counter);
            const sazumi_zb = sazumi_zero_bits(sazumi_digest);
            if (sazumi_zb >= sazumi_target_bits) {
              sazumi_finish({
                sazumi_nonce: sazumi_counter,
                sazumi_hash: sazumi_digest,
                sazumi_bits: sazumi_zb,
                sazumi_elapsed_ms: Math.round(sazumi_native.sazumi_now() - sazumi_t0),
                sazumi_thread: "raf"
              });
              return;
            }
            sazumi_counter++;
          }
          sazumi_native.sazumi_raf(sazumi_step);
        }
        sazumi_native.sazumi_raf(sazumi_step);
      }
    });
  }

  const sazumi_mem_bucket = [];

  function sazumi_check_rate_limit(sazumi_rate_cfg) {
    const sazumi_now_ms = sazumi_native.sazumi_date_now();
    const sazumi_win_ms = (sazumi_rate_cfg && sazumi_rate_cfg.sazumi_window_ms) || 60000;
    const sazumi_max = (sazumi_rate_cfg && sazumi_rate_cfg.sazumi_max_attempts) || 12;
    let sazumi_history = sazumi_mem_bucket.slice();

    try {
      const sazumi_raw = sazumi_win.sessionStorage && sazumi_win.sessionStorage.getItem("sazumi_rl_v1");
      if (sazumi_raw) {
        const sazumi_parsed = JSON.parse(sazumi_raw);
        if (Array.isArray(sazumi_parsed)) sazumi_history = sazumi_parsed;
      }
    } catch (sazumi_err) {}

    sazumi_history = sazumi_history.filter(function (sazumi_ts) {
      return sazumi_now_ms - sazumi_ts < sazumi_win_ms;
    });
    sazumi_history.push(sazumi_now_ms);

    sazumi_mem_bucket.length = 0;
    for (let sazumi_i = 0; sazumi_i < sazumi_history.length; sazumi_i++) {
      sazumi_mem_bucket.push(sazumi_history[sazumi_i]);
    }
    try {
      if (sazumi_win.sessionStorage) {
        sazumi_win.sessionStorage.setItem("sazumi_rl_v1", JSON.stringify(sazumi_history));
      }
    } catch (sazumi_err) {}

    return {
      sazumi_allowed: sazumi_history.length <= sazumi_max,
      sazumi_count: sazumi_history.length,
      sazumi_extra_bits: Math.min(5, Math.floor((sazumi_history.length - 1) / 3))
    };
  }

  function sazumi_detect_host_context() {
    const sazumi_host = (sazumi_win.location && sazumi_win.location.hostname) || "local.host";
    const sazumi_origin = (sazumi_win.location && sazumi_win.location.origin && sazumi_win.location.origin !== "null")
      ? sazumi_win.location.origin
      : "local://" + sazumi_host;

    let sazumi_theme = "dark";
    let sazumi_accent = "#30d158";

    if (sazumi_doc) {
      const sazumi_root_el = sazumi_doc.documentElement;
      const sazumi_body_el = sazumi_doc.body;
      const sazumi_dt = (sazumi_root_el.getAttribute("data-theme") || (sazumi_body_el && sazumi_body_el.getAttribute("data-theme")) || "").toLowerCase();

      if (sazumi_dt === "light" || sazumi_root_el.classList.contains("light") || (sazumi_body_el && sazumi_body_el.classList.contains("light"))) {
        sazumi_theme = "light";
      } else if (sazumi_dt === "dark" || sazumi_root_el.classList.contains("dark") || (sazumi_body_el && sazumi_body_el.classList.contains("dark"))) {
        sazumi_theme = "dark";
      } else {
        let sazumi_found_bg = false;
        const sazumi_els = [sazumi_body_el, sazumi_root_el];
        for (let sazumi_i = 0; sazumi_i < sazumi_els.length; sazumi_i++) {
          if (!sazumi_els[sazumi_i] || !sazumi_win.getComputedStyle) continue;
          const sazumi_bg = sazumi_win.getComputedStyle(sazumi_els[sazumi_i]).backgroundColor || "";
          const sazumi_m = sazumi_bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (sazumi_m && (sazumi_m[4] === undefined || parseFloat(sazumi_m[4]) > 0.15)) {
            const sazumi_lum = 0.2126 * Number(sazumi_m[1]) + 0.7152 * Number(sazumi_m[2]) + 0.0722 * Number(sazumi_m[3]);
            sazumi_theme = sazumi_lum > 148 ? "light" : "dark";
            sazumi_found_bg = true;
            break;
          }
        }
        if (!sazumi_found_bg && sazumi_win.matchMedia) {
          sazumi_theme = sazumi_win.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
        }
      }

      const sazumi_meta = sazumi_doc.querySelector('meta[name="theme-color"]');
      if (sazumi_meta && sazumi_meta.content && /^#([0-9a-f]{3,8})$/i.test(sazumi_meta.content.trim())) {
        sazumi_accent = sazumi_meta.content.trim();
      } else if (sazumi_win.getComputedStyle) {
        const sazumi_cs = sazumi_win.getComputedStyle(sazumi_root_el);
        const sazumi_vars = ["--sazumi-accent", "--accent", "--primary", "--brand-color"];
        for (let sazumi_i = 0; sazumi_i < sazumi_vars.length; sazumi_i++) {
          const sazumi_v = (sazumi_cs.getPropertyValue(sazumi_vars[sazumi_i]) || "").trim();
          if (/^#([0-9a-f]{3,8})$/i.test(sazumi_v) || /^rgb/i.test(sazumi_v)) {
            sazumi_accent = sazumi_v;
            break;
          }
        }
      }
    }

    return {
      sazumi_host: sazumi_host,
      sazumi_origin: sazumi_origin,
      sazumi_theme: sazumi_theme,
      sazumi_accent: sazumi_accent
    };
  }

  const sazumi_default_labels = {
    sazumi_checking: "Checking connection",
    sazumi_checking_sub: "Verifying browser integrity",
    sazumi_prompt: "Confirm you are human",
    sazumi_prompt_sub: "Select to continue",
    sazumi_hold_prompt: "Press and hold to confirm",
    sazumi_hold_sub: "Keep holding until complete",
    sazumi_verified: "Verification complete",
    sazumi_verified_sub: "Connection secured",
    sazumi_blocked: "Verification failed",
    sazumi_blocked_sub: "Automated request blocked",
    sazumi_rate_blocked: "Rate limit exceeded",
    sazumi_rate_sub: "Wait a moment before trying again",
    sazumi_expired: "Session expired",
    sazumi_expired_sub: "Select to verify again"
  };

  const sazumi_shadow_css = [
    ":host { display: block; width: 100%; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-font-smoothing: antialiased; box-sizing: border-box; }",
    "*, *::before, *::after { box-sizing: border-box; }",
    ".sazumi-surface { position: relative; border-radius: 34px 34px 0 0; background: rgba(24, 24, 26, 0.72); backdrop-filter: blur(28px) saturate(170%); -webkit-backdrop-filter: blur(28px) saturate(170%); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.22), inset 0 14px 28px rgba(255, 255, 255, 0.035); color: #f5f5f7; user-select: none; -webkit-user-select: none; overflow: hidden; -webkit-tap-highlight-color: transparent; transition: background 0.38s cubic-bezier(0.32, 0.72, 0, 1), box-shadow 0.38s cubic-bezier(0.32, 0.72, 0, 1), border-radius 0.42s cubic-bezier(0.32, 0.72, 0, 1), color 0.28s ease; }",
    ".sazumi-surface::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; background: linear-gradient(180deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.15) 16%, rgba(255, 255, 255, 0) 85%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; transition: background 0.38s cubic-bezier(0.32, 0.72, 0, 1); }",
    ".sazumi-surface.sazumi-done::before { background: linear-gradient(180deg, color-mix(in srgb, var(--sazumi-accent, #30d158) 38%, rgba(255, 255, 255, 0.34)) 0%, rgba(255, 255, 255, 0.14) 22%, rgba(255, 255, 255, 0) 85%); }",
    ".sazumi-surface.sazumi-light { background: rgba(255, 255, 255, 0.94); color: #111215; box-shadow: inset 0 1px 1px rgba(255, 255, 255, 1), inset 0 14px 28px rgba(15, 23, 42, 0.02); }",
    ".sazumi-surface.sazumi-light::before { background: linear-gradient(180deg, rgba(15, 23, 42, 0.17) 0%, rgba(15, 23, 42, 0.08) 26%, rgba(15, 23, 42, 0.03) 90%); }",
    ".sazumi-surface.sazumi-light.sazumi-done::before { background: linear-gradient(180deg, color-mix(in srgb, var(--sazumi-accent, #30d158) 36%, rgba(15, 23, 42, 0.18)) 0%, rgba(15, 23, 42, 0.08) 28%, rgba(15, 23, 42, 0.02) 90%); }",
    ".sazumi-surface.sazumi-variant-card { border-radius: 24px; }",
    ".sazumi-surface.sazumi-variant-sheet { border-radius: 34px 34px 0 0; }",
    ".sazumi-surface.sazumi-variant-pill { border-radius: 999px; }",
    ".sazumi-surface.sazumi-variant-compact { border-radius: 20px; width: fit-content; min-width: 248px; max-width: 100%; }",
    ".sazumi-gate-backdrop { position: fixed; inset: 0; z-index: 2147483645; display: flex; align-items: flex-end; justify-content: center; background: rgba(6, 7, 11, 0.52); backdrop-filter: blur(18px) saturate(150%); -webkit-backdrop-filter: blur(18px) saturate(150%); padding: 20px clamp(0px, 3vw, 24px) 0; animation: sazumi-backdrop-in 0.38s cubic-bezier(0.32, 0.72, 0, 1) forwards; }",
    ".sazumi-gate-backdrop.sazumi-light-bg { background: rgba(235, 238, 245, 0.64); }",
    ".sazumi-gate-card { width: 100%; max-width: min(540px, 100%); transform: translate3d(0, 0, 0); animation: sazumi-sheet-up 0.48s cubic-bezier(0.32, 0.72, 0, 1) forwards; }",
    ".sazumi-gate-backdrop.sazumi-closing { opacity: 0; transition: opacity 0.36s cubic-bezier(0.32, 0.72, 0, 1); pointer-events: none; }",
    ".sazumi-gate-backdrop.sazumi-closing .sazumi-gate-card { animation: none; transform: translate3d(0, 105%, 0); transition: transform 0.38s cubic-bezier(0.32, 0.72, 0, 1); }",
    ".sazumi-row { position: relative; z-index: 1; width: 100%; min-height: 62px; padding: 13px 18px; display: flex; align-items: center; justify-content: space-between; gap: 14px; }",
    ".sazumi-variant-pill .sazumi-row { padding: 12px 20px 12px 15px; }",
    ".sazumi-variant-compact .sazumi-row { min-height: 54px; padding: 10px 14px; gap: 11px; }",
    ".sazumi-variant-compact .sazumi-domain { display: none; }",
    ".sazumi-gate-card .sazumi-row { padding: 18px 22px calc(24px + env(safe-area-inset-bottom, 0px)); }",
    ".sazumi-handle { width: 36px; height: 4px; border-radius: 99px; background: currentColor; opacity: 0.18; margin: 10px auto -4px; }",
    ".sazumi-left { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }",
    ".sazumi-row.sazumi-can-act .sazumi-left { cursor: pointer; }",
    ".sazumi-orb { position: relative; width: 30px; height: 30px; flex-shrink: 0; border-radius: 9.5px; border: 1.5px solid rgba(255, 255, 255, 0.24); background: rgba(255, 255, 255, 0.045); display: grid; place-items: center; cursor: inherit; padding: 0; outline: none; color: inherit; transition: transform 0.34s cubic-bezier(0.32, 0.72, 0, 1), background-color 0.32s cubic-bezier(0.32, 0.72, 0, 1), border-color 0.32s cubic-bezier(0.32, 0.72, 0, 1), border-radius 0.42s cubic-bezier(0.32, 0.72, 0, 1); }",
    ".sazumi-light .sazumi-orb { border-color: rgba(15, 23, 42, 0.19); background: rgba(15, 23, 42, 0.035); }",
    ".sazumi-orb:focus-visible { border-color: var(--sazumi-accent, #30d158); }",
    ".sazumi-row.sazumi-can-act .sazumi-left:hover .sazumi-orb.sazumi-interactive, .sazumi-orb.sazumi-interactive:hover { border-color: color-mix(in srgb, var(--sazumi-accent, #30d158) 72%, currentColor); background: color-mix(in srgb, var(--sazumi-accent, #30d158) 10%, transparent); }",
    ".sazumi-orb.sazumi-pressing, .sazumi-orb.sazumi-interactive:active { transform: scale(0.89); transition-duration: 0.16s; }",
    ".sazumi-orb.sazumi-checking { border-radius: 50%; border-color: transparent; background: transparent; }",
    ".sazumi-orb.sazumi-verified { border-radius: 50%; border-color: var(--sazumi-accent, #30d158); background: var(--sazumi-accent, #30d158); animation: sazumi-spring-in 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards; }",
    ".sazumi-orb.sazumi-blocked { border-radius: 50%; border-color: rgba(255, 69, 58, 0.55); background: rgba(255, 69, 58, 0.14); }",
    ".sazumi-layer { grid-area: 1 / 1; display: grid; place-items: center; width: 100%; height: 100%; opacity: 0; transform: scale(0.62); pointer-events: none; transition: opacity 0.3s cubic-bezier(0.32, 0.72, 0, 1), transform 0.36s cubic-bezier(0.32, 0.72, 0, 1); }",
    ".sazumi-orb.sazumi-checking .sazumi-layer-spin { opacity: 1; transform: scale(1); }",
    ".sazumi-orb.sazumi-verified .sazumi-layer-chk { opacity: 1; transform: scale(1); }",
    ".sazumi-orb.sazumi-blocked .sazumi-layer-err { opacity: 1; transform: scale(1); }",
    ".sazumi-hold-ring { position: absolute; inset: -4px; width: 38px; height: 38px; pointer-events: none; transform: rotate(-90deg); opacity: 0; transition: opacity 0.24s ease; }",
    ".sazumi-orb.sazumi-interactive.sazumi-hold-enabled .sazumi-hold-ring { opacity: 1; }",
    ".sazumi-hold-ring circle { fill: none; stroke: var(--sazumi-accent, #30d158); stroke-width: 2.1; stroke-linecap: round; stroke-dasharray: 101; stroke-dashoffset: var(--sazumi-hold-off, 101); transition: stroke-dashoffset 0.05s linear; }",
    ".sazumi-spin-svg { width: 24px; height: 24px; animation: sazumi-spin 1.04s linear infinite; }",
    ".sazumi-spin-track { fill: none; stroke: currentColor; opacity: 0.13; stroke-width: 2.1; }",
    ".sazumi-spin-arc { fill: none; stroke: var(--sazumi-accent, #30d158); stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 66; stroke-dashoffset: 48; animation: sazumi-arc 1.38s cubic-bezier(0.4, 0, 0.2, 1) infinite; }",
    ".sazumi-chk-svg { width: 15.5px; height: 15.5px; stroke: #ffffff; stroke-width: 2.55; stroke-linecap: round; stroke-linejoin: round; fill: none; }",
    ".sazumi-chk-svg path { stroke-dasharray: 22; stroke-dashoffset: 22; transition: stroke-dashoffset 0.18s ease; }",
    ".sazumi-orb.sazumi-verified .sazumi-chk-svg path { stroke-dashoffset: 0; transition: stroke-dashoffset 0.38s 0.06s cubic-bezier(0.32, 0.72, 0, 1); }",
    ".sazumi-err-svg { width: 13.5px; height: 13.5px; stroke: #ff453a; stroke-width: 2.45; stroke-linecap: round; fill: none; }",
    ".sazumi-texts { display: flex; flex-direction: column; gap: 1.5px; min-width: 0; }",
    ".sazumi-texts.sazumi-text-shift { animation: sazumi-text-glide 0.36s cubic-bezier(0.32, 0.72, 0, 1) forwards; }",
    ".sazumi-title { font-size: 13.5px; font-weight: 600; letter-spacing: -0.014em; line-height: 1.24; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
    ".sazumi-sub { font-size: 11.2px; font-weight: 450; opacity: 0.56; letter-spacing: -0.004em; line-height: 1.24; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
    ".sazumi-brand { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 2.5px; flex-shrink: 0; padding-left: 13px; border-left: 1px solid rgba(255, 255, 255, 0.075); }",
    ".sazumi-light .sazumi-brand { border-left-color: rgba(15, 23, 42, 0.08); }",
    ".sazumi-brand-row { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.055em; text-transform: uppercase; opacity: 0.92; line-height: 1; }",
    ".sazumi-brand-avatar { width: 15px; height: 15px; border-radius: 4.5px; object-fit: cover; display: block; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22); }",
    ".sazumi-light .sazumi-brand-avatar { box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.14); }",
    ".sazumi-domain { font-size: 9.5px; font-weight: 500; opacity: 0.44; line-height: 1.15; max-width: 112px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
    ".sazumi-shake { animation: sazumi-shake-kf 0.4s cubic-bezier(0.32, 0.72, 0, 1); }",
    "@keyframes sazumi-spin { to { transform: rotate(360deg); } }",
    "@keyframes sazumi-arc { 0% { stroke-dashoffset: 54; } 50% { stroke-dashoffset: 18; } 100% { stroke-dashoffset: 54; } }",
    "@keyframes sazumi-spring-in { 0% { transform: scale(0.82); } 54% { transform: scale(1.06); } 100% { transform: scale(1); } }",
    "@keyframes sazumi-text-glide { 0% { opacity: 0; transform: translate3d(0, 4.5px, 0); } 100% { opacity: 1; transform: translate3d(0, 0, 0); } }",
    "@keyframes sazumi-backdrop-in { from { opacity: 0; } to { opacity: 1; } }",
    "@keyframes sazumi-sheet-up { from { transform: translate3d(0, 104%, 0); } to { transform: translate3d(0, 0, 0); } }",
    "@keyframes sazumi-shake-kf { 0%, 100% { transform: translate3d(0, 0, 0); } 20% { transform: translate3d(-4px, 0, 0); } 40% { transform: translate3d(4px, 0, 0); } 60% { transform: translate3d(-2.5px, 0, 0); } 80% { transform: translate3d(1.5px, 0, 0); } }",
    "@media (max-width: 480px) { .sazumi-row { min-height: 58px; padding: 12px 15px; gap: 10px; } .sazumi-variant-pill .sazumi-row { padding: 11px 17px 11px 13px; } .sazumi-left { gap: 10px; } .sazumi-orb { width: 28px; height: 28px; border-radius: 9px; } .sazumi-hold-ring { width: 36px; height: 36px; } .sazumi-gate-backdrop { padding: 12px 0 0; } .sazumi-gate-card { max-width: 100%; } .sazumi-gate-card .sazumi-row { padding: 16px 18px calc(22px + env(safe-area-inset-bottom, 0px)); } .sazumi-title { font-size: 13px; } .sazumi-sub { font-size: 10.8px; } .sazumi-brand { padding-left: 10px; } .sazumi-domain { max-width: 82px; } }",
    "@media (max-width: 350px) { .sazumi-domain { display: none; } }",
    "@media (prefers-reduced-motion: reduce) { .sazumi-texts.sazumi-text-shift, .sazumi-orb.sazumi-verified, .sazumi-gate-card { animation: none; } }"
  ].join("\n");

  const sazumi_defaults = {
    sazumi_sitekey: "sazumi_public_default",
    sazumi_mode: "managed",
    sazumi_theme: "auto",
    sazumi_variant: "sheet",
    sazumi_radius: null,
    sazumi_accent: "auto",
    sazumi_labels: null,
    sazumi_difficulty: 13,
    sazumi_sensitivity: "balanced",
    sazumi_hold_ms: 0,
    sazumi_ttl: 300,
    sazumi_auto_refresh: true,
    sazumi_persist_session: false,
    sazumi_anti_scrape: true,
    sazumi_protect_forms: true,
    sazumi_guard_selector: null,
    sazumi_input_name: "sazumi-captcha-response",
    sazumi_adapt_host: true,
    sazumi_challenge_url: null,
    sazumi_verify_url: null,
    sazumi_rate_limit: {
      sazumi_max_attempts: 14,
      sazumi_window_ms: 60000
    },
    sazumi_brand: {
      sazumi_name: "SAZUMI",
      sazumi_icon: "https://avatars.githubusercontent.com/u/75471215?v=4",
      sazumi_show: true
    },
    sazumi_on_verify: null,
    sazumi_on_error: null,
    sazumi_on_expire: null,
    sazumi_on_ready: null
  };

  const sazumi_instances = new Map();
  let sazumi_seq = 0;
  let sazumi_scrape_shield_active = false;

  function sazumi_activate_anti_scrape() {
    if (sazumi_scrape_shield_active || !sazumi_doc) return;
    sazumi_scrape_shield_active = true;
    const sazumi_probe = sazumi_audit_environment();
    if (sazumi_probe.sazumi_risk >= 85) {
      sazumi_doc.documentElement.setAttribute("data-sazumi-bot-locked", "1");
    }
    sazumi_doc.addEventListener("dragstart", function (sazumi_ev) {
      if (sazumi_ev.target && sazumi_ev.target.closest && sazumi_ev.target.closest("[data-sazumi-guarded]")) {
        sazumi_ev.preventDefault();
      }
    }, true);
  }

  function sazumi_merge_opts(sazumi_el, sazumi_user_opts) {
    const sazumi_cfg = Object.assign({}, sazumi_defaults, sazumi_user_opts || {});
    sazumi_cfg.sazumi_rate_limit = Object.assign({}, sazumi_defaults.sazumi_rate_limit, (sazumi_user_opts && sazumi_user_opts.sazumi_rate_limit) || {});
    sazumi_cfg.sazumi_brand = Object.assign({}, sazumi_defaults.sazumi_brand, (sazumi_user_opts && sazumi_user_opts.sazumi_brand) || {});

    if (sazumi_el && sazumi_el.dataset) {
      const sazumi_ds = sazumi_el.dataset;
      if (sazumi_ds.sitekey) sazumi_cfg.sazumi_sitekey = sazumi_ds.sitekey;
      if (sazumi_ds.mode) sazumi_cfg.sazumi_mode = sazumi_ds.mode;
      if (sazumi_ds.theme) sazumi_cfg.sazumi_theme = sazumi_ds.theme;
      if (sazumi_ds.variant) sazumi_cfg.sazumi_variant = sazumi_ds.variant;
      if (sazumi_ds.accent) sazumi_cfg.sazumi_accent = sazumi_ds.accent;
      if (sazumi_ds.sensitivity) sazumi_cfg.sazumi_sensitivity = sazumi_ds.sensitivity;
      if (sazumi_ds.difficulty) sazumi_cfg.sazumi_difficulty = parseInt(sazumi_ds.difficulty, 10) || 13;
      if (sazumi_ds.challengeUrl) sazumi_cfg.sazumi_challenge_url = sazumi_ds.challengeUrl;
      if (sazumi_ds.verifyUrl) sazumi_cfg.sazumi_verify_url = sazumi_ds.verifyUrl;
      if (sazumi_ds.guardSelector) sazumi_cfg.sazumi_guard_selector = sazumi_ds.guardSelector;
      if (sazumi_ds.callback && typeof sazumi_win[sazumi_ds.callback] === "function") {
        sazumi_cfg.sazumi_on_verify = sazumi_win[sazumi_ds.callback];
      }
    }
    return sazumi_cfg;
  }

  function sazumi_set_guarded_lock(sazumi_selector, sazumi_locked) {
    if (!sazumi_doc || !sazumi_selector) return;
    const sazumi_nodes = sazumi_doc.querySelectorAll(sazumi_selector);
    for (let sazumi_i = 0; sazumi_i < sazumi_nodes.length; sazumi_i++) {
      const sazumi_node = sazumi_nodes[sazumi_i];
      if (sazumi_locked) {
        sazumi_node.setAttribute("data-sazumi-guarded", "1");
        sazumi_node.style.filter = "blur(14px)";
        sazumi_node.style.pointerEvents = "none";
        sazumi_node.style.userSelect = "none";
        sazumi_node.style.transition = "filter 0.42s cubic-bezier(0.22, 1, 0.36, 1)";
      } else {
        sazumi_node.removeAttribute("data-sazumi-guarded");
        sazumi_node.style.filter = "";
        sazumi_node.style.pointerEvents = "";
        sazumi_node.style.userSelect = "";
      }
    }
  }

  function sazumi_render(sazumi_target, sazumi_options) {
    if (!sazumi_doc) return null;
    sazumi_start_telemetry();

    let sazumi_host_el = null;
    let sazumi_opts = sazumi_options || {};

    if (typeof sazumi_target === "string") {
      sazumi_host_el = sazumi_doc.querySelector(sazumi_target);
    } else if (sazumi_target && sazumi_target.nodeType === 1) {
      sazumi_host_el = sazumi_target;
    } else if (sazumi_target && typeof sazumi_target === "object") {
      sazumi_opts = sazumi_target;
    }

    const sazumi_cfg = sazumi_merge_opts(sazumi_host_el, sazumi_opts);
    const sazumi_is_gate = sazumi_cfg.sazumi_mode === "gate";
    const sazumi_is_invisible = sazumi_cfg.sazumi_mode === "invisible";

    if (!sazumi_host_el) {
      sazumi_host_el = sazumi_doc.createElement("div");
      sazumi_doc.body.appendChild(sazumi_host_el);
    }

    if (sazumi_cfg.sazumi_anti_scrape) {
      sazumi_activate_anti_scrape();
    }

    if (sazumi_cfg.sazumi_guard_selector) {
      sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, true);
    }

    const sazumi_id = "sazumi_w_" + (++sazumi_seq) + "_" + sazumi_random_hex(3);
    const sazumi_host_ctx = sazumi_detect_host_context();
    const sazumi_copy = Object.assign({}, sazumi_default_labels, sazumi_cfg.sazumi_labels || {});

    if (sazumi_is_gate || sazumi_is_invisible) {
      sazumi_host_el.setAttribute("data-sazumi-full", "1");
    }
    if (sazumi_is_invisible) {
      sazumi_host_el.style.display = "none";
    }

    let sazumi_hidden_input = null;
    const sazumi_parent_form = sazumi_host_el.closest ? sazumi_host_el.closest("form") : null;
    if (sazumi_parent_form) {
      sazumi_hidden_input = sazumi_parent_form.querySelector('input[name="' + sazumi_cfg.sazumi_input_name + '"]');
      if (!sazumi_hidden_input) {
        sazumi_hidden_input = sazumi_doc.createElement("input");
        sazumi_hidden_input.type = "hidden";
        sazumi_hidden_input.name = sazumi_cfg.sazumi_input_name;
        sazumi_parent_form.appendChild(sazumi_hidden_input);
      }
      if (sazumi_cfg.sazumi_protect_forms && !sazumi_parent_form.__sazumi_bound) {
        sazumi_parent_form.__sazumi_bound = true;
        sazumi_parent_form.addEventListener("submit", function (sazumi_ev) {
          if (!sazumi_hidden_input.value) {
            sazumi_ev.preventDefault();
            sazumi_pulse_shake();
          }
        });
      }
    }

    if (sazumi_host_el.__sazumi_active_id && sazumi_instances.has(sazumi_host_el.__sazumi_active_id)) {
      sazumi_instances.get(sazumi_host_el.__sazumi_active_id).sazumi_destroy();
    }

    const sazumi_mount_el = sazumi_doc.createElement("div");
    sazumi_mount_el.style.width = "100%";
    sazumi_host_el.appendChild(sazumi_mount_el);

    const sazumi_shadow = sazumi_mount_el.attachShadow({ mode: "closed" });
    const sazumi_style_el = sazumi_doc.createElement("style");
    sazumi_style_el.textContent = sazumi_shadow_css;
    sazumi_shadow.appendChild(sazumi_style_el);

    const sazumi_surface = sazumi_doc.createElement("div");
    const sazumi_resolved_theme = sazumi_cfg.sazumi_theme === "auto"
      ? (sazumi_cfg.sazumi_adapt_host ? sazumi_host_ctx.sazumi_theme : "dark")
      : sazumi_cfg.sazumi_theme;
    const sazumi_resolved_accent = sazumi_cfg.sazumi_accent === "auto"
      ? (sazumi_cfg.sazumi_adapt_host ? sazumi_host_ctx.sazumi_accent : "#30d158")
      : sazumi_cfg.sazumi_accent;

    sazumi_surface.className = "sazumi-surface sazumi-variant-" + sazumi_cfg.sazumi_variant + (sazumi_resolved_theme === "light" ? " sazumi-light" : "");
    sazumi_surface.style.setProperty("--sazumi-accent", sazumi_resolved_accent);
    if (sazumi_cfg.sazumi_radius) {
      sazumi_surface.style.borderRadius = sazumi_cfg.sazumi_radius;
    }

    let sazumi_backdrop = null;
    if (sazumi_is_gate) {
      sazumi_backdrop = sazumi_doc.createElement("div");
      sazumi_backdrop.className = "sazumi-gate-backdrop" + (sazumi_resolved_theme === "light" ? " sazumi-light-bg" : "");
      sazumi_surface.classList.add("sazumi-gate-card");
      const sazumi_handle = sazumi_doc.createElement("div");
      sazumi_handle.className = "sazumi-handle";
      sazumi_surface.appendChild(sazumi_handle);
      sazumi_backdrop.appendChild(sazumi_surface);
      sazumi_shadow.appendChild(sazumi_backdrop);
    } else {
      sazumi_shadow.appendChild(sazumi_surface);
    }

    const sazumi_row = sazumi_doc.createElement("div");
    sazumi_row.className = "sazumi-row";

    const sazumi_left = sazumi_doc.createElement("div");
    sazumi_left.className = "sazumi-left";

    const sazumi_orb = sazumi_doc.createElement("button");
    sazumi_orb.type = "button";
    sazumi_orb.className = "sazumi-orb sazumi-checking";
    sazumi_orb.setAttribute("aria-label", sazumi_copy.sazumi_prompt);
    sazumi_orb.innerHTML = [
      '<svg class="sazumi-hold-ring" viewBox="0 0 38 38"><circle cx="19" cy="19" r="16"></circle></svg>',
      '<span class="sazumi-layer sazumi-layer-spin"><svg class="sazumi-spin-svg" viewBox="0 0 28 28"><circle class="sazumi-spin-track" cx="14" cy="14" r="10.5"></circle><circle class="sazumi-spin-arc" cx="14" cy="14" r="10.5"></circle></svg></span>',
      '<span class="sazumi-layer sazumi-layer-chk"><svg class="sazumi-chk-svg" viewBox="0 0 24 24"><path d="M5.2 12.6l4.4 4.4L18.8 7.6"></path></svg></span>',
      '<span class="sazumi-layer sazumi-layer-err"><svg class="sazumi-err-svg" viewBox="0 0 24 24"><path d="M7.5 7.5l9 9M16.5 7.5l-9 9"></path></svg></span>'
    ].join("");

    const sazumi_texts = sazumi_doc.createElement("div");
    sazumi_texts.className = "sazumi-texts";
    const sazumi_title_el = sazumi_doc.createElement("div");
    sazumi_title_el.className = "sazumi-title";
    const sazumi_sub_el = sazumi_doc.createElement("div");
    sazumi_sub_el.className = "sazumi-sub";
    sazumi_texts.appendChild(sazumi_title_el);
    sazumi_texts.appendChild(sazumi_sub_el);

    sazumi_left.appendChild(sazumi_orb);
    sazumi_left.appendChild(sazumi_texts);
    sazumi_row.appendChild(sazumi_left);

    if (sazumi_cfg.sazumi_brand && sazumi_cfg.sazumi_brand.sazumi_show !== false) {
      const sazumi_brand_el = sazumi_doc.createElement("div");
      sazumi_brand_el.className = "sazumi-brand";
      const sazumi_b_row = sazumi_doc.createElement("div");
      sazumi_b_row.className = "sazumi-brand-row";
      const sazumi_b_img = sazumi_doc.createElement("img");
      sazumi_b_img.className = "sazumi-brand-avatar";
      sazumi_b_img.src = String(sazumi_cfg.sazumi_brand.sazumi_icon || "https://avatars.githubusercontent.com/u/75471215?v=4");
      sazumi_b_img.alt = String(sazumi_cfg.sazumi_brand.sazumi_name || "SAZUMI");
      sazumi_b_img.draggable = false;
      const sazumi_b_txt = sazumi_doc.createElement("span");
      sazumi_b_txt.textContent = String(sazumi_cfg.sazumi_brand.sazumi_name || "SAZUMI");
      sazumi_b_row.appendChild(sazumi_b_img);
      sazumi_b_row.appendChild(sazumi_b_txt);
      const sazumi_dom_el = sazumi_doc.createElement("div");
      sazumi_dom_el.className = "sazumi-domain";
      sazumi_dom_el.textContent = sazumi_host_ctx.sazumi_host;
      sazumi_brand_el.appendChild(sazumi_b_row);
      sazumi_brand_el.appendChild(sazumi_dom_el);
      sazumi_row.appendChild(sazumi_brand_el);
    }

    sazumi_surface.appendChild(sazumi_row);

    const sazumi_state = {
      sazumi_id: sazumi_id,
      sazumi_status: "idle",
      sazumi_token: null,
      sazumi_telemetry: null,
      sazumi_expire_timer: null,
      sazumi_down_ts: 0,
      sazumi_hold_raf: null,
      sazumi_challenge: null,
      sazumi_pow_result: null,
      sazumi_observer: null
    };

    if (sazumi_cfg.sazumi_theme === "auto" && sazumi_cfg.sazumi_adapt_host && typeof MutationObserver !== "undefined") {
      sazumi_state.sazumi_observer = new MutationObserver(function () {
        const sazumi_live_ctx = sazumi_detect_host_context();
        sazumi_apply_theme(sazumi_live_ctx.sazumi_theme);
      });
      sazumi_state.sazumi_observer.observe(sazumi_doc.documentElement, {
        attributes: true,
        attributeFilter: ["class", "data-theme", "style"]
      });
      if (sazumi_doc.body) {
        sazumi_state.sazumi_observer.observe(sazumi_doc.body, {
          attributes: true,
          attributeFilter: ["class", "data-theme", "style"]
        });
      }
    }

    function sazumi_apply_theme(sazumi_next_theme) {
      const sazumi_t = sazumi_next_theme === "auto" ? sazumi_detect_host_context().sazumi_theme : sazumi_next_theme;
      if (sazumi_t === "light") {
        sazumi_surface.classList.add("sazumi-light");
        if (sazumi_backdrop) sazumi_backdrop.classList.add("sazumi-light-bg");
      } else {
        sazumi_surface.classList.remove("sazumi-light");
        if (sazumi_backdrop) sazumi_backdrop.classList.remove("sazumi-light-bg");
      }
    }

    function sazumi_pulse_shake() {
      sazumi_surface.classList.remove("sazumi-shake");
      void sazumi_surface.offsetWidth;
      sazumi_surface.classList.add("sazumi-shake");
    }

    function sazumi_render_ui(sazumi_phase, sazumi_custom_title, sazumi_custom_sub) {
      const sazumi_prev_phase = sazumi_state.sazumi_status;
      sazumi_state.sazumi_status = sazumi_phase;
      sazumi_surface.classList.remove("sazumi-done");
      sazumi_row.classList.remove("sazumi-can-act");
      sazumi_orb.className = "sazumi-orb";
      sazumi_orb.style.setProperty("--sazumi-hold-off", "101");

      let sazumi_next_title = "";
      let sazumi_next_sub = "";

      if (sazumi_phase === "checking") {
        sazumi_orb.classList.add("sazumi-checking");
        sazumi_next_title = sazumi_custom_title || sazumi_copy.sazumi_checking;
        sazumi_next_sub = sazumi_custom_sub || sazumi_copy.sazumi_checking_sub;
      } else if (sazumi_phase === "interactive" || sazumi_phase === "expired") {
        sazumi_row.classList.add("sazumi-can-act");
        sazumi_orb.classList.add("sazumi-interactive");
        if (sazumi_cfg.sazumi_hold_ms > 0) {
          sazumi_orb.classList.add("sazumi-hold-enabled");
        }
        sazumi_next_title = sazumi_phase === "expired"
          ? sazumi_copy.sazumi_expired
          : (sazumi_cfg.sazumi_hold_ms > 0 ? sazumi_copy.sazumi_hold_prompt : sazumi_copy.sazumi_prompt);
        sazumi_next_sub = sazumi_phase === "expired"
          ? sazumi_copy.sazumi_expired_sub
          : (sazumi_cfg.sazumi_hold_ms > 0 ? sazumi_copy.sazumi_hold_sub : sazumi_copy.sazumi_prompt_sub);
      } else if (sazumi_phase === "verified") {
        sazumi_orb.classList.add("sazumi-verified");
        sazumi_next_title = sazumi_copy.sazumi_verified;
        sazumi_next_sub = sazumi_copy.sazumi_verified_sub;
        sazumi_surface.classList.add("sazumi-done");
      } else if (sazumi_phase === "blocked") {
        sazumi_orb.classList.add("sazumi-blocked");
        sazumi_next_title = sazumi_custom_title || sazumi_copy.sazumi_blocked;
        sazumi_next_sub = sazumi_custom_sub || sazumi_copy.sazumi_blocked_sub;
        sazumi_pulse_shake();
      }

      if (sazumi_prev_phase !== "idle" && sazumi_prev_phase !== sazumi_phase) {
        sazumi_texts.classList.remove("sazumi-text-shift");
        void sazumi_texts.offsetWidth;
        sazumi_texts.classList.add("sazumi-text-shift");
      }

      sazumi_title_el.textContent = sazumi_next_title;
      sazumi_sub_el.textContent = sazumi_next_sub;
    }

    async function sazumi_fetch_or_create_challenge(sazumi_extra_bits) {
      const sazumi_base_diff = Math.max(8, Math.min(22, (sazumi_cfg.sazumi_difficulty | 0) + (sazumi_extra_bits | 0)));
      if (sazumi_cfg.sazumi_challenge_url && typeof fetch === "function") {
        const sazumi_res = await fetch(sazumi_cfg.sazumi_challenge_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sazumi_sitekey: sazumi_cfg.sazumi_sitekey,
            sazumi_hostname: sazumi_host_ctx.sazumi_host
          })
        });
        if (!sazumi_res.ok) throw new Error("challenge_http_" + sazumi_res.status);
        return await sazumi_res.json();
      }
      const sazumi_iat = sazumi_native.sazumi_date_now();
      return {
        sazumi_nonce: sazumi_random_hex(16),
        sazumi_salt: sazumi_random_hex(12),
        sazumi_difficulty: sazumi_base_diff,
        sazumi_hostname: sazumi_host_ctx.sazumi_host,
        sazumi_iat: sazumi_iat,
        sazumi_exp: sazumi_iat + sazumi_cfg.sazumi_ttl * 1000,
        sazumi_signature: null
      };
    }

    async function sazumi_complete_verification(sazumi_eval, sazumi_pow, sazumi_chal) {
      const sazumi_payload = {
        sazumi_v: 1,
        sazumi_sitekey: sazumi_cfg.sazumi_sitekey,
        sazumi_hostname: sazumi_chal.sazumi_hostname || sazumi_host_ctx.sazumi_host,
        sazumi_nonce: sazumi_chal.sazumi_nonce,
        sazumi_salt: sazumi_chal.sazumi_salt,
        sazumi_difficulty: sazumi_chal.sazumi_difficulty,
        sazumi_iat: sazumi_chal.sazumi_iat,
        sazumi_exp: sazumi_chal.sazumi_exp,
        sazumi_signature: sazumi_chal.sazumi_signature || null,
        sazumi_counter: sazumi_pow.sazumi_nonce,
        sazumi_pow_hash: sazumi_pow.sazumi_hash,
        sazumi_pow_bits: sazumi_pow.sazumi_bits,
        sazumi_fp: sazumi_eval.sazumi_fingerprint,
        sazumi_trust: sazumi_eval.sazumi_trust_score
      };

      const sazumi_encoded = sazumi_b64url_encode(sazumi_payload);
      const sazumi_binding = sazumi_sha256_hex(sazumi_encoded + "." + sazumi_pow.sazumi_hash).slice(0, 32);
      const sazumi_token_str = "szm_v1." + sazumi_encoded + "." + sazumi_binding;

      if (sazumi_cfg.sazumi_verify_url && typeof fetch === "function") {
        try {
          const sazumi_vres = await fetch(sazumi_cfg.sazumi_verify_url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sazumi_token: sazumi_token_str })
          });
          const sazumi_vjson = await sazumi_vres.json();
          if (!sazumi_vjson || !sazumi_vjson.sazumi_success) {
            sazumi_fail_block("server_rejected");
            return;
          }
        } catch (sazumi_err) {
          sazumi_fail_block("verify_network_error");
          return;
        }
      }

      sazumi_state.sazumi_token = sazumi_token_str;
      sazumi_state.sazumi_telemetry = {
        sazumi_token: sazumi_token_str,
        sazumi_trust_score: sazumi_eval.sazumi_trust_score,
        sazumi_risk: sazumi_eval.sazumi_risk,
        sazumi_flags: sazumi_eval.sazumi_flags,
        sazumi_fingerprint: sazumi_eval.sazumi_fingerprint,
        sazumi_hostname: sazumi_host_ctx.sazumi_host,
        sazumi_pow_hash: sazumi_pow.sazumi_hash,
        sazumi_pow_nonce: sazumi_pow.sazumi_nonce,
        sazumi_pow_bits: sazumi_pow.sazumi_bits,
        sazumi_pow_ms: sazumi_pow.sazumi_elapsed_ms,
        sazumi_thread: sazumi_pow.sazumi_thread,
        sazumi_expires_at: sazumi_chal.sazumi_exp
      };

      if (sazumi_hidden_input) {
        sazumi_hidden_input.value = sazumi_token_str;
      }

      if (sazumi_cfg.sazumi_guard_selector) {
        sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, false);
      }

      if (sazumi_cfg.sazumi_persist_session && sazumi_win.sessionStorage) {
        try {
          sazumi_win.sessionStorage.setItem("sazumi_pass_" + sazumi_cfg.sazumi_sitekey, JSON.stringify({
            sazumi_token: sazumi_token_str,
            sazumi_exp: sazumi_chal.sazumi_exp
          }));
        } catch (sazumi_err) {}
      }

      sazumi_render_ui("verified");

      if (sazumi_is_gate && sazumi_backdrop) {
        setTimeout(function () {
          if (sazumi_backdrop) {
            sazumi_backdrop.classList.add("sazumi-closing");
            setTimeout(function () {
              if (sazumi_backdrop && sazumi_backdrop.parentNode) {
                sazumi_backdrop.style.display = "none";
              }
            }, 390);
          }
        }, 580);
      }

      clearTimeout(sazumi_state.sazumi_expire_timer);
      sazumi_state.sazumi_expire_timer = setTimeout(function () {
        sazumi_state.sazumi_token = null;
        if (sazumi_hidden_input) sazumi_hidden_input.value = "";
        if (typeof sazumi_cfg.sazumi_on_expire === "function") {
          sazumi_cfg.sazumi_on_expire(sazumi_id);
        }
        if (sazumi_cfg.sazumi_auto_refresh && !sazumi_is_gate) {
          sazumi_start_flow();
        } else {
          sazumi_render_ui("expired");
        }
      }, Math.max(10, sazumi_cfg.sazumi_ttl) * 1000);

      if (typeof sazumi_cfg.sazumi_on_verify === "function") {
        sazumi_cfg.sazumi_on_verify(sazumi_token_str, sazumi_state.sazumi_telemetry);
      }
    }

    function sazumi_fail_block(sazumi_reason, sazumi_t_override, sazumi_s_override) {
      sazumi_state.sazumi_token = null;
      if (sazumi_hidden_input) sazumi_hidden_input.value = "";
      sazumi_render_ui("blocked", sazumi_t_override, sazumi_s_override);
      if (typeof sazumi_cfg.sazumi_on_error === "function") {
        sazumi_cfg.sazumi_on_error({ sazumi_reason: sazumi_reason, sazumi_id: sazumi_id });
      }
    }

    async function sazumi_start_flow() {
      if (sazumi_cfg.sazumi_persist_session && sazumi_win.sessionStorage) {
        try {
          const sazumi_cached = JSON.parse(sazumi_win.sessionStorage.getItem("sazumi_pass_" + sazumi_cfg.sazumi_sitekey) || "null");
          if (sazumi_cached && sazumi_cached.sazumi_exp > sazumi_native.sazumi_date_now() + 5000) {
            sazumi_state.sazumi_token = sazumi_cached.sazumi_token;
            if (sazumi_hidden_input) sazumi_hidden_input.value = sazumi_cached.sazumi_token;
            if (sazumi_cfg.sazumi_guard_selector) sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, false);
            sazumi_render_ui("verified");
            if (sazumi_is_gate && sazumi_backdrop) sazumi_backdrop.style.display = "none";
            if (typeof sazumi_cfg.sazumi_on_verify === "function") {
              sazumi_cfg.sazumi_on_verify(sazumi_cached.sazumi_token, { sazumi_cached: true });
            }
            return;
          }
        } catch (sazumi_err) {}
      }

      const sazumi_rl = sazumi_check_rate_limit(sazumi_cfg.sazumi_rate_limit);
      if (!sazumi_rl.sazumi_allowed) {
        sazumi_fail_block("rate_limited", sazumi_copy.sazumi_rate_blocked, sazumi_copy.sazumi_rate_sub);
        return;
      }

      if (sazumi_cfg.sazumi_mode === "interactive") {
        sazumi_render_ui("interactive");
        return;
      }

      sazumi_render_ui("checking");
      const sazumi_t_start = sazumi_native.sazumi_now();

      try {
        const sazumi_eval = sazumi_evaluate_humanity(sazumi_cfg.sazumi_sensitivity, null);
        if (sazumi_eval.sazumi_blocked) {
          sazumi_fail_block("automation_detected");
          return;
        }

        const sazumi_adaptive_bits = sazumi_rl.sazumi_extra_bits + (sazumi_eval.sazumi_risk > 15 ? 2 : 0);
        const sazumi_chal = await sazumi_fetch_or_create_challenge(sazumi_adaptive_bits);
        const sazumi_seed = [
          sazumi_chal.sazumi_nonce,
          sazumi_chal.sazumi_salt,
          sazumi_chal.sazumi_hostname,
          sazumi_eval.sazumi_fingerprint
        ].join("|");

        const sazumi_pow = await sazumi_solve_pow(sazumi_seed, sazumi_chal.sazumi_difficulty);
        sazumi_state.sazumi_challenge = sazumi_chal;
        sazumi_state.sazumi_pow_result = sazumi_pow;

        const sazumi_wait_left = Math.max(0, 360 - (sazumi_native.sazumi_now() - sazumi_t_start));
        await new Promise(function (sazumi_r) { setTimeout(sazumi_r, sazumi_wait_left); });

        const sazumi_recheck = sazumi_evaluate_humanity(sazumi_cfg.sazumi_sensitivity, null);
        if (sazumi_recheck.sazumi_blocked) {
          sazumi_fail_block("automation_detected");
          return;
        }

        const sazumi_auto_pass = (
          sazumi_cfg.sazumi_mode === "non-interactive" ||
          sazumi_cfg.sazumi_mode === "invisible" ||
          (sazumi_cfg.sazumi_mode === "managed" && sazumi_recheck.sazumi_can_auto) ||
          (sazumi_cfg.sazumi_mode === "gate" && sazumi_recheck.sazumi_can_auto)
        );

        if (sazumi_auto_pass) {
          await sazumi_complete_verification(sazumi_recheck, sazumi_pow, sazumi_chal);
        } else {
          sazumi_render_ui("interactive");
        }
      } catch (sazumi_err) {
        sazumi_fail_block("challenge_error");
      }
    }

    async function sazumi_handle_user_trigger(sazumi_ev, sazumi_hold_duration, sazumi_is_kbd) {
      if (sazumi_state.sazumi_status !== "interactive" && sazumi_state.sazumi_status !== "expired") return;
      const sazumi_was_expired = sazumi_state.sazumi_status === "expired";

      if (!sazumi_ev || sazumi_ev.isTrusted !== true) {
        sazumi_fail_block("synthetic_click_blocked");
        return;
      }

      if (!sazumi_is_kbd && sazumi_ev.detail === 0 && !sazumi_ev.pointerType && sazumi_ev.clientX === 0 && sazumi_ev.clientY === 0) {
        sazumi_fail_block("programmatic_click_blocked");
        return;
      }

      sazumi_render_ui("checking");
      const sazumi_t0 = sazumi_native.sazumi_now();

      try {
        const sazumi_eval = sazumi_evaluate_humanity(sazumi_cfg.sazumi_sensitivity, {
          sazumi_trusted: sazumi_ev.isTrusted === true,
          sazumi_hold_ms: sazumi_hold_duration,
          sazumi_keyboard: Boolean(sazumi_is_kbd)
        });

        if (sazumi_eval.sazumi_blocked) {
          sazumi_fail_block("interactive_audit_failed");
          return;
        }

        const sazumi_chal = sazumi_state.sazumi_challenge && !sazumi_was_expired
          ? sazumi_state.sazumi_challenge
          : await sazumi_fetch_or_create_challenge(sazumi_eval.sazumi_risk > 20 ? 2 : 0);

        const sazumi_seed = [
          sazumi_chal.sazumi_nonce,
          sazumi_chal.sazumi_salt,
          sazumi_chal.sazumi_hostname,
          sazumi_eval.sazumi_fingerprint
        ].join("|");

        const sazumi_pow = sazumi_state.sazumi_pow_result && sazumi_state.sazumi_challenge === sazumi_chal
          ? sazumi_state.sazumi_pow_result
          : await sazumi_solve_pow(sazumi_seed, sazumi_chal.sazumi_difficulty);

        const sazumi_pad = Math.max(0, 260 - (sazumi_native.sazumi_now() - sazumi_t0));
        await new Promise(function (sazumi_r) { setTimeout(sazumi_r, sazumi_pad); });

        await sazumi_complete_verification(sazumi_eval, sazumi_pow, sazumi_chal);
      } catch (sazumi_err) {
        sazumi_fail_block("interactive_verify_error");
      }
    }

    function sazumi_cancel_press() {
      sazumi_orb.classList.remove("sazumi-pressing");
      if (sazumi_cfg.sazumi_hold_ms > 0 && sazumi_state.sazumi_down_ts) {
        sazumi_state.sazumi_down_ts = 0;
        sazumi_orb.style.setProperty("--sazumi-hold-off", "101");
      }
    }

    sazumi_left.addEventListener("pointerdown", function (sazumi_ev) {
      if (sazumi_state.sazumi_status !== "interactive" && sazumi_state.sazumi_status !== "expired") return;
      if (sazumi_ev.button && sazumi_ev.button !== 0) return;
      if (!sazumi_ev.isTrusted) {
        sazumi_fail_block("synthetic_pointerdown");
        return;
      }
      sazumi_state.sazumi_down_ts = sazumi_native.sazumi_now();
      sazumi_orb.classList.add("sazumi-pressing");

      if (sazumi_cfg.sazumi_hold_ms > 0) {
        const sazumi_req = sazumi_cfg.sazumi_hold_ms;
        const sazumi_tick = function () {
          if (!sazumi_state.sazumi_down_ts) return;
          const sazumi_elap = sazumi_native.sazumi_now() - sazumi_state.sazumi_down_ts;
          const sazumi_pct = Math.min(1, sazumi_elap / sazumi_req);
          sazumi_orb.style.setProperty("--sazumi-hold-off", String(Math.round(101 * (1 - sazumi_pct))));
          if (sazumi_pct >= 1) {
            sazumi_state.sazumi_down_ts = 0;
            sazumi_orb.classList.remove("sazumi-pressing");
            sazumi_handle_user_trigger(sazumi_ev, sazumi_elap, false);
          } else {
            sazumi_state.sazumi_hold_raf = sazumi_native.sazumi_raf(sazumi_tick);
          }
        };
        sazumi_state.sazumi_hold_raf = sazumi_native.sazumi_raf(sazumi_tick);
      }
    });

    sazumi_left.addEventListener("pointerup", function (sazumi_ev) {
      sazumi_orb.classList.remove("sazumi-pressing");
      if (sazumi_state.sazumi_status !== "interactive" && sazumi_state.sazumi_status !== "expired") return;
      if (sazumi_ev.button && sazumi_ev.button !== 0) return;
      if (!sazumi_ev.isTrusted) {
        sazumi_fail_block("synthetic_pointerup");
        return;
      }
      const sazumi_held = sazumi_state.sazumi_down_ts ? (sazumi_native.sazumi_now() - sazumi_state.sazumi_down_ts) : 0;
      sazumi_state.sazumi_down_ts = 0;
      if (sazumi_cfg.sazumi_hold_ms > 0) {
        sazumi_orb.style.setProperty("--sazumi-hold-off", "101");
        return;
      }
      sazumi_handle_user_trigger(sazumi_ev, sazumi_held, false);
    });

    sazumi_left.addEventListener("pointerleave", sazumi_cancel_press);
    sazumi_left.addEventListener("pointercancel", sazumi_cancel_press);

    sazumi_orb.addEventListener("click", function (sazumi_ev) {
      if (!sazumi_ev.isTrusted) {
        sazumi_ev.preventDefault();
        sazumi_fail_block("synthetic_dom_click");
      }
    });

    sazumi_orb.addEventListener("keydown", function (sazumi_ev) {
      if ((sazumi_ev.key === "Enter" || sazumi_ev.key === " ") && sazumi_cfg.sazumi_hold_ms === 0) {
        sazumi_ev.preventDefault();
        sazumi_handle_user_trigger(sazumi_ev, 65, true);
      }
    });

    const sazumi_ctrl = {
      sazumi_id: sazumi_id,
      sazumi_get_token: function () { return sazumi_state.sazumi_token; },
      sazumi_is_verified: function () { return Boolean(sazumi_state.sazumi_token); },
      sazumi_get_telemetry: function () { return sazumi_state.sazumi_telemetry; },
      sazumi_set_theme: function (sazumi_t) { sazumi_apply_theme(sazumi_t); },
      sazumi_set_accent: function (sazumi_c) { sazumi_surface.style.setProperty("--sazumi-accent", sazumi_c); },
      sazumi_reset: function () {
        clearTimeout(sazumi_state.sazumi_expire_timer);
        sazumi_state.sazumi_token = null;
        sazumi_state.sazumi_challenge = null;
        sazumi_state.sazumi_pow_result = null;
        if (sazumi_hidden_input) sazumi_hidden_input.value = "";
        if (sazumi_is_gate && sazumi_backdrop) {
          sazumi_backdrop.style.display = "flex";
          sazumi_backdrop.classList.remove("sazumi-closing");
        }
        if (sazumi_cfg.sazumi_guard_selector) {
          sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, true);
        }
        sazumi_start_flow();
      },
      sazumi_destroy: function () {
        clearTimeout(sazumi_state.sazumi_expire_timer);
        if (sazumi_state.sazumi_observer) sazumi_state.sazumi_observer.disconnect();
        if (sazumi_mount_el.parentNode) sazumi_mount_el.parentNode.removeChild(sazumi_mount_el);
        if (sazumi_host_el.__sazumi_active_id === sazumi_id) sazumi_host_el.__sazumi_active_id = null;
        sazumi_instances.delete(sazumi_id);
      }
    };

    sazumi_host_el.__sazumi_active_id = sazumi_id;
    sazumi_instances.set(sazumi_id, sazumi_ctrl);
    if (typeof sazumi_cfg.sazumi_on_ready === "function") {
      sazumi_cfg.sazumi_on_ready(sazumi_id);
    }

    sazumi_start_flow();
    return sazumi_id;
  }

  function sazumi_protect(sazumi_options) {
    const sazumi_gate_opts = Object.assign({
      sazumi_mode: "gate",
      sazumi_variant: "sheet",
      sazumi_persist_session: true,
      sazumi_anti_scrape: true
    }, sazumi_options || {});
    return sazumi_render(null, sazumi_gate_opts);
  }

  function sazumi_pick_instance(sazumi_widget_id) {
    if (sazumi_widget_id && sazumi_instances.has(sazumi_widget_id)) {
      return sazumi_instances.get(sazumi_widget_id);
    }
    const sazumi_first = sazumi_instances.values().next();
    return sazumi_first.done ? null : sazumi_first.value;
  }

  function sazumi_auto_mount() {
    if (!sazumi_doc) return;
    const sazumi_els = sazumi_doc.querySelectorAll("[data-sazumi-captcha], .sazumi-captcha, .scaptcha");
    for (let sazumi_i = 0; sazumi_i < sazumi_els.length; sazumi_i++) {
      if (!sazumi_els[sazumi_i].__sazumi_mounted) {
        sazumi_els[sazumi_i].__sazumi_mounted = true;
        sazumi_render(sazumi_els[sazumi_i]);
      }
    }
  }

  if (sazumi_doc) {
    sazumi_start_telemetry();
    if (sazumi_doc.readyState === "loading") {
      sazumi_doc.addEventListener("DOMContentLoaded", sazumi_auto_mount);
    } else {
      setTimeout(sazumi_auto_mount, 0);
    }
  }

  function sazumi_verify_token_local(sazumi_token_str, sazumi_expected_sitekey) {
    if (typeof sazumi_token_str !== "string") return { sazumi_valid: false, sazumi_error: "invalid_format" };
    const sazumi_parts = sazumi_token_str.split(".");
    if (sazumi_parts.length !== 3 || sazumi_parts[0] !== "szm_v1") {
      return { sazumi_valid: false, sazumi_error: "bad_prefix" };
    }
    try {
      const sazumi_b64 = sazumi_parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const sazumi_raw = decodeURIComponent(atob(sazumi_b64).split("").map(function (sazumi_c) {
        return "%" + ("00" + sazumi_c.charCodeAt(0).toString(16)).slice(-2);
      }).join(""));
      const sazumi_data = JSON.parse(sazumi_raw);
      if (sazumi_expected_sitekey && sazumi_data.sazumi_sitekey !== sazumi_expected_sitekey) {
        return { sazumi_valid: false, sazumi_error: "sitekey_mismatch" };
      }
      if (!sazumi_data.sazumi_exp || sazumi_native.sazumi_date_now() > sazumi_data.sazumi_exp) {
        return { sazumi_valid: false, sazumi_error: "token_expired" };
      }
      const sazumi_expected_bind = sazumi_sha256_hex(sazumi_parts[1] + "." + sazumi_data.sazumi_pow_hash).slice(0, 32);
      if (sazumi_expected_bind !== sazumi_parts[2]) {
        return { sazumi_valid: false, sazumi_error: "tampered_binding" };
      }
      const sazumi_seed = [
        sazumi_data.sazumi_nonce,
        sazumi_data.sazumi_salt,
        sazumi_data.sazumi_hostname,
        sazumi_data.sazumi_fp
      ].join("|");
      const sazumi_rehash = sazumi_sha256_hex(sazumi_seed + ":" + sazumi_data.sazumi_counter);
      if (sazumi_rehash !== sazumi_data.sazumi_pow_hash) {
        return { sazumi_valid: false, sazumi_error: "invalid_pow_solution" };
      }
      if (sazumi_zero_bits(sazumi_rehash) < (sazumi_data.sazumi_difficulty | 0)) {
        return { sazumi_valid: false, sazumi_error: "insufficient_difficulty" };
      }
      return { sazumi_valid: true, sazumi_payload: sazumi_data };
    } catch (sazumi_err) {
      return { sazumi_valid: false, sazumi_error: "malformed_payload" };
    }
  }

  return {
    sazumi_version: "1.0.0",
    sazumi_render: sazumi_render,
    sazumi_protect: sazumi_protect,
    sazumi_auto_mount: sazumi_auto_mount,
    sazumi_sha256: sazumi_sha256_hex,
    sazumi_verify_token_local: sazumi_verify_token_local,
    sazumi_get_token: function (sazumi_id) {
      const sazumi_inst = sazumi_pick_instance(sazumi_id);
      return sazumi_inst ? sazumi_inst.sazumi_get_token() : null;
    },
    sazumi_verify: function (sazumi_id) {
      const sazumi_inst = sazumi_pick_instance(sazumi_id);
      return sazumi_inst ? sazumi_inst.sazumi_is_verified() : false;
    },
    sazumi_get_telemetry: function (sazumi_id) {
      const sazumi_inst = sazumi_pick_instance(sazumi_id);
      return sazumi_inst ? sazumi_inst.sazumi_get_telemetry() : null;
    },
    sazumi_set_theme: function (sazumi_theme, sazumi_id) {
      if (sazumi_id) {
        const sazumi_inst = sazumi_pick_instance(sazumi_id);
        if (sazumi_inst) sazumi_inst.sazumi_set_theme(sazumi_theme);
      } else {
        sazumi_instances.forEach(function (sazumi_inst) {
          sazumi_inst.sazumi_set_theme(sazumi_theme);
        });
      }
    },
    sazumi_set_accent: function (sazumi_color, sazumi_id) {
      if (sazumi_id) {
        const sazumi_inst = sazumi_pick_instance(sazumi_id);
        if (sazumi_inst) sazumi_inst.sazumi_set_accent(sazumi_color);
      } else {
        sazumi_instances.forEach(function (sazumi_inst) {
          sazumi_inst.sazumi_set_accent(sazumi_color);
        });
      }
    },
    sazumi_reset: function (sazumi_id) {
      const sazumi_inst = sazumi_pick_instance(sazumi_id);
      if (sazumi_inst) sazumi_inst.sazumi_reset();
    },
    sazumi_destroy: function (sazumi_id) {
      const sazumi_inst = sazumi_pick_instance(sazumi_id);
      if (sazumi_inst) sazumi_inst.sazumi_destroy();
    }
  };
});

