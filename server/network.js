"use strict";

const sazumi_net = require("net");

function sazumi_normalize_ip(sazumi_value) {
  if (typeof sazumi_value !== "string" || sazumi_value.length > 64) return null;
  const sazumi_text = sazumi_value.trim().replace(/%.*$/, "");
  if (sazumi_net.isIPv4(sazumi_text)) return sazumi_text;
  if (!sazumi_net.isIPv6(sazumi_text)) return null;
  const sazumi_canonical = new URL("http://[" + sazumi_text + "]/").hostname.slice(1, -1);
  const sazumi_mapped = sazumi_canonical.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (!sazumi_mapped) return sazumi_canonical;
  const sazumi_high = parseInt(sazumi_mapped[1], 16);
  const sazumi_low = parseInt(sazumi_mapped[2], 16);
  return [sazumi_high >> 8, sazumi_high & 255, sazumi_low >> 8, sazumi_low & 255].join(".");
}

function sazumi_ip_group(sazumi_ip) {
  if (sazumi_net.isIPv4(sazumi_ip)) return sazumi_ip;
  const sazumi_halves = sazumi_ip.split("::");
  const sazumi_head = sazumi_halves[0] ? sazumi_halves[0].split(":") : [];
  const sazumi_tail = sazumi_halves[1] ? sazumi_halves[1].split(":") : [];
  while (sazumi_halves.length > 1 && sazumi_head.length + sazumi_tail.length < 8) sazumi_head.push("0");
  return sazumi_head.concat(sazumi_tail).slice(0, 4).join(":") + "::/64";
}

function sazumi_create_trust(sazumi_cidrs) {
  const sazumi_blocks = new sazumi_net.BlockList();
  sazumi_cidrs.forEach(function (sazumi_cidr) {
    const sazumi_parts = typeof sazumi_cidr === "string" ? sazumi_cidr.split("/") : [];
    const sazumi_ip = sazumi_parts.length === 2 && /^\d{1,3}$/.test(sazumi_parts[1]) ? sazumi_normalize_ip(sazumi_parts[0]) : null;
    const sazumi_prefix = Number(sazumi_parts[1]);
    const sazumi_v4 = sazumi_ip && sazumi_net.isIPv4(sazumi_ip);
    if (!sazumi_ip || sazumi_prefix < 8 || sazumi_prefix > (sazumi_v4 ? 32 : 128)) throw new Error("sazumi_trusted_proxy_invalid");
    sazumi_blocks.addSubnet(sazumi_ip, sazumi_prefix, sazumi_v4 ? "ipv4" : "ipv6");
  });
  return function (sazumi_ip) {
    return sazumi_blocks.check(sazumi_ip, sazumi_net.isIPv4(sazumi_ip) ? "ipv4" : "ipv6");
  };
}

function sazumi_client_ip(sazumi_remote, sazumi_headers, sazumi_header_name, sazumi_is_trusted) {
  const sazumi_direct = sazumi_normalize_ip(sazumi_remote);
  if (!sazumi_direct) return null;
  const sazumi_trusted = sazumi_is_trusted(sazumi_direct);
  const sazumi_value = sazumi_trusted && sazumi_header_name ? sazumi_headers[sazumi_header_name] : undefined;
  if (sazumi_value === undefined) return { sazumi_ip: sazumi_direct, sazumi_trusted: sazumi_trusted };
  if (typeof sazumi_value !== "string" || sazumi_value.length > 2048) return null;
  const sazumi_hops = sazumi_value.split(",").map(sazumi_normalize_ip);
  if (sazumi_header_name === "cf-connecting-ip") {
    return sazumi_hops.length === 1 && sazumi_hops[0] ? { sazumi_ip: sazumi_hops[0], sazumi_trusted: true } : null;
  }
  for (let sazumi_i = sazumi_hops.length - 1; sazumi_i >= 0; sazumi_i--) {
    if (!sazumi_hops[sazumi_i]) return null;
    if (!sazumi_is_trusted(sazumi_hops[sazumi_i])) return { sazumi_ip: sazumi_hops[sazumi_i], sazumi_trusted: true };
  }
  return { sazumi_ip: sazumi_hops[0], sazumi_trusted: true };
}

module.exports = {
  sazumi_normalize_ip: sazumi_normalize_ip,
  sazumi_ip_group: sazumi_ip_group,
  sazumi_create_trust: sazumi_create_trust,
  sazumi_client_ip: sazumi_client_ip
};
