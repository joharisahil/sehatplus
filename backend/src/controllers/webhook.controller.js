const { StatusCodes } = require('http-status-codes');

const config = require('../config');
const ApiError = require('../utils/api-error');
const { sendSuccess } = require('../utils/api-response');
const whatsappFlowService = require('../services/whatsapp-flow.service');

const verifyWebhook = (req, res, next) => {
  const mode =
    req.query['hub.mode'] ||
    req.query.hub_mode;

  const token =
    req.query['hub.verify_token'] ||
    req.query.hub_verify_token;

  const challenge =
    req.query['hub.challenge'] ||
    req.query.hub_challenge;

  console.log({
    mode,
    token,
    challenge,
    backendToken: config.whatsapp.verifyToken
  });

  if (mode !== 'subscribe' || token !== config.whatsapp.verifyToken) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'Webhook verification failed'));
  }

  return res.status(StatusCodes.OK).send(challenge);
};

const receiveWebhook = async (req, res) => {
  if (req.webhookIgnored) {
    return sendSuccess(res, {
      statusCode: StatusCodes.ACCEPTED,
      message: 'Webhook ignored because tenant subscription is inactive',
      data: {
        tenantId: req.tenantId,
        ignored: true
      }
    });
  }

  const result = await whatsappFlowService.handleIncomingWebhook(req.tenant, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.ACCEPTED,
    message: 'Webhook payload processed',
    data: result
  });
};

module.exports = {
  verifyWebhook,
  receiveWebhook
};
