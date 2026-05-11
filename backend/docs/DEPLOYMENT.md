# Deployment Instructions

## Recommended Production Topology

- 1 load balancer or API gateway
- Multiple stateless Node.js API instances
- Managed MongoDB cluster with replica set
- Centralized log aggregation
- Secure secrets manager for environment variables

## Environment Setup

1. Copy `.env.example` to `.env`
2. Set strong JWT secrets
3. Configure production MongoDB URI
4. Configure WhatsApp webhook verify token
5. Configure super admin bootstrap credentials
6. Set `NODE_ENV=production`

## Install And Run

```bash
npm install
npm start
```

## Reverse Proxy

- Put the app behind Nginx, HAProxy, or a cloud load balancer
- Preserve `X-Forwarded-For`
- Keep HTTPS termination at the edge

## Scaling Notes

- Keep API instances stateless
- Scale horizontally across many Node.js processes or containers
- Use MongoDB connection pooling from environment settings
- Keep webhook retries idempotent
- Monitor slow queries and add targeted indexes per tenant growth patterns

## Operational Best Practices

- Disable request body logging in production unless needed for debugging
- Rotate JWT secrets and WhatsApp access tokens safely
- Back up MongoDB regularly
- Add uptime checks for `/health`
- Add PM2, Docker, or orchestrator-based restart policies

## Suggested Next Production Steps

- Add Redis for caching and distributed rate limiting
- Add background job processing for reminders and webhook retries
- Add OpenTelemetry or APM instrumentation
- Add CI/CD with lint, tests, and migration checks
