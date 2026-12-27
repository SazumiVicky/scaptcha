"use strict";

const { randomInt: sazumi_randint } = require("crypto");

function sazumi_int(sazumi_min, sazumi_max) {
  return sazumi_randint(sazumi_min, sazumi_max + 1);
}

function sazumi_list(sazumi_count, sazumi_make) {
  return Array.from({ length: sazumi_count }, sazumi_make);
}

function sazumi_shuffle(sazumi_items) {
  const sazumi_out = sazumi_items.slice();
  for (let sazumi_i = sazumi_out.length - 1; sazumi_i > 0; sazumi_i--) {
    const sazumi_j = sazumi_int(0, sazumi_i);
    const sazumi_tmp = sazumi_out[sazumi_i];
    sazumi_out[sazumi_i] = sazumi_out[sazumi_j];
    sazumi_out[sazumi_j] = sazumi_tmp;
  }
  return sazumi_out;
}

function sazumi_is_number(sazumi_value, sazumi_min, sazumi_max) {
  return typeof sazumi_value === "number" && Number.isFinite(sazumi_value) && sazumi_value >= sazumi_min && sazumi_value <= sazumi_max;
}

function sazumi_is_numbers(sazumi_value, sazumi_length, sazumi_min, sazumi_max) {
  return Array.isArray(sazumi_value) && sazumi_value.length === sazumi_length && sazumi_value.every(function (sazumi_item) {
    return sazumi_is_number(sazumi_item, sazumi_min, sazumi_max);
  });
}

function sazumi_has_keys(sazumi_value, sazumi_required, sazumi_optional) {
  if (!sazumi_value || typeof sazumi_value !== "object" || Array.isArray(sazumi_value)) return false;
  const sazumi_keys = Object.keys(sazumi_value);
  const sazumi_known = sazumi_required.concat(sazumi_optional || []);
  return sazumi_required.every(function (sazumi_key) { return sazumi_keys.includes(sazumi_key); }) &&
    sazumi_keys.every(function (sazumi_key) { return sazumi_known.includes(sazumi_key); });
}

function sazumi_make_layout() {
  const sazumi_kind = ["flex", "grid", "wrap"][sazumi_int(0, 2)];
  const sazumi_columns = sazumi_int(3, 5);
  const sazumi_total = sazumi_kind === "flex" ? sazumi_columns : sazumi_int(sazumi_columns + 1, sazumi_columns * 2);
  return {
    sazumi_kind: "layout",
    sazumi_display: sazumi_kind,
    sazumi_width: sazumi_int(240, 600),
    sazumi_gap: sazumi_int(3, 17),
    sazumi_height: sazumi_int(7, 23),
    sazumi_rtl: sazumi_int(0, 1) === 1,
    sazumi_sizes: sazumi_kind === "wrap"
      ? sazumi_list(sazumi_total, function () { return sazumi_int(41, 170); })
      : sazumi_list(sazumi_columns, function () { return sazumi_int(1, 9); }),
    sazumi_total: sazumi_total
  };
}

function sazumi_solve_layout(sazumi_task) {
  const sazumi_items = [];
  const sazumi_gap = sazumi_task.sazumi_gap;
  if (sazumi_task.sazumi_display === "wrap") {
    let sazumi_x = 0;
    let sazumi_y = 0;
    sazumi_task.sazumi_sizes.forEach(function (sazumi_size) {
      if (sazumi_x > 0 && sazumi_x + sazumi_size > sazumi_task.sazumi_width) {
        sazumi_x = 0;
        sazumi_y += sazumi_task.sazumi_height + sazumi_gap;
      }
      sazumi_items.push([sazumi_x, sazumi_y, sazumi_size]);
      sazumi_x += sazumi_size + sazumi_gap;
    });
  } else {
    const sazumi_sizes = sazumi_task.sazumi_sizes;
    const sazumi_sum = sazumi_sizes.reduce(function (sazumi_a, sazumi_b) { return sazumi_a + sazumi_b; }, 0);
    const sazumi_unit = (sazumi_task.sazumi_width - sazumi_gap * (sazumi_sizes.length - 1)) / sazumi_sum;
    for (let sazumi_i = 0; sazumi_i < sazumi_task.sazumi_total; sazumi_i++) {
      const sazumi_column = sazumi_i % sazumi_sizes.length;
      const sazumi_before = sazumi_sizes.slice(0, sazumi_column).reduce(function (sazumi_a, sazumi_b) { return sazumi_a + sazumi_b; }, 0);
      sazumi_items.push([
        sazumi_before * sazumi_unit + sazumi_column * sazumi_gap,
        Math.floor(sazumi_i / sazumi_sizes.length) * (sazumi_task.sazumi_height + sazumi_gap),
        sazumi_sizes[sazumi_column] * sazumi_unit
      ]);
    }
  }
  return sazumi_items.map(function (sazumi_item) {
    return sazumi_task.sazumi_rtl
      ? [sazumi_task.sazumi_width - sazumi_item[0] - sazumi_item[2], sazumi_item[1], sazumi_item[2]]
      : sazumi_item;
  });
}

function sazumi_check_layout(sazumi_task, sazumi_result) {
  if (!sazumi_has_keys(sazumi_result, ["sazumi_width", "sazumi_items"]) ||
    !sazumi_is_number(sazumi_result.sazumi_width, 0, 10000) ||
    !Array.isArray(sazumi_result.sazumi_items) || sazumi_result.sazumi_items.length !== sazumi_task.sazumi_total ||
    !sazumi_result.sazumi_items.every(function (sazumi_item) { return sazumi_is_numbers(sazumi_item, 3, -10000, 10000); })) return "invalid";
  const sazumi_scale = sazumi_result.sazumi_width / sazumi_task.sazumi_width;
  if (sazumi_scale < 0.2 || sazumi_scale > 5) return "bad";
  const sazumi_expected = sazumi_solve_layout(sazumi_task);
  return sazumi_result.sazumi_items.every(function (sazumi_item, sazumi_i) {
    return sazumi_item.every(function (sazumi_value, sazumi_j) {
      return Math.abs(sazumi_value / sazumi_scale - sazumi_expected[sazumi_i][sazumi_j]) <= 1;
    });
  }) ? "ok" : "bad";
}

function sazumi_make_canvas() {
  const sazumi_size = sazumi_int(32, 64);
  const sazumi_color = function () { return sazumi_int(0, 255); };
  return {
    sazumi_kind: "canvas",
    sazumi_size: sazumi_size,
    sazumi_base: sazumi_list(3, sazumi_color),
    sazumi_rects: sazumi_list(sazumi_int(4, 6), function () {
      const sazumi_x = sazumi_int(0, sazumi_size - 14);
      const sazumi_y = sazumi_int(0, sazumi_size - 14);
      return {
        sazumi_box: [sazumi_x, sazumi_y, sazumi_int(12, sazumi_size - sazumi_x), sazumi_int(12, sazumi_size - sazumi_y)],
        sazumi_color: sazumi_list(3, sazumi_color),
        sazumi_mode: ["source-over", "multiply", "lighter"][sazumi_int(0, 2)]
      };
    }),
    sazumi_points: sazumi_list(8, function () { return [sazumi_int(0, sazumi_size - 1), sazumi_int(0, sazumi_size - 1)]; })
  };
}

function sazumi_solve_canvas(sazumi_task) {
  return sazumi_task.sazumi_points.map(function (sazumi_point) {
    let sazumi_pixel = sazumi_task.sazumi_base;
    sazumi_task.sazumi_rects.forEach(function (sazumi_rect) {
      const sazumi_box = sazumi_rect.sazumi_box;
      if (sazumi_point[0] < sazumi_box[0] || sazumi_point[0] >= sazumi_box[0] + sazumi_box[2] ||
        sazumi_point[1] < sazumi_box[1] || sazumi_point[1] >= sazumi_box[1] + sazumi_box[3]) return;
      sazumi_pixel = sazumi_pixel.map(function (sazumi_value, sazumi_i) {
        const sazumi_next = sazumi_rect.sazumi_color[sazumi_i];
        if (sazumi_rect.sazumi_mode === "multiply") return Math.round(sazumi_value * sazumi_next / 255);
        if (sazumi_rect.sazumi_mode === "lighter") return Math.min(255, sazumi_value + sazumi_next);
        return sazumi_next;
      });
    });
    return sazumi_pixel;
  });
}

function sazumi_check_canvas(sazumi_task, sazumi_result) {
  if (!sazumi_has_keys(sazumi_result, ["sazumi_pixels"]) ||
    !Array.isArray(sazumi_result.sazumi_pixels) || sazumi_result.sazumi_pixels.length !== sazumi_task.sazumi_points.length ||
    !sazumi_result.sazumi_pixels.every(function (sazumi_pixel) { return sazumi_is_numbers(sazumi_pixel, 3, 0, 255); })) return "invalid";
  const sazumi_expected = sazumi_solve_canvas(sazumi_task);
  const sazumi_hits = sazumi_result.sazumi_pixels.filter(function (sazumi_pixel, sazumi_i) {
    return sazumi_pixel.every(function (sazumi_value, sazumi_j) { return Math.abs(sazumi_value - sazumi_expected[sazumi_i][sazumi_j]) <= 6; });
  }).length;
  if (sazumi_hits === sazumi_expected.length) return "ok";
  return sazumi_hits >= sazumi_expected.length - 2 ? "odd" : "bad";
}

function sazumi_make_worker() {
  return {
    sazumi_kind: "worker",
    sazumi_seed: sazumi_int(1, 4294967295),
    sazumi_factor: sazumi_int(1, 2147483647) * 2 + 1,
    sazumi_rounds: sazumi_int(2000, 9000)
  };
}

function sazumi_solve_worker(sazumi_task) {
  let sazumi_x = sazumi_task.sazumi_seed | 0;
  for (let sazumi_i = 0; sazumi_i < sazumi_task.sazumi_rounds; sazumi_i++) {
    sazumi_x = (Math.imul(sazumi_x ^ (sazumi_x >>> 15), sazumi_task.sazumi_factor) + sazumi_i) | 0;
  }
  return sazumi_x >>> 0;
}

function sazumi_check_worker(sazumi_task, sazumi_result) {
  if (!sazumi_has_keys(sazumi_result, ["sazumi_value", "sazumi_agent"]) ||
    !Number.isInteger(sazumi_result.sazumi_value) || !sazumi_is_number(sazumi_result.sazumi_value, 0, 4294967295) ||
    typeof sazumi_result.sazumi_agent !== "string" || sazumi_result.sazumi_agent.length > 512) return "invalid";
  return sazumi_result.sazumi_value === sazumi_solve_worker(sazumi_task) ? "ok" : "bad";
}

function sazumi_make_text() {
  const sazumi_word = function (sazumi_letters, sazumi_count) {
    return sazumi_list(sazumi_count, function () { return sazumi_letters[sazumi_int(0, sazumi_letters.length - 1)]; }).join("");
  };
  const sazumi_pair = sazumi_int(8, 14);
  return {
    sazumi_kind: "text",
    sazumi_mono: sazumi_list(3, function () {
      return { sazumi_text: sazumi_word("ABCDEFGHKLMNPRSTUVXYZabcdeghkmnopqrsuvxyz", sazumi_int(6, 20)), sazumi_size: sazumi_int(20, 48) };
    }),
    sazumi_sans: { sazumi_narrow: sazumi_word("ilj", sazumi_pair), sazumi_wide: sazumi_word("MWQ", sazumi_pair), sazumi_size: sazumi_int(20, 40) }
  };
}

function sazumi_check_text(sazumi_task, sazumi_result) {
  if (!sazumi_has_keys(sazumi_result, ["sazumi_dom", "sazumi_canvas", "sazumi_sans"]) ||
    !sazumi_is_numbers(sazumi_result.sazumi_dom, 3, 0, 20000) ||
    !sazumi_is_numbers(sazumi_result.sazumi_canvas, 3, 0, 20000) ||
    !sazumi_is_numbers(sazumi_result.sazumi_sans, 2, 0, 20000)) return "invalid";
  const sazumi_advance = function (sazumi_values) {
    return sazumi_values.map(function (sazumi_value, sazumi_i) {
      return sazumi_value / (sazumi_task.sazumi_mono[sazumi_i].sazumi_text.length * sazumi_task.sazumi_mono[sazumi_i].sazumi_size);
    });
  };
  const sazumi_dom = sazumi_advance(sazumi_result.sazumi_dom);
  const sazumi_canvas = sazumi_advance(sazumi_result.sazumi_canvas);
  const sazumi_all = sazumi_dom.concat(sazumi_canvas);
  if (Math.min.apply(null, sazumi_all) < 0.2 || Math.max.apply(null, sazumi_all) > 1.6) return "bad";
  const sazumi_even = function (sazumi_values) { return Math.max.apply(null, sazumi_values) / Math.min.apply(null, sazumi_values) <= 1.06; };
  const sazumi_sane = Math.max.apply(null, sazumi_canvas) <= 0.8 && sazumi_even(sazumi_dom) && sazumi_even(sazumi_canvas) && sazumi_even(sazumi_all) &&
    sazumi_result.sazumi_sans[0] > 0 && sazumi_result.sazumi_sans[1] > sazumi_result.sazumi_sans[0] * 1.5;
  return sazumi_sane ? "ok" : "odd";
}

function sazumi_make_loop() {
  return {
    sazumi_kind: "loop",
    sazumi_steps: sazumi_shuffle(["sync", "micro", "nested", "macro"].concat(sazumi_list(sazumi_int(3, 5), function () {
      return ["sync", "micro", "nested", "macro"][sazumi_int(0, 3)];
    }))),
    sazumi_delays: sazumi_list(sazumi_int(2, 3), function () { return sazumi_int(25, 80); })
  };
}

function sazumi_solve_loop(sazumi_task) {
  return ["sync", "micro", "nested", "macro"].reduce(function (sazumi_out, sazumi_kind) {
    sazumi_task.sazumi_steps.forEach(function (sazumi_step, sazumi_i) {
      if (sazumi_step === sazumi_kind) sazumi_out.push(sazumi_i);
    });
    return sazumi_out;
  }, []);
}

function sazumi_loop_ms(sazumi_task) {
  return sazumi_task.sazumi_delays.reduce(function (sazumi_a, sazumi_b) { return sazumi_a + sazumi_b; }, 0);
}

function sazumi_check_loop(sazumi_task, sazumi_result, sazumi_elapsed_ms) {
  if (!sazumi_has_keys(sazumi_result, ["sazumi_order", "sazumi_waits"]) ||
    !sazumi_is_numbers(sazumi_result.sazumi_order, sazumi_task.sazumi_steps.length, 0, 20) ||
    !sazumi_is_numbers(sazumi_result.sazumi_waits, sazumi_task.sazumi_delays.length, 0, 600000)) return "invalid";
  const sazumi_expected = sazumi_solve_loop(sazumi_task);
  if (!sazumi_result.sazumi_order.every(function (sazumi_value, sazumi_i) { return sazumi_value === sazumi_expected[sazumi_i]; })) return "bad";
  if (sazumi_elapsed_ms < sazumi_loop_ms(sazumi_task) - 5) return "bad";
  const sazumi_sum = sazumi_result.sazumi_waits.reduce(function (sazumi_a, sazumi_b) { return sazumi_a + sazumi_b; }, 0);
  const sazumi_real = sazumi_sum <= sazumi_elapsed_ms + 250 && sazumi_result.sazumi_waits.every(function (sazumi_wait, sazumi_i) {
    return sazumi_wait >= sazumi_task.sazumi_delays[sazumi_i] - 3;
  });
  return sazumi_real ? "ok" : "odd";
}

const sazumi_makers = {
  layout: sazumi_make_layout,
  canvas: sazumi_make_canvas,
  worker: sazumi_make_worker,
  text: sazumi_make_text,
  loop: sazumi_make_loop
};

const sazumi_checkers = {
  layout: sazumi_check_layout,
  canvas: sazumi_check_canvas,
  worker: sazumi_check_worker,
  text: sazumi_check_text,
  loop: sazumi_check_loop
};

function sazumi_make_tasks() {
  const sazumi_exact = sazumi_shuffle(["layout", "canvas", "worker"]).slice(0, 2);
  const sazumi_ranged = sazumi_shuffle(["text", "loop"]).slice(0, sazumi_int(1, 2));
  return sazumi_shuffle(sazumi_exact.concat(sazumi_ranged)).map(function (sazumi_kind) { return sazumi_makers[sazumi_kind](); });
}

function sazumi_check_tasks(sazumi_tasks, sazumi_results, sazumi_elapsed_ms) {
  if (!Array.isArray(sazumi_results) || sazumi_results.length !== sazumi_tasks.length) return null;
  const sazumi_checks = sazumi_tasks.map(function (sazumi_task, sazumi_i) {
    return {
      sazumi_kind: sazumi_task.sazumi_kind,
      sazumi_verdict: sazumi_results[sazumi_i] === null
        ? "bad"
        : sazumi_checkers[sazumi_task.sazumi_kind](sazumi_task, sazumi_results[sazumi_i], sazumi_elapsed_ms)
    };
  });
  return sazumi_checks.some(function (sazumi_check) { return sazumi_check.sazumi_verdict === "invalid"; }) ? null : sazumi_checks;
}

module.exports = {
  sazumi_make_tasks: sazumi_make_tasks,
  sazumi_check_tasks: sazumi_check_tasks,
  sazumi_has_keys: sazumi_has_keys,
  sazumi_is_number: sazumi_is_number,
  sazumi_makers: sazumi_makers,
  sazumi_solve_layout: sazumi_solve_layout,
  sazumi_solve_canvas: sazumi_solve_canvas,
  sazumi_solve_worker: sazumi_solve_worker,
  sazumi_solve_loop: sazumi_solve_loop
};
