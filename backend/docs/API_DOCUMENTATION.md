# API Documentation

## Base URL

`{APP_BASE_URL}{API_PREFIX}`

Example:

`http://localhost:5000/api/v1`

## Authentication

- Dashboard APIs require `Authorization: Bearer <access_token>`
- Multi-tenant dashboard access is resolved from JWT `tenantId`
- WhatsApp webhooks resolve tenant using `metadata.phone_number_id`

## Core Modules

### Auth

- `POST /auth/login`
- `GET /auth/me`

### Tenant Management

- `POST /tenants`
- `GET /tenants`
- `GET /tenants/:tenantId`
- `PATCH /tenants/:tenantId/enable`
- `PATCH /tenants/:tenantId/disable`
- `DELETE /tenants/:tenantId`

### WhatsApp Webhook

- `GET /webhooks/whatsapp`
- `POST /webhooks/whatsapp`

### Slots

- `POST /slots/generate`
- `GET /slots/doctor/:doctorId`
- `GET /slots/date`

Filters:

- `date`
- `doctorId`
- `startDate`
- `endDate`

### Appointments

- `POST /appointments`
- `PATCH /appointments/:appointmentId/cancel`
- `GET /appointments/upcoming`
- `GET /appointments/past`

### Leaves

- `POST /leaves`
- `GET /leaves`
- `PATCH /leaves/:leaveId/cancel`

### Departments

- `POST /departments`
- `GET /departments`
- `PATCH /departments/:departmentId`
- `DELETE /departments/:departmentId`

### Doctors

- `POST /doctors`
- `GET /doctors`
- `PATCH /doctors/:doctorId`
- `DELETE /doctors/:doctorId`

### Dashboard

- `GET /dashboard/overview`
- `GET /dashboard/appointments/today`
- `GET /dashboard/appointments/upcoming`
- `GET /dashboard/appointments/past`
- `GET /dashboard/statistics/appointments`
- `GET /dashboard/statistics/revenue`
- `GET /dashboard/search/patients`
- `GET /dashboard/search/doctors`

Dashboard appointment filters:

- `page`
- `limit`
- `doctorId`
- `patientId`
- `departmentId`
- `status`
- `dateFrom`
- `dateTo`

## Standard Response

### Success

```json
{
  "success": true,
  "message": "Request successful",
  "data": {},
  "meta": {},
  "timestamp": "2026-05-07T12:00:00.000Z"
}
```

### Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [],
  "requestId": "uuid",
  "timestamp": "2026-05-07T12:00:00.000Z"
}
```

## Pagination

List endpoints support:

- `page`
- `limit`

Response meta includes:

- `page`
- `limit`
- `total`
- `totalPages`
- `hasNextPage`
- `hasPreviousPage`
