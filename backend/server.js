import { env, isGeminiConfigured, validateRuntimeEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

async function startServer() {
  try {
    validateRuntimeEnv();
    await connectDB(env.mongodbUri);

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`AI Career Compass API listening on port ${env.port} (${env.nodeEnv})`);
      if (!isGeminiConfigured()) {
        console.warn(
          'Notice: GEMINI_API_KEY is not configured. Rule-based career matching works normally; add GEMINI_API_KEY in backend/.env to enable AI explanations and AI Career Assistant.'
        );
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
