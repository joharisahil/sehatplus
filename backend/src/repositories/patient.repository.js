const Patient = require('../models/patient.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class PatientRepository extends TenantAwareRepository {
  findByPhone(tenantId, phone) {
    return this.findOneByTenant(tenantId, { phone });
  }
}

module.exports = new PatientRepository(Patient);
