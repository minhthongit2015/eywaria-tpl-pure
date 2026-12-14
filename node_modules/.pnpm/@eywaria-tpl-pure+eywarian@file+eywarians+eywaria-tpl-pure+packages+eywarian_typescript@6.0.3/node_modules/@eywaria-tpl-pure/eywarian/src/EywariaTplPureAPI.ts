import { materializeAPI } from '@eywaria/eywaria-core/communication/api';
import { eywariaTplPureCoreAPI, type EywariaTplPureCoreAPI } from '@eywaria-tpl-pure/core';

/**
 * Public API this app exposes to the rest of the Eywaria ecosystem via `eywarian.api`.
 * Core-owned capabilities are exposed under the short `core` branch so the contract can
 * scale into nested module APIs without flattening every capability onto one object.
 */
export interface EywariaTplPureAPI {
  core: EywariaTplPureCoreAPI;
}

/*
  materializeAPI, not APIProxy.wrap: this definition is registered across LiteRPC, whose walk reads
  a value's own enumerable properties only. A class instance keeps
  its methods on a prototype, so `APIProxy.wrap` publishes an api that arrives empty — it registers,
  resolves, and offers nothing, with nothing reporting it. See `eywaria/technical-docs/architecture/
  live-objects-over-literpc.md`.
*/
export const eywariaTplPureAPI = materializeAPI<EywariaTplPureAPI>({
  core: eywariaTplPureCoreAPI,
});
