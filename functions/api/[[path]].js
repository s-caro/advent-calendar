// Cloudflare Pages Function: every request to /api/* goes to the router.
import { handle } from '../../src/server/router.js';

export const onRequest = (context) => handle(context.request, context.env);
