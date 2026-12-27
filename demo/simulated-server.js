(function () {
  "use strict";

  const sazumi_real_fetch = window.fetch.bind(window);
  const sazumi_puzzles = new Map();
  window.sazumi_demo_bits = 13;

  function sazumi_hex(sazumi_bytes) {
    return Array.from(crypto.getRandomValues(new Uint8Array(sazumi_bytes)), function (sazumi_byte) {
      return sazumi_byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function sazumi_reply(sazumi_body) {
    return Promise.resolve(new Response(JSON.stringify(sazumi_body), { headers: { "Content-Type": "application/json" } }));
  }

  window.fetch = function (sazumi_url, sazumi_init) {
    if (sazumi_url === "simulated:challenge") {
      const sazumi_id = sazumi_hex(16);
      const sazumi_out = {
        sazumi_success: true,
        sazumi_id: sazumi_id,
        sazumi_pow_bits: window.sazumi_demo_bits,
        sazumi_tasks: [{ sazumi_kind: "worker", sazumi_seed: 7, sazumi_factor: 16777619, sazumi_rounds: 2000 }],
        sazumi_expires_ms: 120000
      };
      if (JSON.parse(sazumi_init.body).sazumi_puzzle) {
        sazumi_out.sazumi_puzzle = {
          x: 150 + Math.round(Math.random() * 130),
          y: 60 + Math.round(Math.random() * 40),
          palette: Math.floor(Math.random() * 3)
        };
        sazumi_puzzles.set(sazumi_id, sazumi_out.sazumi_puzzle.x);
      }
      return sazumi_reply(sazumi_out);
    }
    if (sazumi_url === "simulated:verify") {
      const sazumi_body = JSON.parse(sazumi_init.body);
      const sazumi_x = sazumi_puzzles.get(sazumi_body.sazumi_id);
      sazumi_puzzles.delete(sazumi_body.sazumi_id);
      return sazumi_reply(sazumi_x !== undefined && Math.abs(sazumi_body.sazumi_puzzle_x - sazumi_x) > 5.6
        ? { sazumi_success: false, sazumi_error: "puzzle_mismatch" }
        : { sazumi_success: true, sazumi_token: "demo_no_protection_" + sazumi_hex(8), sazumi_expires_ms: 120000 });
    }
    return sazumi_real_fetch(sazumi_url, sazumi_init);
  };
})();
