import { createApiApp } from "../src/server/app";

// Shared Express API exported directly as a Vercel Serverless Function.
// All /api/* requests are rewritten here via vercel.json.
const app = createApiApp();

export default app;
