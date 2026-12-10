import dotenv from 'dotenv';

dotenv.config();

const PLACEHOLDER_KEYS = new Set([
  '',
  'your_gemini_api_key_here',
  'your-gemini-api-key',
  'REPLACE_ME',
]);

export const env = {
  get port() {
    return Number(process.env.PORT) || 5000;
  },
  get nodeEnv() {
    return process.env.NODE_ENV || 'development';
  },
  get mongodbUri() {
    return process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-career-compass';
  },
  get jwtSecret() {
    if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
      return process.env.JWT_SECRET.trim();
    }
    if (process.env.NODE_ENV === 'test') {
      return 'test-only-secret-key-do-not-use-in-prod';
    }
    if ((process.env.NODE_ENV || 'development') === 'development') {
      return 'local-dev-only-jwt-secret-set-JWT_SECRET-in-env';
    }
    return '';
  },
  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN || '7d';
  },
  get clientUrl() {
    return process.env.CLIENT_URL || 'http://localhost:5173';
  },
  get geminiApiKey() {
    return (process.env.GEMINI_API_KEY || '').trim();
  },
  get geminiModel() {
    return (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  },
  get adminName() {
    return (process.env.ADMIN_NAME || 'Compass Admin').trim();
  },
  get adminEmail() {
    return (process.env.ADMIN_EMAIL || '').trim();
  },
  get adminPassword() {
    return process.env.ADMIN_PASSWORD || '';
  },
};

/**
 * Returns true if a non-placeholder Gemini API key is configured.
 */
export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && !PLACEHOLDER_KEYS.has(env.geminiApiKey));
}

/**
 * Validates critical runtime environment configuration at server startup.
 */
export function validateRuntimeEnv() {
  const rawJwt = (process.env.JWT_SECRET || '').trim();
  if (!rawJwt || rawJwt.length < 16) {
    if (env.nodeEnv === 'production') {
      throw new Error('JWT_SECRET must be set to a strong secret (at least 16 characters) in production.');
    }
    console.warn(
      'Warning: JWT_SECRET is not set in backend/.env. Using a temporary development fallback; set a strong JWT_SECRET before deploying.'
    );
  }
}
