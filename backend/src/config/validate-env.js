const config = require('./index');

const validateEnvironment = () => {
  const required = [
    ['database.uri', config.database.uri],
    ['jwt.accessSecret', config.jwt.accessSecret],
    ['jwt.refreshSecret', config.jwt.refreshSecret],
    ['whatsapp.verifyToken', config.whatsapp.verifyToken]
  ];

  const missing = required
    .filter((item) => !item[1])
    .map((item) => item[0]);

  if (missing.length) {
    throw new Error(`Missing required environment configuration: ${missing.join(', ')}`);
  }
};

module.exports = validateEnvironment;
