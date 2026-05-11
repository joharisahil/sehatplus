const parseOrigins = (value) => {
  if (!value) {
    return ['*'];
  }

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  trustProxy: Number(process.env.TRUST_PROXY) || 1,
  app: {
    name: process.env.APP_NAME || 'WhatsApp Appointment SaaS',
    baseUrl: process.env.APP_BASE_URL || 'http://localhost:5000'
  },
  api: {
    prefix: process.env.API_PREFIX || '/api/v1'
  },
  database: {
    uri: process.env.MONGODB_URI,
    maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE) || 100,
    minPoolSize: Number(process.env.MONGODB_MIN_POOL_SIZE) || 10,
    serverSelectionTimeoutMs: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS) || 5000,
    socketTimeoutMs: Number(process.env.MONGODB_SOCKET_TIMEOUT_MS) || 45000
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },
  superAdmin: {
    name: process.env.SUPER_ADMIN_NAME,
    email: process.env.SUPER_ADMIN_EMAIL,
    password: process.env.SUPER_ADMIN_PASSWORD
  },
  cors: {
    origins: parseOrigins(process.env.CORS_ORIGIN)
  },
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 200,
    webhookMax: Number(process.env.WEBHOOK_RATE_LIMIT_MAX) || 1000
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    logRequestBody: process.env.LOG_REQUEST_BODY === 'true'
  },
  pagination: {
    defaultPage: Number(process.env.DEFAULT_PAGE) || 1,
    defaultLimit: Number(process.env.DEFAULT_LIMIT) || 20,
    maxLimit: Number(process.env.MAX_LIMIT) || 100
  },
  whatsapp: {
    verifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
    apiBaseUrl: process.env.WHATSAPP_API_BASE_URL || 'https://graph.facebook.com',
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
    sessionTtlMinutes: Number(process.env.WHATSAPP_SESSION_TTL_MINUTES) || 30
  }
};
