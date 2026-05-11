const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  TENANT_ADMIN: 'tenant_admin',
  RECEPTIONIST: 'receptionist'
};

const SUBSCRIPTION_STATUSES = {
  TRIAL: 'trial',
  ACTIVE: 'active',
  PAST_DUE: 'past_due',
  SUSPENDED: 'suspended',
  CANCELLED: 'cancelled'
};

const APPOINTMENT_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show'
};

const SLOT_STATUSES = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  BOOKED: 'booked',
  BLOCKED: 'blocked',
  ON_LEAVE: 'on_leave'
};

const USER_STATE_TYPES = {
  WHATSAPP_BOOKING_FLOW: 'whatsapp_booking_flow',
  DASHBOARD_SESSION_FLOW: 'dashboard_session_flow'
};

const WHATSAPP_MESSAGE_TYPES = {
  TEXT: 'text',
  BUTTON: 'button',
  INTERACTIVE: 'interactive'
};

const WHATSAPP_INTERACTIVE_TYPES = {
  BUTTON_REPLY: 'button_reply',
  LIST_REPLY: 'list_reply'
};

const BOOKING_FLOW_STEPS = {
  IDLE: 'idle',
  MAIN_MENU: 'main_menu',
  DATE_SELECTION: 'date_selection',
  DOCTOR_SELECTION: 'doctor_selection',
  SLOT_SELECTION: 'slot_selection',
  CONFIRMATION: 'confirmation',
  CANCEL_SELECTION: 'cancel_selection'
};

const LEAVE_STATUSES = {
  SCHEDULED: 'scheduled',
  CANCELLED: 'cancelled'
};

module.exports = {
  USER_ROLES,
  SUBSCRIPTION_STATUSES,
  APPOINTMENT_STATUSES,
  SLOT_STATUSES,
  USER_STATE_TYPES,
  WHATSAPP_MESSAGE_TYPES,
  WHATSAPP_INTERACTIVE_TYPES,
  BOOKING_FLOW_STEPS,
  LEAVE_STATUSES
};
