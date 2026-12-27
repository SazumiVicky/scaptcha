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

  const sazumi_native = {
    sazumi_now: sazumi_win.performance && sazumi_win.performance.now
      ? sazumi_win.performance.now.bind(sazumi_win.performance)
      : Date.now.bind(Date),
    sazumi_date_now: Date.now.bind(Date),
    sazumi_worker: sazumi_win.Worker || null,
    sazumi_blob: sazumi_win.Blob || null,
    sazumi_url: sazumi_win.URL || sazumi_win.webkitURL || null,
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

  const sazumi_sha_iv = new Int32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);

  function sazumi_compress(sazumi_state, sazumi_w) {
    for (let sazumi_i = 16; sazumi_i < 64; sazumi_i++) {
      const sazumi_x15 = sazumi_w[sazumi_i - 15];
      const sazumi_x2 = sazumi_w[sazumi_i - 2];
      const sazumi_s0 = ((sazumi_x15 >>> 7) | (sazumi_x15 << 25)) ^ ((sazumi_x15 >>> 18) | (sazumi_x15 << 14)) ^ (sazumi_x15 >>> 3);
      const sazumi_s1 = ((sazumi_x2 >>> 17) | (sazumi_x2 << 15)) ^ ((sazumi_x2 >>> 19) | (sazumi_x2 << 13)) ^ (sazumi_x2 >>> 10);
      sazumi_w[sazumi_i] = (sazumi_w[sazumi_i - 16] + sazumi_s0 + sazumi_w[sazumi_i - 7] + sazumi_s1) | 0;
    }
    let sazumi_a = sazumi_state[0], sazumi_b = sazumi_state[1], sazumi_c = sazumi_state[2], sazumi_d = sazumi_state[3];
    let sazumi_e = sazumi_state[4], sazumi_f = sazumi_state[5], sazumi_g = sazumi_state[6], sazumi_h = sazumi_state[7];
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
    sazumi_state[0] += sazumi_a;
    sazumi_state[1] += sazumi_b;
    sazumi_state[2] += sazumi_c;
    sazumi_state[3] += sazumi_d;
    sazumi_state[4] += sazumi_e;
    sazumi_state[5] += sazumi_f;
    sazumi_state[6] += sazumi_g;
    sazumi_state[7] += sazumi_h;
  }

  function sazumi_sha256_hex(sazumi_input) {
    const sazumi_bytes = new TextEncoder().encode(sazumi_input);
    const sazumi_buf = new Uint8Array(((sazumi_bytes.length + 72) >> 6) << 6);
    const sazumi_view = new DataView(sazumi_buf.buffer);
    sazumi_buf.set(sazumi_bytes);
    sazumi_buf[sazumi_bytes.length] = 0x80;
    sazumi_view.setUint32(sazumi_buf.length - 8, Math.floor(sazumi_bytes.length / 536870912));
    sazumi_view.setUint32(sazumi_buf.length - 4, (sazumi_bytes.length * 8) >>> 0);
    const sazumi_state = sazumi_sha_iv.slice();
    const sazumi_w = new Int32Array(64);
    for (let sazumi_off = 0; sazumi_off < sazumi_buf.length; sazumi_off += 64) {
      for (let sazumi_i = 0; sazumi_i < 16; sazumi_i++) sazumi_w[sazumi_i] = sazumi_view.getInt32(sazumi_off + sazumi_i * 4);
      sazumi_compress(sazumi_state, sazumi_w);
    }
    return Array.from(sazumi_state, function (sazumi_word) { return (sazumi_word >>> 0).toString(16).padStart(8, "0"); }).join("");
  }

  function sazumi_pow_scan(sazumi_prefix, sazumi_bits, sazumi_from, sazumi_count) {
    const sazumi_w = new Int32Array(64);
    const sazumi_state = new Int32Array(8);
    for (let sazumi_n = sazumi_from; sazumi_n < sazumi_from + sazumi_count; sazumi_n++) {
      const sazumi_text = sazumi_prefix + sazumi_n;
      const sazumi_len = sazumi_text.length;
      sazumi_w.fill(0, 0, 16);
      for (let sazumi_i = 0; sazumi_i < sazumi_len; sazumi_i++) {
        sazumi_w[sazumi_i >> 2] |= sazumi_text.charCodeAt(sazumi_i) << (24 - (sazumi_i & 3) * 8);
      }
      sazumi_w[sazumi_len >> 2] |= 0x80 << (24 - (sazumi_len & 3) * 8);
      sazumi_w[15] = sazumi_len * 8;
      sazumi_state.set(sazumi_sha_iv);
      sazumi_compress(sazumi_state, sazumi_w);
      if (Math.clz32(sazumi_state[0]) >= sazumi_bits) return sazumi_n;
    }
    return -1;
  }

  function sazumi_random_hex(sazumi_byte_count) {
    return Array.from(sazumi_win.crypto.getRandomValues(new Uint8Array(sazumi_byte_count)), function (sazumi_byte) {
      return sazumi_byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function sazumi_run_worker(sazumi_source, sazumi_message, sazumi_signal) {
    return new Promise(function (sazumi_resolve, sazumi_reject) {
      const sazumi_url = sazumi_native.sazumi_url.createObjectURL(new sazumi_native.sazumi_blob([sazumi_source], { type: "application/javascript" }));
      let sazumi_wk = null;
      let sazumi_guard = null;
      const sazumi_end = function (sazumi_settle, sazumi_value) {
        clearTimeout(sazumi_guard);
        if (sazumi_wk) sazumi_wk.terminate();
        sazumi_native.sazumi_url.revokeObjectURL(sazumi_url);
        sazumi_signal.removeEventListener("abort", sazumi_abort);
        sazumi_settle(sazumi_value);
      };
      const sazumi_abort = function () { sazumi_end(sazumi_reject, new Error("sazumi_aborted")); };
      sazumi_signal.addEventListener("abort", sazumi_abort);
      sazumi_guard = setTimeout(function () { sazumi_end(sazumi_reject, new Error("sazumi_worker_silent")); }, 5000);
      try {
        sazumi_wk = new sazumi_native.sazumi_worker(sazumi_url);
        sazumi_wk.onmessage = function (sazumi_ev) {
          if (sazumi_ev.data === "sazumi_ready") clearTimeout(sazumi_guard);
          else sazumi_end(sazumi_resolve, sazumi_ev.data);
        };
        sazumi_wk.onerror = function () { sazumi_end(sazumi_reject, new Error("sazumi_worker_error")); };
        sazumi_wk.postMessage(sazumi_message);
      } catch (sazumi_err) {
        sazumi_end(sazumi_reject, sazumi_err);
      }
    });
  }

  function sazumi_solve_on_page(sazumi_prefix, sazumi_bits, sazumi_signal) {
    return new Promise(function (sazumi_resolve, sazumi_reject) {
      let sazumi_from = 0;
      (function sazumi_step() {
        if (sazumi_signal.aborted) {
          sazumi_reject(new Error("sazumi_aborted"));
          return;
        }
        const sazumi_until = sazumi_native.sazumi_now() + 12;
        while (sazumi_native.sazumi_now() < sazumi_until) {
          const sazumi_found = sazumi_pow_scan(sazumi_prefix, sazumi_bits, sazumi_from, 200);
          if (sazumi_found >= 0) {
            sazumi_resolve(sazumi_found);
            return;
          }
          sazumi_from += 200;
        }
        setTimeout(sazumi_step, 0);
      })();
    });
  }

  async function sazumi_solve_pow(sazumi_challenge, sazumi_signal) {
    const sazumi_prefix = "szm2:" + sazumi_challenge.sazumi_id + ":";
    const sazumi_bits = sazumi_challenge.sazumi_pow_bits;
    const sazumi_t0 = sazumi_native.sazumi_now();
    let sazumi_thread = "worker";
    let sazumi_nonce = -1;
    try {
      sazumi_nonce = await sazumi_run_worker([
        "const sazumi_sha_k = new Int32Array([" + Array.from(sazumi_sha_k).join(",") + "]);",
        "const sazumi_sha_iv = new Int32Array([" + Array.from(sazumi_sha_iv).join(",") + "]);",
        sazumi_compress.toString(),
        sazumi_pow_scan.toString(),
        "self.onmessage = function (sazumi_ev) {",
        "  self.postMessage('sazumi_ready');",
        "  self.postMessage(sazumi_pow_scan(sazumi_ev.data.sazumi_prefix, sazumi_ev.data.sazumi_bits, 0, 4294967295));",
        "};"
      ].join("\n"), { sazumi_prefix: sazumi_prefix, sazumi_bits: sazumi_bits }, sazumi_signal);
    } catch (sazumi_err) {
      if (sazumi_signal.aborted) throw sazumi_err;
      sazumi_thread = "page";
      sazumi_nonce = await sazumi_solve_on_page(sazumi_prefix, sazumi_bits, sazumi_signal);
    }
    return {
      sazumi_nonce: sazumi_nonce,
      sazumi_hash: sazumi_sha256_hex(sazumi_prefix + sazumi_nonce),
      sazumi_bits: sazumi_bits,
      sazumi_elapsed_ms: Math.round(sazumi_native.sazumi_now() - sazumi_t0),
      sazumi_thread: sazumi_thread
    };
  }

  function sazumi_with_probe(sazumi_work) {
    const sazumi_probe = sazumi_doc.createElement("div");
    sazumi_probe.style.cssText = "all:initial;position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none";
    sazumi_probe.setAttribute("aria-hidden", "true");
    const sazumi_root = sazumi_probe.attachShadow({ mode: "closed" });
    sazumi_doc.documentElement.appendChild(sazumi_probe);
    try {
      return sazumi_work(sazumi_root);
    } finally {
      sazumi_probe.remove();
    }
  }

  function sazumi_context_2d(sazumi_size) {
    const sazumi_canvas = sazumi_doc.createElement("canvas");
    sazumi_canvas.width = sazumi_size;
    sazumi_canvas.height = sazumi_size;
    return sazumi_canvas.getContext("2d", { willReadFrequently: true });
  }

  const sazumi_task_runners = {
    layout: function (sazumi_task) {
      return sazumi_with_probe(function (sazumi_root) {
        const sazumi_box = sazumi_doc.createElement("div");
        const sazumi_sizes = sazumi_task.sazumi_sizes;
        sazumi_box.style.cssText = "box-sizing:border-box;width:" + sazumi_task.sazumi_width + "px;gap:" + sazumi_task.sazumi_gap + "px;direction:" + (sazumi_task.sazumi_rtl ? "rtl" : "ltr") +
          (sazumi_task.sazumi_display === "grid"
            ? ";display:grid;grid-template-columns:" + sazumi_sizes.map(function (sazumi_size) { return "minmax(0," + sazumi_size + "fr)"; }).join(" ")
            : ";display:flex;align-items:flex-start;align-content:flex-start;flex-wrap:" + (sazumi_task.sazumi_display === "wrap" ? "wrap" : "nowrap"));
        for (let sazumi_i = 0; sazumi_i < sazumi_task.sazumi_total; sazumi_i++) {
          const sazumi_item = sazumi_doc.createElement("div");
          sazumi_item.style.cssText = "box-sizing:border-box;min-width:0;height:" + sazumi_task.sazumi_height + "px" +
            (sazumi_task.sazumi_display === "grid" ? "" : ";flex:" + (sazumi_task.sazumi_display === "wrap" ? "0 0 " + sazumi_sizes[sazumi_i] + "px" : sazumi_sizes[sazumi_i] + " 1 0px"));
          sazumi_box.appendChild(sazumi_item);
        }
        sazumi_root.appendChild(sazumi_box);
        const sazumi_origin = sazumi_box.getBoundingClientRect();
        return {
          sazumi_width: sazumi_origin.width,
          sazumi_items: Array.from(sazumi_box.children, function (sazumi_item) {
            const sazumi_rect = sazumi_item.getBoundingClientRect();
            return [sazumi_rect.left - sazumi_origin.left, sazumi_rect.top - sazumi_origin.top, sazumi_rect.width];
          })
        };
      });
    },
    text: function (sazumi_task) {
      const sazumi_ctx = sazumi_context_2d(8);
      const sazumi_measure = function (sazumi_text, sazumi_font) {
        sazumi_ctx.font = sazumi_font;
        return sazumi_ctx.measureText(sazumi_text).width;
      };
      return {
        sazumi_dom: sazumi_with_probe(function (sazumi_root) {
          return sazumi_task.sazumi_mono.map(function (sazumi_line) {
            const sazumi_span = sazumi_doc.createElement("span");
            sazumi_span.style.cssText = "position:absolute;white-space:pre;-webkit-text-size-adjust:none;text-size-adjust:none;font:" + sazumi_line.sazumi_size + "px monospace";
            sazumi_span.textContent = sazumi_line.sazumi_text;
            sazumi_root.appendChild(sazumi_span);
            return sazumi_span.getBoundingClientRect().width;
          });
        }),
        sazumi_canvas: sazumi_task.sazumi_mono.map(function (sazumi_line) { return sazumi_measure(sazumi_line.sazumi_text, sazumi_line.sazumi_size + "px monospace"); }),
        sazumi_sans: [sazumi_task.sazumi_sans.sazumi_narrow, sazumi_task.sazumi_sans.sazumi_wide].map(function (sazumi_text) {
          return sazumi_measure(sazumi_text, sazumi_task.sazumi_sans.sazumi_size + "px sans-serif");
        })
      };
    },
    canvas: function (sazumi_task) {
      const sazumi_ctx = sazumi_context_2d(sazumi_task.sazumi_size);
      sazumi_ctx.fillStyle = "rgb(" + sazumi_task.sazumi_base.join(",") + ")";
      sazumi_ctx.fillRect(0, 0, sazumi_task.sazumi_size, sazumi_task.sazumi_size);
      sazumi_task.sazumi_rects.forEach(function (sazumi_rect) {
        sazumi_ctx.globalCompositeOperation = sazumi_rect.sazumi_mode;
        sazumi_ctx.fillStyle = "rgb(" + sazumi_rect.sazumi_color.join(",") + ")";
        sazumi_ctx.fillRect.apply(sazumi_ctx, sazumi_rect.sazumi_box);
      });
      return {
        sazumi_pixels: sazumi_task.sazumi_points.map(function (sazumi_point) {
          return Array.from(sazumi_ctx.getImageData(sazumi_point[0], sazumi_point[1], 1, 1).data.slice(0, 3));
        })
      };
    },
    loop: async function (sazumi_task) {
      const sazumi_order = [];
      await new Promise(function (sazumi_resolve) {
        sazumi_task.sazumi_steps.forEach(function (sazumi_step, sazumi_i) {
          const sazumi_mark = function () { sazumi_order.push(sazumi_i); };
          if (sazumi_step === "sync") sazumi_mark();
          else if (sazumi_step === "micro") Promise.resolve().then(sazumi_mark);
          else if (sazumi_step === "nested") Promise.resolve().then(function () { Promise.resolve().then(sazumi_mark); });
          else setTimeout(sazumi_mark, 0);
        });
        setTimeout(sazumi_resolve, 0);
      });
      const sazumi_waits = [];
      for (const sazumi_delay of sazumi_task.sazumi_delays) {
        const sazumi_from = sazumi_native.sazumi_now();
        await new Promise(function (sazumi_resolve) { setTimeout(sazumi_resolve, sazumi_delay); });
        sazumi_waits.push(sazumi_native.sazumi_now() - sazumi_from);
      }
      return { sazumi_order: sazumi_order, sazumi_waits: sazumi_waits };
    },
    worker: function (sazumi_task, sazumi_signal) {
      return sazumi_run_worker([
        "self.onmessage = function (sazumi_ev) {",
        "  const sazumi_task = sazumi_ev.data;",
        "  let sazumi_x = sazumi_task.sazumi_seed | 0;",
        "  for (let sazumi_i = 0; sazumi_i < sazumi_task.sazumi_rounds; sazumi_i++) {",
        "    sazumi_x = (Math.imul(sazumi_x ^ (sazumi_x >>> 15), sazumi_task.sazumi_factor) + sazumi_i) | 0;",
        "  }",
        "  self.postMessage({ sazumi_value: sazumi_x >>> 0, sazumi_agent: String(self.navigator.userAgent).slice(0, 512) });",
        "};"
      ].join("\n"), sazumi_task, sazumi_signal);
    }
  };

  async function sazumi_run_tasks(sazumi_tasks, sazumi_signal) {
    const sazumi_results = [];
    for (const sazumi_task of sazumi_tasks) {
      try {
        sazumi_results.push(await sazumi_task_runners[sazumi_task.sazumi_kind](sazumi_task, sazumi_signal));
      } catch (sazumi_err) {
        if (sazumi_signal.aborted) throw sazumi_err;
        sazumi_results.push(null);
      }
    }
    return sazumi_results;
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
    const sazumi_allowed = sazumi_history.length < sazumi_max;
    const sazumi_retry_at = sazumi_allowed ? 0 : sazumi_history[sazumi_history.length - sazumi_max] + sazumi_win_ms;
    if (sazumi_allowed) sazumi_history.push(sazumi_now_ms);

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
      sazumi_allowed: sazumi_allowed,
      sazumi_retry_at: sazumi_retry_at
    };
  }

  function sazumi_detect_host_context() {
    const sazumi_host = (sazumi_win.location && sazumi_win.location.hostname) || "local.host";
    let sazumi_theme = "dark";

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
    }

    return {
      sazumi_host: sazumi_host,
      sazumi_theme: sazumi_theme
    };
  }

  const sazumi_default_labels = {
    sazumi_checking: "Verifying",
    sazumi_prompt: "I am human",
    sazumi_hold_prompt: "Press and hold",
    sazumi_verified: "Verified",
    sazumi_blocked: "Not verified",
    sazumi_offline: "Connection lost",
    sazumi_rate_blocked: "Too many attempts",
    sazumi_puzzle: "Complete the puzzle",
    sazumi_puzzle_wrong: "Not quite, try again"
  };

  const sazumi_offline_reasons = ["challenge_error", "verify_network_error"];

  const sazumi_activity_events = ["pointermove", "pointerdown", "keydown", "touchstart"];

  const sazumi_shadow_css = [
    ":host { all: initial; display: block; width: 100%; }",
    ".sazumi-widget, .sazumi-gate { --sazumi-surface: #ffffff; --sazumi-hover: #fafafb; --sazumi-line: #dcdee4; --sazumi-line-strong: #9a9eaa; --sazumi-track: #dfe1e7; --sazumi-edge: #858a96; --sazumi-well: #f5f6f8; --sazumi-text: #15161a; --sazumi-muted: #5c606b; --sazumi-soft: #34373f; --sazumi-foot: #e9ebf0; --sazumi-ok: #16914a; --sazumi-on-ok: #ffffff; --sazumi-danger: #c8302f; --sazumi-card: #ffffff; --sazumi-backdrop: rgba(230, 232, 238, 0.62); }",
    ".sazumi-dark { --sazumi-surface: #15161a; --sazumi-hover: #1a1b20; --sazumi-line: #303239; --sazumi-line-strong: #5a5e69; --sazumi-track: #3a3d46; --sazumi-edge: #8a8f9b; --sazumi-well: #1f2126; --sazumi-text: #f4f4f6; --sazumi-muted: #a9adb7; --sazumi-soft: #d3d6dd; --sazumi-foot: #2a2c33; --sazumi-ok: #30d158; --sazumi-on-ok: #07210f; --sazumi-danger: #ff8078; --sazumi-card: #1b1c20; --sazumi-backdrop: rgba(11, 12, 14, 0.66); }",
    ".sazumi-widget, .sazumi-widget * { box-sizing: border-box; }",
    ".sazumi-widget { display: block; width: 100%; max-width: 400px; margin: 0; padding: 0; overflow: hidden; border: 1px solid var(--sazumi-line); border-radius: 18px; background: var(--sazumi-surface); color: var(--sazumi-text); font-family: \"Plus Jakarta Sans\", system-ui, sans-serif; text-align: left; cursor: default; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; transition: border-color 160ms, background-color 160ms; }",
    ".sazumi-widget:focus-visible { outline: 2px solid var(--sazumi-text); outline-offset: 2px; }",
    ".sazumi-widget[data-live=\"1\"] { cursor: pointer; }",
    ".sazumi-row { display: flex; align-items: center; gap: 14px; min-height: 50px; padding: 11px 18px; }",
    ".sazumi-box { flex: 0 0 auto; width: 26px; height: 26px; overflow: visible; }",
    ".sazumi-box * { transform-box: fill-box; transform-origin: 50% 50%; }",
    ".sazumi-press { transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-pressing .sazumi-press { transform: scale(0.88); }",
    ".sazumi-track { fill: transparent; stroke: var(--sazumi-track); stroke-width: 1.6; }",
    ".sazumi-ring { fill: none; stroke: var(--sazumi-text); stroke-width: 1.6; stroke-dasharray: 100 0; transition: stroke-dasharray 320ms cubic-bezier(0.3, 0.7, 0.2, 1), stroke 160ms; }",
    ".sazumi-ghost, .sazumi-check { fill: none; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }",
    ".sazumi-ghost { stroke: var(--sazumi-text); opacity: 0; transition: opacity 160ms; }",
    ".sazumi-fill { fill: var(--sazumi-ok); display: none; }",
    ".sazumi-check { stroke: var(--sazumi-on-ok); stroke-dasharray: 20; display: none; }",
    ".sazumi-alert { fill: none; stroke: var(--sazumi-danger); stroke-width: 2; stroke-linecap: round; display: none; }",
    ".sazumi-title-wrap { flex: 1 1 auto; min-width: 0; }",
    ".sazumi-title { display: block; font-size: 15px; line-height: 1.35; font-weight: 600; word-spacing: 0.06em; }",
    ".sazumi-title.sazumi-enter { animation: sazumi-enter 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-seconds { display: none; flex: 0 0 auto; font-size: 13px; line-height: 1.35; font-weight: 600; color: var(--sazumi-muted); font-variant-numeric: tabular-nums; }",
    ".sazumi-retry { display: none; flex: 0 0 auto; width: 20px; height: 20px; fill: none; stroke: var(--sazumi-text); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }",
    ".sazumi-foot { position: relative; display: block; min-height: 26px; }",
    ".sazumi-curve { position: absolute; left: 0; top: 0; width: 276px; height: 100%; fill: var(--sazumi-foot); }",
    ".sazumi-curve-tight { display: none; width: 100%; }",
    ".sazumi-powered { position: relative; display: block; padding: 5px 18px; font-size: 11px; line-height: 16px; font-weight: 500; letter-spacing: -0.012em; color: var(--sazumi-muted); }",
    ".sazumi-powered span { white-space: nowrap; }",
    ".sazumi-powered .sazumi-company { font-weight: 600; color: var(--sazumi-soft); }",
    ".sazumi-widget[data-phase=\"idle\"] .sazumi-ring { stroke: var(--sazumi-edge); }",
    ".sazumi-widget[data-phase=\"idle\"] .sazumi-track, .sazumi-widget[data-phase=\"hold\"] .sazumi-track { fill: var(--sazumi-well); }",
    ".sazumi-widget[data-phase=\"hold\"]:not(.sazumi-holding) .sazumi-track { stroke: var(--sazumi-edge); }",
    ".sazumi-widget[data-phase=\"hold\"] .sazumi-ring { stroke-dasharray: 0 100; }",
    ".sazumi-holding .sazumi-ring { stroke-linecap: round; }",
    ".sazumi-widget[data-phase=\"checking\"] .sazumi-ring { stroke-dasharray: 26 100; stroke-linecap: round; animation: sazumi-run 1000ms linear infinite; }",
    ".sazumi-widget[data-phase=\"verified\"] .sazumi-ring { stroke: var(--sazumi-ok); }",
    ".sazumi-widget[data-phase=\"verified\"] .sazumi-fill { display: block; animation: sazumi-fill 280ms cubic-bezier(0.2, 0.9, 0.3, 1) both; }",
    ".sazumi-widget[data-phase=\"verified\"] .sazumi-check { display: block; animation: sazumi-check 300ms 140ms cubic-bezier(0.4, 0, 0.2, 1) both; }",
    ".sazumi-widget[data-phase=\"failed\"] .sazumi-ring, .sazumi-widget[data-phase=\"offline\"] .sazumi-ring { stroke: var(--sazumi-danger); }",
    ".sazumi-widget[data-phase=\"failed\"] .sazumi-alert, .sazumi-widget[data-phase=\"offline\"] .sazumi-alert, .sazumi-widget[data-phase=\"failed\"] .sazumi-retry, .sazumi-widget[data-phase=\"offline\"] .sazumi-retry, .sazumi-widget[data-phase=\"wait\"] .sazumi-retry, .sazumi-widget[data-phase=\"wait\"] .sazumi-seconds { display: block; }",
    ".sazumi-widget[data-phase=\"failed\"] .sazumi-nudge, .sazumi-widget[data-phase=\"offline\"] .sazumi-nudge { animation: sazumi-nudge 300ms ease-out; }",
    ".sazumi-widget[data-phase=\"wait\"] .sazumi-retry { stroke: var(--sazumi-muted); }",
    ".sazumi-widget[data-phase=\"wait\"] .sazumi-ring { stroke-linecap: round; }",
    "@media (hover: hover) { .sazumi-widget[data-live=\"1\"]:hover { border-color: var(--sazumi-line-strong); background: var(--sazumi-hover); } .sazumi-widget[data-phase=\"idle\"]:hover .sazumi-ring { stroke: var(--sazumi-text); } .sazumi-widget[data-phase=\"idle\"]:hover .sazumi-ghost { opacity: 0.3; } }",
    ".sazumi-narrow { border-radius: 16px; }",
    ".sazumi-narrow .sazumi-row { gap: 10px; min-height: 46px; padding: 10px 12px; }",
    ".sazumi-narrow .sazumi-box { width: 22px; height: 22px; }",
    ".sazumi-narrow .sazumi-title { font-size: 14px; }",
    ".sazumi-narrow .sazumi-retry { width: 18px; height: 18px; }",
    ".sazumi-narrow[data-phase=\"wait\"] .sazumi-retry { display: none; }",
    ".sazumi-narrow .sazumi-curve-wide { width: 270px; }",
    ".sazumi-narrow .sazumi-powered { padding: 5px 12px; }",
    ".sazumi-tight .sazumi-curve-wide { display: none; }",
    ".sazumi-tight .sazumi-curve-tight { display: block; }",
    ".sazumi-tight .sazumi-powered { padding: 9px 8px 5px; text-align: center; }",
    ".sazumi-tiny .sazumi-row { gap: 8px; }",
    ".sazumi-tiny .sazumi-powered { font-size: 10.5px; }",
    ".sazumi-gate { position: fixed; inset: 0; z-index: 2147483645; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--sazumi-backdrop); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); color: var(--sazumi-text); font-family: \"Plus Jakarta Sans\", system-ui, sans-serif; outline: none; animation: sazumi-fade 240ms ease-out; transition: opacity 240ms ease-out; }",
    ".sazumi-gate.sazumi-closing { opacity: 0; }",
    ".sazumi-gate-card { width: 100%; max-width: 432px; box-sizing: border-box; padding: 28px 24px 24px; border: 1px solid var(--sazumi-line); border-radius: 24px; background: var(--sazumi-card); animation: sazumi-rise 320ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-gate-title { margin: 0; font-size: 20px; line-height: 1.3; font-weight: 600; letter-spacing: -0.02em; }",
    ".sazumi-gate-text { margin: 6px 0 24px; font-size: 14px; line-height: 1.5; color: var(--sazumi-muted); text-wrap: balance; overflow-wrap: anywhere; }",
    "@media (max-width: 560px) { .sazumi-gate { align-items: flex-end; padding: 12px; padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px)); } }",
    "@keyframes sazumi-run { to { stroke-dashoffset: -100; } }",
    "@keyframes sazumi-fill { from { transform: scale(0.3); opacity: 0; } to { transform: none; opacity: 1; } }",
    "@keyframes sazumi-check { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }",
    "@keyframes sazumi-nudge { 0%, 100% { transform: none; } 25% { transform: translateX(-2px); } 60% { transform: translateX(1.5px); } }",
    "@keyframes sazumi-enter { from { transform: translateY(4px); opacity: 0; } to { transform: none; opacity: 1; } }",
    "@keyframes sazumi-fade { from { opacity: 0; } to { opacity: 1; } }",
    "@keyframes sazumi-rise { from { transform: translateY(16px); } to { transform: none; } }",
    "@media (prefers-reduced-motion: reduce) { .sazumi-widget *, .sazumi-gate, .sazumi-gate-card { animation: none !important; transition: none !important; } }"
  ].join("\n");

  const sazumi_puzzle_css = [
    ".sazumi-puzzle { --sazumi-v: 0; --sazumi-surface: #ffffff; --sazumi-line: #d5d8df; --sazumi-dash: #c3c7d0; --sazumi-text: #15161a; --sazumi-muted: #5c606b; --sazumi-soft: #34373f; --sazumi-well: #f1f2f5; --sazumi-foot: #e9ebf0; --sazumi-trail: #dfe1e7; --sazumi-hole: rgba(21, 22, 26, 0.46); --sazumi-ok: #16914a; --sazumi-on-ok: #ffffff; --sazumi-ok-soft: #d9f0e2; --sazumi-danger: #c8302f; --sazumi-on-danger: #ffffff; --sazumi-danger-soft: #fbe3e2; width: 100%; max-width: 400px; color: var(--sazumi-text); font-family: \"Plus Jakarta Sans\", system-ui, sans-serif; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }",
    ".sazumi-puzzle.sazumi-dark { --sazumi-surface: #15161a; --sazumi-line: #303239; --sazumi-dash: #4a4d58; --sazumi-text: #f4f4f6; --sazumi-muted: #a9adb7; --sazumi-soft: #d3d6dd; --sazumi-well: #1f2126; --sazumi-foot: #2a2c33; --sazumi-trail: #303239; --sazumi-hole: rgba(12, 13, 16, 0.62); --sazumi-ok: #30d158; --sazumi-on-ok: #07210f; --sazumi-ok-soft: #1b3a27; --sazumi-danger: #ff8078; --sazumi-on-danger: #2b0b09; --sazumi-danger-soft: #3a2023; }",
    ".sazumi-puzzle * { box-sizing: border-box; }",
    ".sazumi-coupon-top { position: relative; padding-bottom: 16px; border: 1px solid var(--sazumi-line); border-bottom: 0; border-radius: 18px 18px 0 0; background: radial-gradient(circle at 0 100%, var(--sazumi-line) 11px, transparent 11.6px) border-box, radial-gradient(circle at 100% 100%, var(--sazumi-line) 11px, transparent 11.6px) border-box, var(--sazumi-surface); -webkit-mask: radial-gradient(circle at 0 100%, #0000 10px, #000 10.5px) left / 51% 100% no-repeat border-box, radial-gradient(circle at 100% 100%, #0000 10px, #000 10.5px) right / 51% 100% no-repeat border-box; mask: radial-gradient(circle at 0 100%, #0000 10px, #000 10.5px) left / 51% 100% no-repeat border-box, radial-gradient(circle at 100% 100%, #0000 10px, #000 10.5px) right / 51% 100% no-repeat border-box; }",
    ".sazumi-coupon-bottom { position: relative; overflow: hidden; padding-top: 16px; border: 1px solid var(--sazumi-line); border-top: 0; border-radius: 0 0 18px 18px; background: radial-gradient(circle at 0 0, var(--sazumi-line) 11px, transparent 11.6px) border-box, radial-gradient(circle at 100% 0, var(--sazumi-line) 11px, transparent 11.6px) border-box, var(--sazumi-surface); -webkit-mask: radial-gradient(circle at 0 0, #0000 10px, #000 10.5px) left / 51% 100% no-repeat border-box, radial-gradient(circle at 100% 0, #0000 10px, #000 10.5px) right / 51% 100% no-repeat border-box; mask: radial-gradient(circle at 0 0, #0000 10px, #000 10.5px) left / 51% 100% no-repeat border-box, radial-gradient(circle at 100% 0, #0000 10px, #000 10.5px) right / 51% 100% no-repeat border-box; transition: transform 420ms 160ms cubic-bezier(0.34, 1.4, 0.64, 1); }",
    ".sazumi-puzzle[data-phase=\"verified\"] .sazumi-coupon-bottom { transform: translateY(7px); }",
    ".sazumi-tear { position: absolute; left: 20px; bottom: -1px; width: calc(100% - 40px); height: 2px; overflow: visible; stroke: var(--sazumi-dash); stroke-width: 1.6; stroke-linecap: round; stroke-dasharray: 5 7; }",
    ".sazumi-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 52px; padding: 0 4px 0 18px; }",
    ".sazumi-puzzle-title { display: block; font-size: 15px; line-height: 1.35; font-weight: 600; word-spacing: 0.06em; }",
    ".sazumi-puzzle-title.sazumi-enter { animation: sazumi-enter 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-refresh { flex: 0 0 auto; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 12px; background: transparent; color: inherit; cursor: pointer; transition: opacity 160ms; }",
    ".sazumi-refresh:disabled { opacity: 0.35; cursor: default; }",
    ".sazumi-refresh svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; transition: transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-refresh:focus-visible { outline: 2px solid var(--sazumi-text); outline-offset: -4px; }",
    ".sazumi-pad { padding: 0 12px; }",
    ".sazumi-scene { display: block; width: 100%; border-radius: 12px; }",
    ".sazumi-hole { fill: var(--sazumi-hole); stroke: #ffffff; stroke-width: 1.5; stroke-opacity: 0.75; }",
    ".sazumi-piece { transition: transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-piece-edge { fill: none; stroke: #ffffff; stroke-width: 2.5; stroke-linejoin: round; transition: stroke 200ms; }",
    ".sazumi-glow { fill: none; stroke: #ffffff; stroke-linejoin: round; opacity: 0; }",
    ".sazumi-slider { position: relative; height: 48px; margin-bottom: 14px; border-radius: 14px; background: var(--sazumi-well); }",
    ".sazumi-trail { position: absolute; left: 0; top: 0; bottom: 0; width: calc(52px + (100% - 52px) * var(--sazumi-v)); border-radius: 14px; background: transparent; transition: background-color 200ms, width 320ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-moved .sazumi-trail { background: var(--sazumi-trail); }",
    ".sazumi-hint { position: absolute; inset: 0 12px 0 62px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; color: var(--sazumi-muted); white-space: nowrap; opacity: calc(1 - var(--sazumi-v) * 5); transition: opacity 160ms; }",
    ".sazumi-knob { position: absolute; top: 0; left: calc((100% - 52px) * var(--sazumi-v)); display: grid; place-items: center; width: 52px; height: 48px; border: 1px solid var(--sazumi-line); border-radius: 14px; background: var(--sazumi-surface); color: var(--sazumi-text); transition: background-color 200ms, color 200ms, border-color 200ms, left 320ms cubic-bezier(0.2, 0.8, 0.2, 1); }",
    ".sazumi-dragging .sazumi-knob { transition: background-color 200ms, color 200ms, border-color 200ms; }",
    ".sazumi-dragging .sazumi-trail { transition: background-color 200ms; }",
    ".sazumi-dragging .sazumi-piece { transition: none; }",
    ".sazumi-knob svg { display: none; width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }",
    ".sazumi-puzzle[data-phase=\"idle\"] .sazumi-icon-arrow, .sazumi-puzzle[data-phase=\"checking\"] .sazumi-icon-load, .sazumi-puzzle[data-phase=\"verified\"] .sazumi-icon-check, .sazumi-puzzle[data-phase=\"wrong\"] .sazumi-icon-alert { display: block; }",
    ".sazumi-icon-load rect { stroke-width: 1.8; }",
    ".sazumi-icon-load rect:first-child { opacity: 0.22; }",
    ".sazumi-icon-load rect:last-child { stroke-dasharray: 26 100; animation: sazumi-run 900ms linear infinite; }",
    ".sazumi-knob .sazumi-icon-check { width: 24px; height: 24px; stroke-width: 2.4; }",
    ".sazumi-knob .sazumi-icon-alert { stroke-width: 2.4; }",
    ".sazumi-range { -webkit-appearance: none; appearance: none; position: absolute; inset: 0; width: 100%; height: 48px; margin: 0; padding: 0; border-radius: 14px; background: transparent; cursor: pointer; touch-action: pan-y; }",
    ".sazumi-range:disabled { cursor: default; }",
    ".sazumi-range:focus-visible { outline: 2px solid var(--sazumi-text); outline-offset: -2px; }",
    ".sazumi-range::-webkit-slider-runnable-track { height: 48px; background: transparent; }",
    ".sazumi-range::-webkit-slider-thumb { -webkit-appearance: none; width: 52px; height: 48px; border: 0; background: transparent; cursor: grab; }",
    ".sazumi-range::-moz-range-track { height: 48px; background: transparent; }",
    ".sazumi-range::-moz-range-thumb { width: 52px; height: 48px; border: 0; background: transparent; cursor: grab; }",
    ".sazumi-puzzle[data-phase=\"verified\"] .sazumi-trail { background: var(--sazumi-ok-soft); }",
    ".sazumi-puzzle[data-phase=\"verified\"] .sazumi-knob { border-color: var(--sazumi-ok); background: var(--sazumi-ok); color: var(--sazumi-on-ok); }",
    ".sazumi-puzzle[data-phase=\"verified\"] .sazumi-piece-edge { stroke: var(--sazumi-ok); }",
    ".sazumi-puzzle[data-phase=\"verified\"] .sazumi-glow { animation: sazumi-glow 620ms 120ms cubic-bezier(0.2, 0.7, 0.3, 1) both; }",
    ".sazumi-puzzle[data-phase=\"verified\"] .sazumi-icon-check path { stroke-dasharray: 20; animation: sazumi-check 300ms cubic-bezier(0.4, 0, 0.2, 1) both; }",
    ".sazumi-puzzle[data-phase=\"wrong\"] .sazumi-trail { background: var(--sazumi-danger-soft); }",
    ".sazumi-puzzle[data-phase=\"wrong\"] .sazumi-knob { border-color: var(--sazumi-danger); background: var(--sazumi-danger); color: var(--sazumi-on-danger); }",
    ".sazumi-puzzle[data-phase=\"wrong\"] .sazumi-piece-edge { stroke: var(--sazumi-danger); }",
    ".sazumi-puzzle[data-phase=\"wrong\"] .sazumi-shake { animation: sazumi-shake 380ms ease-out; }",
    ".sazumi-puzzle:not([data-phase=\"idle\"]) .sazumi-hint { opacity: 0; }",
    ".sazumi-narrow .sazumi-puzzle-title { font-size: 14px; }",
    ".sazumi-narrow .sazumi-pad { padding: 0 8px; }",
    "@keyframes sazumi-shake { 0%, 100% { transform: none; } 20% { transform: translateX(-5px); } 45% { transform: translateX(4px); } 70% { transform: translateX(-2px); } }",
    "@keyframes sazumi-glow { 0% { stroke-width: 1.5; opacity: 1; } 100% { stroke-width: 12; opacity: 0; } }",
    "@media (prefers-reduced-motion: reduce) { .sazumi-puzzle * { animation: none !important; transition: none !important; } }"
  ].join("\n");

  const sazumi_row_markup = [
    '<span class="sazumi-row">',
    '<svg class="sazumi-box" viewBox="0 0 24 24" aria-hidden="true"><g class="sazumi-press"><g class="sazumi-nudge">',
    '<rect class="sazumi-track" x="2" y="2" width="20" height="20" rx="6.5"></rect>',
    '<rect class="sazumi-ring" x="2" y="2" width="20" height="20" rx="6.5" pathLength="100"></rect>',
    '<path class="sazumi-ghost" d="M7.3 12.4l3.2 3.2 6.2-6.8"></path>',
    '<rect class="sazumi-fill" x="1.1" y="1.1" width="21.8" height="21.8" rx="7.3"></rect>',
    '<path class="sazumi-check" d="M7.3 12.4l3.2 3.2 6.2-6.8"></path>',
    '<path class="sazumi-alert" d="M12 7.4v5.4M12 16.4v.1"></path>',
    '</g></g></svg>',
    '<span class="sazumi-title-wrap" aria-live="polite"><span class="sazumi-title"></span></span>',
    '<span class="sazumi-seconds"></span>',
    '<svg class="sazumi-retry" viewBox="0 0 20 20" role="img" aria-label="Try again"><path d="M15.6 7.2A6.2 6.2 0 1 0 16.2 10.6M15.9 3.6v3.8h-3.8"></path></svg>',
    '</span>'
  ].join("");

  const sazumi_foot_markup = [
    '<span class="sazumi-foot">',
    '<svg class="sazumi-curve sazumi-curve-wide" viewBox="0 0 276 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H204C231 0 249 26 276 26H0Z"></path></svg>',
    '<svg class="sazumi-curve sazumi-curve-tight" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H70C104 0 116 6 150 6H200V30H0Z"></path></svg>',
    '<span class="sazumi-powered"><span>Powered By</span> <span class="sazumi-company"></span></span>',
    '</span>'
  ].join("");

  const sazumi_gate_markup = '<div class="sazumi-gate-card"><h2 class="sazumi-gate-title">One quick check</h2><p class="sazumi-gate-text"></p><div class="sazumi-gate-slot"></div></div>';

  const sazumi_piece_path = "M5 0H17a7.5 7.5 0 1 1 14 0H43a5 5 0 0 1 5 5V17a7.5 7.5 0 1 1 0 14V43a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V31a7.5 7.5 0 1 0 0-14V5a5 5 0 0 1 5-5Z";

  const sazumi_palettes = [
    { sazumi_sky: "#d5e0ec", sazumi_sun: "#fbf6ea", sazumi_far: "#a5bbd2", sazumi_mid: "#7493b0", sazumi_near: "#43627f" },
    { sazumi_sky: "#dfe9e0", sazumi_sun: "#fcf7e8", sazumi_far: "#aec6b3", sazumi_mid: "#7a9e86", sazumi_near: "#476c56" },
    { sazumi_sky: "#f0e3d6", sazumi_sun: "#fffaf1", sazumi_far: "#dcbb9f", sazumi_mid: "#ba8e6e", sazumi_near: "#7f5b46" }
  ];

  const sazumi_puzzle_markup = [
    '<div class="sazumi-coupon-top">',
    '<div class="sazumi-head"><span aria-live="polite"><span class="sazumi-puzzle-title"></span></span>',
    '<button type="button" class="sazumi-refresh" aria-label="New puzzle"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.6 7.2A6.2 6.2 0 1 0 16.2 10.6M15.9 3.6v3.8h-3.8"></path></svg></button></div>',
    '<div class="sazumi-pad"><svg class="sazumi-scene" viewBox="0 0 360 176" role="img" aria-label="Landscape with one missing puzzle piece"></svg></div>',
    '<svg class="sazumi-tear" aria-hidden="true"><line x1="0" y1="1" x2="100%" y2="1"></line></svg>',
    '</div>',
    '<div class="sazumi-coupon-bottom"><div class="sazumi-pad"><div class="sazumi-slider">',
    '<span class="sazumi-trail" aria-hidden="true"></span><span class="sazumi-hint" aria-hidden="true">Slide to fit</span>',
    '<span class="sazumi-knob" aria-hidden="true">',
    '<svg class="sazumi-icon-arrow" viewBox="0 0 24 24"><path d="M5 12h13M12.8 6.6L18.2 12l-5.4 5.4"></path></svg>',
    '<svg class="sazumi-icon-load" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6.5"></rect><rect x="2" y="2" width="20" height="20" rx="6.5" pathLength="100"></rect></svg>',
    '<svg class="sazumi-icon-check" viewBox="0 0 24 24"><path d="M6.4 12.5l3.8 3.8 7.4-8.1"></path></svg>',
    '<svg class="sazumi-icon-alert" viewBox="0 0 24 24"><path d="M12 5.4v8M12 18.3v.1"></path></svg>',
    '</span>',
    '<input class="sazumi-range" type="range" min="0" max="1000" step="1" value="0" aria-label="Move the puzzle piece, then press Enter">',
    '</div></div>'
  ].join("");

  function sazumi_scene_markup(sazumi_id, sazumi_colors, sazumi_x, sazumi_y) {
    const sazumi_at = 'transform="translate(' + sazumi_x + " " + sazumi_y + ')" d="' + sazumi_piece_path + '"';
    return [
      '<defs><clipPath id="' + sazumi_id + '-cut"><path ' + sazumi_at + '></path></clipPath>',
      '<g id="' + sazumi_id + '-scene">',
      '<rect width="360" height="176" fill="' + sazumi_colors.sazumi_sky + '"></rect>',
      '<circle cx="262" cy="50" r="22" fill="' + sazumi_colors.sazumi_sun + '"></circle>',
      '<path d="M0 98C40 62 78 60 116 84C146 102 170 74 206 62C250 48 288 92 360 70V176H0Z" fill="' + sazumi_colors.sazumi_far + '"></path>',
      '<path d="M0 124C52 92 96 104 142 120C196 138 232 96 284 100C318 102 340 116 360 112V176H0Z" fill="' + sazumi_colors.sazumi_mid + '"></path>',
      '<path d="M150 176C166 156 214 154 206 138C200 128 176 130 186 121C214 128 250 134 238 150C230 160 214 164 222 176Z" fill="' + sazumi_colors.sazumi_sky + '"></path>',
      '<path d="M0 150C44 128 92 138 130 176H0ZM240 176C268 146 312 134 360 142V176Z" fill="' + sazumi_colors.sazumi_near + '"></path>',
      '</g></defs>',
      '<use href="#' + sazumi_id + '-scene"></use>',
      '<path class="sazumi-hole" ' + sazumi_at + '></path>',
      '<g class="sazumi-piece"><g class="sazumi-shake">',
      '<g clip-path="url(#' + sazumi_id + '-cut)"><use href="#' + sazumi_id + '-scene"></use></g>',
      '<path class="sazumi-piece-edge" ' + sazumi_at + '></path>',
      '</g></g>',
      '<path class="sazumi-glow" ' + sazumi_at + '></path>'
    ].join("");
  }

  function sazumi_create_puzzle(sazumi_opts) {
    const sazumi_root = sazumi_doc.createElement("section");
    sazumi_root.className = "sazumi-puzzle";
    sazumi_root.setAttribute("aria-label", "Puzzle captcha");
    sazumi_root.style.display = "none";
    sazumi_root.innerHTML = sazumi_puzzle_markup + sazumi_opts.sazumi_foot + "</div>";
    const sazumi_title = sazumi_root.querySelector(".sazumi-puzzle-title");
    const sazumi_scene = sazumi_root.querySelector(".sazumi-scene");
    const sazumi_range = sazumi_root.querySelector(".sazumi-range");
    const sazumi_refresh = sazumi_root.querySelector(".sazumi-refresh");
    let sazumi_phase = "idle";
    let sazumi_round = -1;
    let sazumi_hole_x = 0;
    let sazumi_value = 0;
    let sazumi_refocus = false;

    function sazumi_update_title() {
      const sazumi_copy = sazumi_opts.sazumi_copy;
      const sazumi_short = sazumi_root.classList.contains("sazumi-narrow") && sazumi_copy.sazumi_puzzle_wrong === sazumi_default_labels.sazumi_puzzle_wrong;
      const sazumi_text = {
        idle: sazumi_copy.sazumi_puzzle,
        checking: sazumi_copy.sazumi_checking,
        verified: sazumi_copy.sazumi_verified,
        wrong: sazumi_short ? "Try again" : sazumi_copy.sazumi_puzzle_wrong
      }[sazumi_phase];
      if (sazumi_title.textContent !== sazumi_text) sazumi_title.textContent = sazumi_text;
    }

    function sazumi_lock() {
      if (sazumi_root.contains(sazumi_root.getRootNode().activeElement)) sazumi_refocus = true;
      sazumi_range.disabled = true;
      sazumi_refresh.disabled = true;
    }

    function sazumi_set_phase(sazumi_next) {
      sazumi_phase = sazumi_next;
      sazumi_root.dataset.phase = sazumi_next;
      sazumi_root.classList.remove("sazumi-dragging");
      if (sazumi_next === "idle") {
        sazumi_range.disabled = false;
        sazumi_refresh.disabled = false;
      } else {
        sazumi_lock();
      }
      sazumi_root.querySelector(".sazumi-shake").style.animation = "";
      sazumi_update_title();
      sazumi_title.classList.remove("sazumi-enter");
      void sazumi_title.offsetWidth;
      sazumi_title.classList.add("sazumi-enter");
    }

    function sazumi_set_value(sazumi_next) {
      sazumi_value = sazumi_next;
      sazumi_range.value = sazumi_next;
      sazumi_root.style.setProperty("--sazumi-v", sazumi_next / 1000);
      sazumi_root.classList.toggle("sazumi-moved", sazumi_next > 0);
      sazumi_scene.querySelector(".sazumi-piece").style.transform = "translateX(" + (14 + sazumi_next * 0.28 - sazumi_hole_x) + "px)";
    }

    function sazumi_check() {
      if (sazumi_phase !== "idle" || sazumi_range.disabled) return;
      if (sazumi_value < 20) {
        sazumi_root.classList.remove("sazumi-dragging");
        sazumi_set_value(0);
        return;
      }
      sazumi_opts.sazumi_on_check(14 + sazumi_value * 0.28);
    }

    function sazumi_trusted(sazumi_work) {
      return function (sazumi_ev) {
        if (sazumi_ev.isTrusted) sazumi_work(sazumi_ev);
        else sazumi_opts.sazumi_on_synthetic();
      };
    }

    sazumi_range.addEventListener("input", sazumi_trusted(function () {
      sazumi_root.classList.add("sazumi-dragging");
      sazumi_set_value(Number(sazumi_range.value));
    }));
    sazumi_range.addEventListener("pointerup", sazumi_trusted(function () { setTimeout(sazumi_check, 0); }));
    sazumi_range.addEventListener("keydown", sazumi_trusted(function (sazumi_ev) {
      if (sazumi_ev.key !== "Enter") return;
      sazumi_ev.preventDefault();
      if (!sazumi_ev.repeat) sazumi_check();
    }));
    sazumi_refresh.addEventListener("click", sazumi_trusted(function () { sazumi_opts.sazumi_on_refresh(); }));

    return {
      sazumi_root: sazumi_root,
      sazumi_lock: sazumi_lock,
      sazumi_set_phase: sazumi_set_phase,
      sazumi_update_title: sazumi_update_title,
      sazumi_untouched: function () { return sazumi_phase === "idle" && sazumi_value === 0; },
      sazumi_snap: function () { sazumi_set_value((sazumi_hole_x - 14) / 0.28); },
      sazumi_pulse: function () {
        const sazumi_shake = sazumi_root.querySelector(".sazumi-shake");
        sazumi_shake.style.animation = "none";
        void sazumi_root.offsetWidth;
        sazumi_shake.style.animation = "sazumi-shake 380ms ease-out";
      },
      sazumi_draw: function (sazumi_spot) {
        const sazumi_focus = sazumi_refocus;
        sazumi_refocus = false;
        sazumi_round++;
        sazumi_hole_x = Number(sazumi_spot.x);
        sazumi_scene.innerHTML = sazumi_scene_markup(sazumi_opts.sazumi_id, sazumi_palettes[sazumi_spot.palette] || sazumi_palettes[0], sazumi_hole_x, Number(sazumi_spot.y));
        sazumi_refresh.querySelector("svg").style.transform = "rotate(" + sazumi_round * 360 + "deg)";
        sazumi_set_phase("idle");
        sazumi_set_value(0);
        if (sazumi_focus) sazumi_range.focus({ preventScroll: true });
      }
    };
  }

  function sazumi_luminance(sazumi_rgb) {
    const sazumi_lin = sazumi_rgb.map(function (sazumi_c) {
      const sazumi_v = sazumi_c / 255;
      return sazumi_v <= 0.04045 ? sazumi_v / 12.92 : Math.pow((sazumi_v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * sazumi_lin[0] + 0.7152 * sazumi_lin[1] + 0.0722 * sazumi_lin[2];
  }

  const sazumi_defaults = {
    sazumi_sitekey: "sazumi_public_default",
    sazumi_action: "default",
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
      sazumi_name: "PT SAZUMI CLOUD INC",
      sazumi_icon: null,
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
      if (sazumi_ds.action) sazumi_cfg.sazumi_action = sazumi_ds.action;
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
    sazumi_style_el.textContent = sazumi_shadow_css + (sazumi_cfg.sazumi_mode === "puzzle" ? "\n" + sazumi_puzzle_css : "");
    sazumi_shadow.appendChild(sazumi_style_el);

    const sazumi_widget = sazumi_doc.createElement("button");
    const sazumi_show_foot = sazumi_cfg.sazumi_brand.sazumi_show !== false;
    sazumi_widget.type = "button";
    sazumi_widget.className = "sazumi-widget";
    sazumi_widget.innerHTML = sazumi_row_markup + (sazumi_show_foot ? sazumi_foot_markup : "");
    if (sazumi_cfg.sazumi_radius) {
      sazumi_widget.style.borderRadius = sazumi_cfg.sazumi_radius;
    }

    const sazumi_title = sazumi_widget.querySelector(".sazumi-title");
    const sazumi_ring = sazumi_widget.querySelector(".sazumi-ring");
    const sazumi_nudge = sazumi_widget.querySelector(".sazumi-nudge");
    const sazumi_seconds = sazumi_widget.querySelector(".sazumi-seconds");
    const sazumi_retry_icon = sazumi_widget.querySelector(".sazumi-retry");

    const sazumi_state = {
      sazumi_id: sazumi_id,
      sazumi_status: "idle",
      sazumi_token: null,
      sazumi_telemetry: null,
      sazumi_expire_timer: null,
      sazumi_wait_timer: null,
      sazumi_wait_until: 0,
      sazumi_gate_timer: null,
      sazumi_page_lock: null,
      sazumi_down_ts: 0,
      sazumi_hold_done: false,
      sazumi_abort: null,
      sazumi_puzzle_job: null,
      sazumi_puzzle_timer: null,
      sazumi_puzzle_renewals: 0,
      sazumi_observer: null
    };

    const sazumi_puzzle = sazumi_cfg.sazumi_mode === "puzzle"
      ? sazumi_create_puzzle({
          sazumi_id: sazumi_id,
          sazumi_copy: sazumi_copy,
          sazumi_foot: sazumi_show_foot ? sazumi_foot_markup : "",
          sazumi_on_check: function (sazumi_x) { sazumi_check_puzzle(sazumi_x); },
          sazumi_on_refresh: function () { sazumi_start_flow(true); },
          sazumi_on_synthetic: function () { sazumi_fail_block("synthetic_puzzle_event"); }
        })
      : null;
    const sazumi_views = sazumi_puzzle ? [sazumi_widget, sazumi_puzzle.sazumi_root] : [sazumi_widget];
    if (sazumi_show_foot) {
      sazumi_views.forEach(function (sazumi_view) {
        sazumi_view.querySelector(".sazumi-company").textContent = String(sazumi_cfg.sazumi_brand.sazumi_name || sazumi_defaults.sazumi_brand.sazumi_name);
      });
    }

    let sazumi_gate = null;
    if (sazumi_is_gate) {
      sazumi_gate = sazumi_doc.createElement("div");
      sazumi_gate.className = "sazumi-gate";
      sazumi_gate.tabIndex = -1;
      sazumi_gate.setAttribute("role", "dialog");
      sazumi_gate.setAttribute("aria-modal", "true");
      sazumi_gate.setAttribute("aria-label", "One quick check");
      sazumi_gate.innerHTML = sazumi_gate_markup;
      sazumi_gate.querySelector(".sazumi-gate-text").textContent = "Confirm you are human to open " + sazumi_host_ctx.sazumi_host + ".";
      sazumi_gate.querySelector(".sazumi-gate-slot").appendChild(sazumi_widget);
      sazumi_shadow.appendChild(sazumi_gate);
      sazumi_open_gate();
      if (sazumi_doc.readyState === "loading") {
        sazumi_doc.addEventListener("DOMContentLoaded", sazumi_inert_page);
      }
    } else {
      sazumi_views.forEach(function (sazumi_view) { sazumi_shadow.appendChild(sazumi_view); });
    }

    sazumi_apply_theme(sazumi_cfg.sazumi_theme === "auto" && !sazumi_cfg.sazumi_adapt_host ? "dark" : sazumi_cfg.sazumi_theme);
    sazumi_apply_accent(sazumi_cfg.sazumi_accent);

    const sazumi_resizer = new ResizeObserver(sazumi_resize);
    sazumi_views.forEach(function (sazumi_view) { sazumi_resizer.observe(sazumi_view); });
    sazumi_resize();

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
      sazumi_views.forEach(function (sazumi_view) { sazumi_view.classList.toggle("sazumi-dark", sazumi_t !== "light"); });
      if (sazumi_gate) sazumi_gate.classList.toggle("sazumi-dark", sazumi_t !== "light");
    }

    function sazumi_apply_accent(sazumi_color) {
      sazumi_views.forEach(function (sazumi_view) {
        sazumi_view.style.removeProperty("--sazumi-ok");
        sazumi_view.style.removeProperty("--sazumi-on-ok");
      });
      if (!sazumi_color || sazumi_color === "auto") return;
      sazumi_views.forEach(function (sazumi_view) { sazumi_view.style.setProperty("--sazumi-ok", sazumi_color); });
      const sazumi_rgb = sazumi_win.getComputedStyle(sazumi_widget.querySelector(".sazumi-fill")).fill.match(/^rgba?\((\d+), (\d+), (\d+)/);
      if (!sazumi_rgb) return;
      const sazumi_lum = sazumi_luminance(sazumi_rgb.slice(1).map(Number)) + 0.05;
      const sazumi_dark_lum = sazumi_luminance([7, 33, 15]) + 0.05;
      sazumi_views.forEach(function (sazumi_view) {
        sazumi_view.style.setProperty("--sazumi-on-ok", 1.05 / sazumi_lum >= sazumi_lum / sazumi_dark_lum ? "#ffffff" : "#07210f");
      });
    }

    function sazumi_inert_page() {
      const sazumi_lock = sazumi_state.sazumi_page_lock;
      if (!sazumi_lock) return;
      for (let sazumi_node = sazumi_mount_el; sazumi_node.parentElement && sazumi_node !== sazumi_doc.body; sazumi_node = sazumi_node.parentElement) {
        Array.from(sazumi_node.parentElement.children).forEach(function (sazumi_item) {
          if (sazumi_item === sazumi_node || sazumi_item.inert) return;
          sazumi_item.inert = true;
          sazumi_lock.sazumi_items.push(sazumi_item);
        });
      }
    }

    function sazumi_open_gate() {
      clearTimeout(sazumi_state.sazumi_gate_timer);
      sazumi_gate.style.display = "";
      sazumi_gate.classList.remove("sazumi-closing");
      if (sazumi_state.sazumi_page_lock) return;
      sazumi_state.sazumi_page_lock = {
        sazumi_items: [],
        sazumi_focus: sazumi_doc.activeElement,
        sazumi_overflow: sazumi_doc.documentElement.style.overflow
      };
      sazumi_inert_page();
      sazumi_doc.documentElement.style.overflow = "hidden";
      sazumi_gate.focus();
    }

    function sazumi_close_gate() {
      clearTimeout(sazumi_state.sazumi_gate_timer);
      sazumi_gate.style.display = "none";
      const sazumi_lock = sazumi_state.sazumi_page_lock;
      if (!sazumi_lock) return;
      sazumi_state.sazumi_page_lock = null;
      sazumi_lock.sazumi_items.forEach(function (sazumi_item) { sazumi_item.inert = false; });
      sazumi_doc.documentElement.style.overflow = sazumi_lock.sazumi_overflow;
      if (sazumi_lock.sazumi_focus) sazumi_lock.sazumi_focus.focus();
    }

    function sazumi_pulse_shake() {
      if (sazumi_state.sazumi_status === "puzzle") {
        sazumi_puzzle.sazumi_pulse();
        return;
      }
      sazumi_nudge.style.animation = "none";
      void sazumi_widget.offsetWidth;
      sazumi_nudge.style.animation = "sazumi-nudge 300ms ease-out";
    }

    function sazumi_update_title() {
      const sazumi_phase = sazumi_widget.dataset.phase;
      const sazumi_wait_text = sazumi_copy.sazumi_rate_blocked;
      const sazumi_short = sazumi_widget.classList.contains("sazumi-narrow") && sazumi_wait_text === sazumi_default_labels.sazumi_rate_blocked;
      const sazumi_text = {
        idle: sazumi_state.sazumi_status === "expired" && sazumi_copy.sazumi_expired || sazumi_copy.sazumi_prompt,
        checking: sazumi_copy.sazumi_checking,
        hold: sazumi_copy.sazumi_hold_prompt,
        verified: sazumi_copy.sazumi_verified,
        failed: sazumi_copy.sazumi_blocked,
        offline: sazumi_copy.sazumi_offline,
        wait: sazumi_short ? "Please wait" : sazumi_wait_text
      }[sazumi_phase] || "";
      if (sazumi_title.textContent !== sazumi_text) sazumi_title.textContent = sazumi_text;
    }

    function sazumi_resize() {
      sazumi_views.forEach(function (sazumi_view) {
        const sazumi_width = sazumi_view.offsetWidth;
        if (!sazumi_width) return;
        sazumi_view.classList.toggle("sazumi-narrow", sazumi_width < 300);
        sazumi_view.classList.toggle("sazumi-tight", sazumi_width < 272);
        sazumi_view.classList.toggle("sazumi-tiny", sazumi_width < 220);
      });
      sazumi_update_title();
      if (sazumi_puzzle) sazumi_puzzle.sazumi_update_title();
    }

    function sazumi_update_wait(sazumi_total) {
      const sazumi_left_ms = sazumi_state.sazumi_wait_until - sazumi_native.sazumi_date_now();
      if (sazumi_left_ms <= 0) {
        sazumi_start_flow();
        return;
      }
      const sazumi_left = Math.ceil(sazumi_left_ms / 1000);
      sazumi_seconds.textContent = sazumi_left + "s";
      sazumi_ring.style.strokeDasharray = sazumi_left / (sazumi_total || sazumi_left) * 100 + " 100";
      sazumi_state.sazumi_wait_timer = setTimeout(sazumi_update_wait, sazumi_left_ms % 1000 || 1000, sazumi_total || sazumi_left);
    }

    function sazumi_render_ui(sazumi_status, sazumi_view) {
      if (sazumi_status === "verified" && sazumi_state.sazumi_status === "puzzle") {
        sazumi_state.sazumi_status = sazumi_status;
        sazumi_puzzle.sazumi_set_phase("verified");
        return;
      }
      if (sazumi_puzzle) {
        sazumi_puzzle.sazumi_root.style.display = "none";
        sazumi_widget.style.display = "";
        sazumi_resize();
      }
      const sazumi_idle_view = sazumi_status === "interactive" && sazumi_cfg.sazumi_hold_ms > 0 ? "hold" : "idle";
      const sazumi_phase = sazumi_view || (sazumi_status === "interactive" || sazumi_status === "expired" ? sazumi_idle_view : sazumi_status);
      const sazumi_live = ["idle", "hold", "failed", "offline"].includes(sazumi_phase);
      clearTimeout(sazumi_state.sazumi_wait_timer);
      sazumi_stop_press();
      sazumi_state.sazumi_status = sazumi_status;
      sazumi_ring.style.strokeDasharray = "";
      sazumi_nudge.style.animation = "";
      sazumi_widget.dataset.phase = sazumi_phase;
      sazumi_widget.dataset.live = sazumi_live ? "1" : "0";
      sazumi_widget.setAttribute("aria-disabled", String(!sazumi_live));
      sazumi_retry_icon.setAttribute("aria-label", sazumi_phase === "wait" ? "Retrying soon" : "Try again");
      sazumi_update_title();
      sazumi_title.classList.remove("sazumi-enter");
      void sazumi_title.offsetWidth;
      sazumi_title.classList.add("sazumi-enter");
      if (sazumi_phase === "wait") sazumi_update_wait();
    }

    function sazumi_begin() {
      if (sazumi_state.sazumi_abort) sazumi_state.sazumi_abort.abort();
      clearTimeout(sazumi_state.sazumi_puzzle_timer);
      sazumi_forget_activity();
      sazumi_state.sazumi_abort = new AbortController();
      return sazumi_state.sazumi_abort.signal;
    }

    function sazumi_on_activity(sazumi_ev) {
      if (!sazumi_ev.isTrusted) return;
      sazumi_forget_activity();
      sazumi_start_flow();
    }

    function sazumi_forget_activity() {
      sazumi_activity_events.forEach(function (sazumi_name) { sazumi_win.removeEventListener(sazumi_name, sazumi_on_activity, true); });
    }

    function sazumi_pause(sazumi_ms) {
      return new Promise(function (sazumi_resolve) { setTimeout(sazumi_resolve, Math.max(0, sazumi_ms)); });
    }

    async function sazumi_post(sazumi_url, sazumi_body, sazumi_signal) {
      const sazumi_res = await fetch(sazumi_url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sazumi_body),
        signal: sazumi_signal
      });
      const sazumi_out = await sazumi_res.json();
      if (!sazumi_out || sazumi_res.status >= 500) throw new Error("sazumi_http_" + sazumi_res.status);
      return sazumi_out;
    }

    function sazumi_fetch_challenge(sazumi_signal) {
      const sazumi_body = { sazumi_sitekey: sazumi_cfg.sazumi_sitekey, sazumi_action: sazumi_cfg.sazumi_action };
      if (sazumi_puzzle) sazumi_body.sazumi_puzzle = true;
      return sazumi_post(sazumi_cfg.sazumi_challenge_url, sazumi_body, sazumi_signal);
    }

    async function sazumi_work(sazumi_challenge, sazumi_signal) {
      const sazumi_done = await Promise.all([
        sazumi_solve_pow(sazumi_challenge, sazumi_signal),
        sazumi_run_tasks(sazumi_challenge.sazumi_tasks, sazumi_signal)
      ]);
      return { sazumi_pow: sazumi_done[0], sazumi_results: sazumi_done[1] };
    }

    function sazumi_submit(sazumi_challenge, sazumi_done, sazumi_extra, sazumi_signal) {
      return sazumi_post(sazumi_cfg.sazumi_verify_url, Object.assign({
        sazumi_id: sazumi_challenge.sazumi_id,
        sazumi_counter: sazumi_done.sazumi_pow.sazumi_nonce,
        sazumi_results: sazumi_done.sazumi_results
      }, sazumi_extra), sazumi_signal);
    }

    function sazumi_refuse(sazumi_out) {
      if (sazumi_out.sazumi_error === "rate_limited") {
        sazumi_state.sazumi_wait_until = sazumi_native.sazumi_date_now() + Math.max(1000, Number(sazumi_out.sazumi_retry_after_ms) || 0);
        sazumi_fail_block("rate_limited");
      } else {
        sazumi_fail_block("server_rejected");
      }
    }

    async function sazumi_run_check(sazumi_keep_puzzle) {
      const sazumi_signal = sazumi_begin();
      const sazumi_t0 = sazumi_native.sazumi_now();
      if (sazumi_keep_puzzle) sazumi_puzzle.sazumi_lock();
      else sazumi_render_ui("checking");
      if (!sazumi_cfg.sazumi_challenge_url || !sazumi_cfg.sazumi_verify_url) {
        console.error("scaptcha: sazumi_challenge_url and sazumi_verify_url are required");
        sazumi_fail_block("server_url_required");
        return;
      }
      let sazumi_out = null;
      let sazumi_done = null;
      try {
        for (let sazumi_try = 0; sazumi_try < 4; sazumi_try++) {
          const sazumi_challenge = await sazumi_fetch_challenge(sazumi_signal);
          if (!sazumi_challenge.sazumi_success) {
            sazumi_refuse(sazumi_challenge);
            return;
          }
          if (sazumi_puzzle) {
            sazumi_show_puzzle(sazumi_challenge, sazumi_signal);
            return;
          }
          sazumi_done = await sazumi_work(sazumi_challenge, sazumi_signal);
          sazumi_out = await sazumi_submit(sazumi_challenge, sazumi_done, null, sazumi_signal);
          if (sazumi_out.sazumi_success || !sazumi_out.sazumi_retry) break;
        }
        await sazumi_pause(360 - (sazumi_native.sazumi_now() - sazumi_t0));
      } catch (sazumi_err) {
        if (!sazumi_signal.aborted) sazumi_fail_block("challenge_error");
        return;
      }
      if (sazumi_signal.aborted) return;
      if (sazumi_out.sazumi_success) sazumi_complete_verification(sazumi_out, sazumi_done.sazumi_pow);
      else sazumi_refuse(sazumi_out);
    }

    function sazumi_show_puzzle(sazumi_challenge, sazumi_signal) {
      const sazumi_done = sazumi_work(sazumi_challenge, sazumi_signal);
      sazumi_done.catch(function () {});
      clearTimeout(sazumi_state.sazumi_wait_timer);
      sazumi_state.sazumi_status = "puzzle";
      sazumi_state.sazumi_puzzle_job = {
        sazumi_challenge: sazumi_challenge,
        sazumi_done: sazumi_done,
        sazumi_signal: sazumi_signal,
        sazumi_stale_at: sazumi_native.sazumi_now() + sazumi_challenge.sazumi_expires_ms - 10000
      };
      sazumi_widget.style.display = "none";
      sazumi_puzzle.sazumi_root.style.display = "";
      sazumi_resize();
      sazumi_puzzle.sazumi_draw(sazumi_challenge.sazumi_puzzle);
      sazumi_state.sazumi_puzzle_timer = setTimeout(function () {
        if (sazumi_state.sazumi_puzzle_renewals >= 3 || !sazumi_puzzle.sazumi_untouched() || sazumi_doc.visibilityState === "hidden") return;
        sazumi_state.sazumi_puzzle_renewals++;
        sazumi_start_flow(true);
      }, sazumi_challenge.sazumi_expires_ms - 10000);
    }

    async function sazumi_check_puzzle(sazumi_x) {
      const sazumi_job = sazumi_state.sazumi_puzzle_job;
      const sazumi_t0 = sazumi_native.sazumi_now();
      sazumi_state.sazumi_puzzle_renewals = 0;
      if (sazumi_t0 > sazumi_job.sazumi_stale_at) {
        sazumi_start_flow(true);
        return;
      }
      clearTimeout(sazumi_state.sazumi_puzzle_timer);
      sazumi_puzzle.sazumi_set_phase("checking");
      let sazumi_out = null;
      let sazumi_done = null;
      try {
        sazumi_done = await sazumi_job.sazumi_done;
        sazumi_out = await sazumi_submit(sazumi_job.sazumi_challenge, sazumi_done, { sazumi_puzzle_x: sazumi_x }, sazumi_job.sazumi_signal);
        await sazumi_pause(360 - (sazumi_native.sazumi_now() - sazumi_t0));
      } catch (sazumi_err) {
        if (!sazumi_job.sazumi_signal.aborted) sazumi_fail_block("verify_network_error");
        return;
      }
      if (sazumi_job.sazumi_signal.aborted) return;
      if (sazumi_out.sazumi_success) {
        sazumi_puzzle.sazumi_snap();
        sazumi_complete_verification(sazumi_out, sazumi_done.sazumi_pow);
      } else if (sazumi_out.sazumi_error === "puzzle_mismatch" || sazumi_out.sazumi_retry) {
        sazumi_puzzle.sazumi_set_phase("wrong");
        await sazumi_pause(1000);
        if (!sazumi_job.sazumi_signal.aborted) sazumi_start_flow(true);
      } else {
        sazumi_refuse(sazumi_out);
      }
    }

    function sazumi_complete_verification(sazumi_out, sazumi_pow) {
      const sazumi_token_str = sazumi_out.sazumi_token;
      const sazumi_ttl_ms = Math.max(1000, sazumi_out.sazumi_expires_ms - 5000);
      const sazumi_expires_at = sazumi_native.sazumi_date_now() + sazumi_ttl_ms;
      sazumi_state.sazumi_token = sazumi_token_str;
      sazumi_state.sazumi_telemetry = {
        sazumi_token: sazumi_token_str,
        sazumi_hostname: sazumi_host_ctx.sazumi_host,
        sazumi_pow_hash: sazumi_pow.sazumi_hash,
        sazumi_pow_nonce: sazumi_pow.sazumi_nonce,
        sazumi_pow_bits: sazumi_pow.sazumi_bits,
        sazumi_pow_ms: sazumi_pow.sazumi_elapsed_ms,
        sazumi_thread: sazumi_pow.sazumi_thread,
        sazumi_expires_at: sazumi_expires_at
      };

      if (sazumi_hidden_input) {
        sazumi_hidden_input.value = sazumi_token_str;
      }

      if (sazumi_cfg.sazumi_guard_selector) {
        sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, false);
      }

      if (sazumi_cfg.sazumi_persist_session) {
        try {
          sazumi_win.sessionStorage.setItem("sazumi_pass_" + sazumi_cfg.sazumi_sitekey, JSON.stringify({
            sazumi_token: sazumi_token_str,
            sazumi_exp: sazumi_expires_at
          }));
        } catch (sazumi_err) {}
      }

      sazumi_render_ui("verified");

      if (sazumi_gate) {
        clearTimeout(sazumi_state.sazumi_gate_timer);
        sazumi_state.sazumi_gate_timer = setTimeout(function () {
          sazumi_gate.classList.add("sazumi-closing");
          sazumi_state.sazumi_gate_timer = setTimeout(sazumi_close_gate, 240);
        }, 700);
      }

      clearTimeout(sazumi_state.sazumi_expire_timer);
      sazumi_state.sazumi_expire_timer = setTimeout(function () {
        sazumi_state.sazumi_token = null;
        if (sazumi_hidden_input) sazumi_hidden_input.value = "";
        sazumi_render_ui("expired");
        if (sazumi_cfg.sazumi_auto_refresh && !sazumi_is_gate) {
          sazumi_activity_events.forEach(function (sazumi_name) { sazumi_win.addEventListener(sazumi_name, sazumi_on_activity, true); });
        }
        if (typeof sazumi_cfg.sazumi_on_expire === "function") {
          sazumi_cfg.sazumi_on_expire(sazumi_id);
        }
      }, sazumi_ttl_ms);

      if (typeof sazumi_cfg.sazumi_on_verify === "function") {
        sazumi_cfg.sazumi_on_verify(sazumi_token_str, sazumi_state.sazumi_telemetry);
      }
    }

    function sazumi_fail_block(sazumi_reason) {
      const sazumi_fail_view = sazumi_offline_reasons.includes(sazumi_reason) ? "offline" : "failed";
      sazumi_begin();
      sazumi_state.sazumi_token = null;
      if (sazumi_hidden_input) sazumi_hidden_input.value = "";
      sazumi_render_ui("blocked", sazumi_reason === "rate_limited" ? "wait" : sazumi_fail_view);
      if (typeof sazumi_cfg.sazumi_on_error === "function") {
        sazumi_cfg.sazumi_on_error({ sazumi_reason: sazumi_reason, sazumi_id: sazumi_id });
      }
    }

    function sazumi_start_flow(sazumi_keep_puzzle) {
      if (sazumi_cfg.sazumi_persist_session) {
        try {
          const sazumi_cached = JSON.parse(sazumi_win.sessionStorage.getItem("sazumi_pass_" + sazumi_cfg.sazumi_sitekey) || "null");
          if (sazumi_cached && sazumi_cached.sazumi_exp > sazumi_native.sazumi_date_now() + 5000) {
            sazumi_begin();
            sazumi_state.sazumi_token = sazumi_cached.sazumi_token;
            if (sazumi_hidden_input) sazumi_hidden_input.value = sazumi_cached.sazumi_token;
            if (sazumi_cfg.sazumi_guard_selector) sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, false);
            sazumi_render_ui("verified");
            if (sazumi_gate) sazumi_close_gate();
            if (typeof sazumi_cfg.sazumi_on_verify === "function") {
              sazumi_cfg.sazumi_on_verify(sazumi_cached.sazumi_token, { sazumi_cached: true });
            }
            return;
          }
        } catch (sazumi_err) {}
      }

      const sazumi_rl = sazumi_check_rate_limit(sazumi_cfg.sazumi_rate_limit);
      if (!sazumi_rl.sazumi_allowed) {
        sazumi_state.sazumi_wait_until = sazumi_rl.sazumi_retry_at;
        sazumi_fail_block("rate_limited");
        return;
      }

      if (sazumi_cfg.sazumi_mode === "interactive") {
        sazumi_begin();
        sazumi_render_ui("interactive");
        return;
      }

      sazumi_run_check(sazumi_keep_puzzle === true);
    }

    function sazumi_handle_user_trigger(sazumi_ev) {
      if (sazumi_state.sazumi_status !== "interactive" && sazumi_state.sazumi_status !== "expired") return;
      if (!sazumi_ev || sazumi_ev.isTrusted !== true) {
        sazumi_fail_block("synthetic_click_blocked");
        return;
      }
      sazumi_run_check(false);
    }

    function sazumi_activate(sazumi_ev) {
      const sazumi_phase = sazumi_widget.dataset.phase;
      if (sazumi_phase === "failed" || sazumi_phase === "offline" || sazumi_state.sazumi_status === "expired") {
        sazumi_start_flow();
      } else if (sazumi_phase === "idle") {
        sazumi_handle_user_trigger(sazumi_ev);
      }
    }

    function sazumi_stop_press() {
      sazumi_state.sazumi_down_ts = 0;
      sazumi_widget.classList.remove("sazumi-pressing", "sazumi-holding");
      if (sazumi_widget.dataset.phase === "hold") sazumi_ring.style.strokeDasharray = "";
    }

    function sazumi_start_hold(sazumi_ev) {
      if (sazumi_state.sazumi_down_ts) return;
      const sazumi_started = sazumi_native.sazumi_now();
      sazumi_state.sazumi_down_ts = sazumi_started;
      sazumi_widget.classList.add("sazumi-pressing", "sazumi-holding");
      sazumi_native.sazumi_raf(function sazumi_step() {
        if (sazumi_state.sazumi_down_ts !== sazumi_started) return;
        const sazumi_elapsed = sazumi_native.sazumi_now() - sazumi_started;
        const sazumi_progress = Math.min(1, sazumi_elapsed / sazumi_cfg.sazumi_hold_ms);
        sazumi_ring.style.strokeDasharray = sazumi_progress * 100 + " 100";
        if (sazumi_progress < 1) {
          sazumi_native.sazumi_raf(sazumi_step);
          return;
        }
        sazumi_state.sazumi_hold_done = true;
        sazumi_stop_press();
        sazumi_handle_user_trigger(sazumi_ev);
      });
    }

    sazumi_widget.addEventListener("pointerdown", function (sazumi_ev) {
      if (sazumi_ev.button) return;
      sazumi_state.sazumi_hold_done = false;
      if (sazumi_widget.dataset.live !== "1") return;
      if (!sazumi_ev.isTrusted) {
        sazumi_fail_block("synthetic_pointerdown");
        return;
      }
      if (sazumi_widget.dataset.phase === "hold") {
        sazumi_start_hold(sazumi_ev);
        return;
      }
      sazumi_widget.classList.add("sazumi-pressing");
    });

    sazumi_widget.addEventListener("pointerup", function (sazumi_ev) {
      if (sazumi_widget.dataset.live === "1" && !sazumi_ev.isTrusted) {
        sazumi_fail_block("synthetic_pointerup");
        return;
      }
      sazumi_stop_press();
    });

    ["pointerleave", "pointercancel", "blur", "keyup"].forEach(function (sazumi_name) {
      sazumi_widget.addEventListener(sazumi_name, sazumi_stop_press);
    });

    sazumi_widget.addEventListener("contextmenu", function (sazumi_ev) {
      if (sazumi_widget.classList.contains("sazumi-holding")) sazumi_ev.preventDefault();
    });

    sazumi_widget.addEventListener("click", function (sazumi_ev) {
      if (!sazumi_ev.isTrusted) {
        sazumi_ev.preventDefault();
        sazumi_fail_block("synthetic_dom_click");
        return;
      }
      if (sazumi_state.sazumi_hold_done) {
        sazumi_state.sazumi_hold_done = false;
        return;
      }
      sazumi_activate(sazumi_ev);
    });

    sazumi_widget.addEventListener("keydown", function (sazumi_ev) {
      if (sazumi_ev.key !== "Enter" && sazumi_ev.key !== " ") return;
      sazumi_ev.preventDefault();
      if (sazumi_ev.repeat || sazumi_widget.dataset.live !== "1") return;
      if (!sazumi_ev.isTrusted) {
        sazumi_fail_block("synthetic_keydown");
        return;
      }
      sazumi_state.sazumi_hold_done = false;
      if (sazumi_widget.dataset.phase === "hold") sazumi_start_hold(sazumi_ev);
      else sazumi_activate(sazumi_ev);
    });

    const sazumi_ctrl = {
      sazumi_id: sazumi_id,
      sazumi_get_token: function () { return sazumi_state.sazumi_token; },
      sazumi_is_verified: function () { return Boolean(sazumi_state.sazumi_token); },
      sazumi_get_telemetry: function () { return sazumi_state.sazumi_telemetry; },
      sazumi_set_theme: function (sazumi_t) { sazumi_apply_theme(sazumi_t); },
      sazumi_set_accent: function (sazumi_c) { sazumi_apply_accent(sazumi_c); },
      sazumi_reset: function () {
        clearTimeout(sazumi_state.sazumi_expire_timer);
        sazumi_state.sazumi_token = null;
        if (sazumi_hidden_input) sazumi_hidden_input.value = "";
        if (sazumi_gate) sazumi_open_gate();
        if (sazumi_cfg.sazumi_guard_selector) {
          sazumi_set_guarded_lock(sazumi_cfg.sazumi_guard_selector, true);
        }
        sazumi_start_flow();
      },
      sazumi_destroy: function () {
        clearTimeout(sazumi_state.sazumi_expire_timer);
        clearTimeout(sazumi_state.sazumi_wait_timer);
        sazumi_begin();
        sazumi_stop_press();
        sazumi_resizer.disconnect();
        if (sazumi_gate) sazumi_close_gate();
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
    if (sazumi_doc.readyState === "loading") {
      sazumi_doc.addEventListener("DOMContentLoaded", sazumi_auto_mount);
    } else {
      setTimeout(sazumi_auto_mount, 0);
    }
  }

  function sazumi_verify_token_local() {
    return { sazumi_valid: false, sazumi_error: "server_verification_required" };
  }

  return {
    sazumi_version: "2.0.0",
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
