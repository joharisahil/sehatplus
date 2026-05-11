const config = require('../config');
const { BOOKING_FLOW_STEPS, USER_STATE_TYPES } = require('../constants/enums');
const userStateRepository = require('../repositories/user-state.repository');

class WhatsAppSessionService {
  buildExpiryDate() {
    return new Date(Date.now() + config.whatsapp.sessionTtlMinutes * 60 * 1000);
  }

  async getOrCreateSession(tenantId, channelUserId) {
    const existing = await userStateRepository.findFlowState(
      tenantId,
      channelUserId,
      USER_STATE_TYPES.WHATSAPP_BOOKING_FLOW
    );

    if (existing) {
      return existing;
    }

    return userStateRepository.createForTenant(tenantId, {
      channelUserId,
      stateType: USER_STATE_TYPES.WHATSAPP_BOOKING_FLOW,
      currentStep: BOOKING_FLOW_STEPS.IDLE,
      sessionStartedAt: new Date(),
      lastInteractionAt: new Date(),
      expiresAt: this.buildExpiryDate(),
      payload: {}
    });
  }

  isExpired(session) {
    return Boolean(session?.expiresAt && session.expiresAt.getTime() <= Date.now());
  }

  async touchSession(session) {
    session.lastInteractionAt = new Date();
    session.expiresAt = this.buildExpiryDate();
    await session.save();
    return session;
  }

  async transitionSession(session, nextStep, payload = null) {
    session.currentStep = nextStep;
    session.lastInteractionAt = new Date();
    session.expiresAt = this.buildExpiryDate();

    if (payload) {
      session.payload = {
        ...session.payload,
        ...payload
      };
    }

    await session.save();
    return session;
  }

  async resetSession(session) {
    session.currentStep = BOOKING_FLOW_STEPS.IDLE;
    session.payload = {};
    session.sessionStartedAt = new Date();
    session.lastInteractionAt = new Date();
    session.expiresAt = this.buildExpiryDate();
    await session.save();
    return session;
  }
}

module.exports = new WhatsAppSessionService();
