import { createApiApp } from "../src/server/app.js";

// Express app exported as a Vercel Serverless Function.
// Relative imports use .js extensions for strict Node.js ESM compatibility.
const app = createApiApp();

export default app;
