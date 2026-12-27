"use strict";

const sazumi_default_weights = {
  sazumi_bad: { layout: 35, worker: 35, canvas: 25, text: 25, loop: 25 },
  sazumi_odd: 10,
  sazumi_worker_agent: 10,
  sazumi_header_changed: 20,
  sazumi_no_fetch_metadata: 15,
  sazumi_tool_agent: 40,
  sazumi_tls_changed: 20,
  sazumi_proxy_bot: 40,
  sazumi_session_failure: 5,
  sazumi_session_failure_max: 20,
  sazumi_ip_failure: 1,
  sazumi_ip_failure_max: 15,
  sazumi_pass_below: 30,
  sazumi_pass_below_after_step: 50,
  sazumi_block_from: 60,
  sazumi_block_bad_count: 2,
  sazumi_max_steps: 3
};

function sazumi_create_policy(sazumi_overrides) {
  const sazumi_w = Object.assign({}, sazumi_default_weights, sazumi_overrides || {});
  Object.keys(sazumi_w).forEach(function (sazumi_key) {
    if (!(sazumi_key in sazumi_default_weights)) throw new Error("sazumi_policy_unknown_" + sazumi_key);
  });

  return {
    sazumi_difficulty: function (sazumi_signals) {
      return 16 + sazumi_signals.sazumi_step * 2 +
        Math.floor(sazumi_signals.sazumi_ip_failures / 10) +
        Math.round(sazumi_signals.sazumi_bot_score * 2);
    },
    sazumi_decide: function (sazumi_signals) {
      const sazumi_reasons = [];
      let sazumi_score = 0;
      const sazumi_raise = function (sazumi_points, sazumi_reason) {
        if (!sazumi_points) return;
        sazumi_score += sazumi_points;
        sazumi_reasons.push(sazumi_reason);
      };
      sazumi_signals.sazumi_checks.forEach(function (sazumi_check) {
        if (sazumi_check.sazumi_verdict === "bad") sazumi_raise(sazumi_w.sazumi_bad[sazumi_check.sazumi_kind], "bad_" + sazumi_check.sazumi_kind);
        if (sazumi_check.sazumi_verdict === "odd") sazumi_raise(sazumi_w.sazumi_odd, "odd_" + sazumi_check.sazumi_kind);
      });
      if (sazumi_signals.sazumi_worker_agent_mismatch) sazumi_raise(sazumi_w.sazumi_worker_agent, "worker_agent");
      if (sazumi_signals.sazumi_header_changed) sazumi_raise(sazumi_w.sazumi_header_changed, "header_changed");
      if (sazumi_signals.sazumi_no_fetch_metadata) sazumi_raise(sazumi_w.sazumi_no_fetch_metadata, "no_fetch_metadata");
      if (sazumi_signals.sazumi_tool_agent) sazumi_raise(sazumi_w.sazumi_tool_agent, "tool_agent");
      if (sazumi_signals.sazumi_tls_changed) sazumi_raise(sazumi_w.sazumi_tls_changed, "tls_changed");
      sazumi_raise(Math.round(sazumi_signals.sazumi_bot_score * sazumi_w.sazumi_proxy_bot), "proxy_bot");
      sazumi_raise(Math.min(sazumi_w.sazumi_session_failure_max, sazumi_signals.sazumi_session_failures * sazumi_w.sazumi_session_failure), "session_failures");
      sazumi_raise(Math.min(sazumi_w.sazumi_ip_failure_max, sazumi_signals.sazumi_ip_failures * sazumi_w.sazumi_ip_failure), "ip_failures");

      const sazumi_bad_count = sazumi_signals.sazumi_checks.filter(function (sazumi_check) { return sazumi_check.sazumi_verdict === "bad"; }).length;
      const sazumi_limit = sazumi_signals.sazumi_step > 0 ? sazumi_w.sazumi_pass_below_after_step : sazumi_w.sazumi_pass_below;
      let sazumi_level = "medium";
      if (sazumi_score >= sazumi_w.sazumi_block_from || sazumi_bad_count >= sazumi_w.sazumi_block_bad_count) sazumi_level = "high";
      else if (sazumi_score < sazumi_limit) sazumi_level = "low";
      else if (sazumi_signals.sazumi_step >= sazumi_w.sazumi_max_steps) sazumi_level = "high";
      return { sazumi_level: sazumi_level, sazumi_score: sazumi_score, sazumi_reasons: sazumi_reasons };
    }
  };
}

module.exports = { sazumi_create_policy: sazumi_create_policy };
