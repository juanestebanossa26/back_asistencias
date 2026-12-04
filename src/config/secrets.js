const DEV_JWT_FALLBACK = 'super_secret_jwt_sst_token_2026_pausas_activas_segura';
const DEV_AGENT_KEY_FALLBACK = 'sst_agent_secure_key_2026_xyz987';

function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET debe estar configurado en variables de entorno en producción.');
  }
  return DEV_JWT_FALLBACK;
}

function getAgentApiKey() {
  if (process.env.AGENT_API_KEY) {
    return process.env.AGENT_API_KEY;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AGENT_API_KEY debe estar configurado en variables de entorno en producción.');
  }
  return DEV_AGENT_KEY_FALLBACK;
}

module.exports = {
  getJwtSecret,
  getAgentApiKey
};
