const { StatusCodes } = require('http-status-codes');

const config = require('../config');
const ApiError = require('../utils/api-error');
const logger = require('../utils/logger');

class WhatsAppCloudService {
  buildMessagesUrl(phoneNumberId) {
    return `${config.whatsapp.apiBaseUrl}/${config.whatsapp.apiVersion}/${phoneNumberId}/messages`;
  }

  async sendRequest(tenant, payload) {
    const response = await fetch(this.buildMessagesUrl(tenant.phoneNumberId), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tenant.accessToken}`
      },
      body: JSON.stringify(payload)
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      logger.error('WhatsApp Cloud API request failed', {
        statusCode: response.status,
        body,
        tenantId: tenant._id?.toString()
      });

      throw new ApiError(
        StatusCodes.BAD_GATEWAY,
        'WhatsApp Cloud API request failed',
        body?.error || body
      );
    }

    return body;
  }

  sendTextMessage(tenant, to, body) {
    return this.sendRequest(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        preview_url: false,
        body
      }
    });
  }

  sendButtonMessage(tenant, to, body, buttons) {
    return this.sendRequest(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: body },
        action: {
          buttons: buttons.map((button) => ({
            type: 'reply',
            reply: {
              id: button.id,
              title: button.title
            }
          }))
        }
      }
    });
  }

  sendListMessage(tenant, to, body, buttonText, sections) {
    return this.sendRequest(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'interactive',
      interactive: {
        type: 'list',
        body: { text: body },
        action: {
          button: buttonText,
          sections
        }
      }
    });
  }
}

module.exports = new WhatsAppCloudService();
