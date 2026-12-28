import { createApiApp } from "./app";

// Express app bundled into api/index.js by esbuild for Vercel Serverless Functions.
const app = createApiApp();

export default app;
