import "./captcha.js";

const sazumi_core = globalThis.sazumi_captcha;

export const sazumi_version = sazumi_core.sazumi_version;
export const sazumi_render = sazumi_core.sazumi_render;
export const sazumi_init = sazumi_core.sazumi_render;
export const sazumi_protect = sazumi_core.sazumi_protect;
export const sazumi_auto_mount = sazumi_core.sazumi_auto_mount;
export const sazumi_verify = sazumi_core.sazumi_verify;
export const sazumi_get_token = sazumi_core.sazumi_get_token;
export const sazumi_get_telemetry = sazumi_core.sazumi_get_telemetry;
export const sazumi_verify_token_local = sazumi_core.sazumi_verify_token_local;
export const sazumi_set_theme = sazumi_core.sazumi_set_theme;
export const sazumi_set_accent = sazumi_core.sazumi_set_accent;
export const sazumi_reset = sazumi_core.sazumi_reset;
export const sazumi_destroy = sazumi_core.sazumi_destroy;
export const sazumi_sha256 = sazumi_core.sazumi_sha256;

export default sazumi_core;

