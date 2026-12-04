const { getAgentApiKey } = require('../config/secrets');

const agentAuthMiddleware = (req, res, next) => {
  const agentKey = req.headers['x-agent-key'];
  const configuredKey = getAgentApiKey();

  if (!agentKey) {
    return res.status(401).json({
      success: false,
      message: 'Falta la cabecera de autenticación x-agent-key requerida para agentes.'
    });
  }

  if (agentKey !== configuredKey) {
    return res.status(403).json({
      success: false,
      message: 'Clave de agente (x-agent-key) no autorizada o inválida.'
    });
  }

  next();
};

module.exports = agentAuthMiddleware;
