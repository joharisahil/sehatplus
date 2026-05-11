# Backend Foundation Architecture

## Principles

- CommonJS modules for consistency across the codebase.
- Thin controllers with orchestration delegated to services.
- Repository pattern to isolate persistence concerns.
- Tenant-aware collections using `tenantId` on all tenant-owned documents.
- Centralized error handling, request logging, and security middleware.

## Multi-Tenant Strategy

- `Tenant` is the root entity for each clinic or hospital.
- WhatsApp webhook tenant resolution happens via `metadata.phone_number_id`.
- All tenant-owned models include `tenantId` and should always be queried through tenant-aware repositories or service methods.
- Dashboard authentication embeds `tenantId` in JWT claims to maintain strict data isolation.

## Coding Standards

- Use async/await only.
- Keep business rules out of routes.
- Validate input at route boundaries before entering services.
- Prefer explicit indexes for high-volume query paths.
- Never query tenant-bound collections without `tenantId`.
