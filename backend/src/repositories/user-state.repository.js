const UserState = require('../models/user-state.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class UserStateRepository extends TenantAwareRepository {
  findFlowState(tenantId, channelUserId, stateType) {
    return this.findOneByTenant(tenantId, {
      channelUserId,
      stateType
    });
  }
}

module.exports = new UserStateRepository(UserState);
