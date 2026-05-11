const express = require('express');

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const tenantRoutes = require('./tenant.routes');
const webhookRoutes = require('./webhook.routes');
const slotRoutes = require('./slot.routes');
const appointmentRoutes = require('./appointment.routes');
const leaveRoutes = require('./leave.routes');
const departmentRoutes = require('./department.routes');
const doctorRoutes = require('./doctor.routes');
const dashboardRoutes = require('./dashboard.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);
router.use('/slots', slotRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/leaves', leaveRoutes);
router.use('/departments', departmentRoutes);
router.use('/doctors', doctorRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/webhooks/whatsapp', webhookRoutes);

module.exports = router;
