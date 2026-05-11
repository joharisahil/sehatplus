const express = require('express');

const departmentController = require('../controllers/department.controller');
const { authenticate, authorize, requireActiveSubscription } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const validate = require('../middleware/validate.middleware');
const {
  createDepartmentValidation,
  updateDepartmentValidation,
  departmentIdValidation,
  listDepartmentsValidation
} = require('../validators/department.validation');

const router = express.Router();

router.use(authenticate, requireActiveSubscription, authorize('tenant_admin', 'receptionist'));

router.post('/', validate(createDepartmentValidation), asyncHandler(departmentController.createDepartment));
router.get('/', validate(listDepartmentsValidation), asyncHandler(departmentController.listDepartments));
router.patch('/:departmentId', validate(updateDepartmentValidation), asyncHandler(departmentController.updateDepartment));
router.delete('/:departmentId', validate(departmentIdValidation), asyncHandler(departmentController.deleteDepartment));

module.exports = router;
