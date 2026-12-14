import { defineEywarian } from '@eywaria/eywarian-core';
import { eywariaTplPureAPI, type EywariaTplPureAPI } from './EywariaTplPureAPI';
import { describeEcosystem } from './ecosystemDemo';
import { setEcosystem } from './eywariaTplPureEcosystem';

export type EywariaTplPurePrivateFields = Record<string, never>;

export const eywariaTplPureDef = defineEywarian<EywariaTplPurePrivateFields, EywariaTplPureAPI>({
  id: 'eywaria-tpl-pure',
  info: {
    name: 'Pure Eywarian App',
    description:
      'The Eywaria-facing entity for this app — every capability the app exposes to the ' +
      'Eywaria server goes through this contract.',
  },
  privateFields: {},
  api: eywariaTplPureAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser.

    This app runs in Node and still uses the client hook, because it registers itself:
    `bootstrapEywariaClient(eywariaTplPureDef)` in `packages/app/src/main.ts`. The runtime that resolves
    the entity is therefore the *server*, across LiteRPC — and a context cannot make that trip.
    `entityMap` is a `Map`, which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so
    the activation fails. Before that refusal it arrived as `{}`, and a controller built from it
    answered `undefined` to every lookup while looking right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('Pure Eywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return { type: 'text', data: `eywaria-tpl-pure received task: ${task.id}` };
    },
  },
});
