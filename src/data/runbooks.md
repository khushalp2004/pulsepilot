# PulsePilot Internal Engineering Runbooks
*CONFIDENTIAL - FOR INTERNAL USE ONLY*

## Incident: Database Pool Exhaustion (DB_POOL_EXHAUSTED)
**Symptoms:** 
- `504` Gateway Timeouts
- Error messages containing `db_pool`, `postgres`, or `remaining connection slots`.
- Spikes in response latency above 2000ms.

**Root Cause:** The primary PostgreSQL cluster has run out of available connection slots because microservices are not returning idle connections to the pool fast enough.

**Official Mitigation Protocol:**
1. Do NOT manually restart the database, this will cause a cascade failure.
2. Immediately access the AWS RDS Console and scale the PgBouncer max_client_conn limit to `500`.
3. In your microservice deployment, set the `PRISMA_CONNECTION_LIMIT` to `10`.
4. Flush the Redis cache (`npm run db:flush`) to clear stale session locks that might be holding DB threads open.

---

## Incident: Payment Gateway Latency (CHECKOUT_SPIKE)
**Symptoms:**
- `503` Service Unavailable errors.
- Error messages containing `stripe`, `payment`, or `stripe.com latency limit exceeded`.
- Only affects the Checkout API.

**Root Cause:** Third-party API rate limiting from Stripe due to an unexpected surge in checkout traffic.

**Official Mitigation Protocol:**
1. Manually trip the circuit breaker in the API Gateway for the `/payments/charge` route.
2. Enable the SQS Offline Queueing System to temporarily store checkout requests.
3. Once the Stripe API recovers (monitor status.stripe.com), process the SQS dead-letter queue via the `npm run process:sqs` script.

---

## Incident: Auth & Redis Desynchronization (AUTH_LATENCY)
**Symptoms:**
- Error messages containing `redis`, `cache`, or `session lookups timeout`.
- Authentication failures on the Auth Gateway.

**Root Cause:** The Redis Session Store replica is experiencing replication lag and query lock contention.

**Official Mitigation Protocol:**
1. Access the ElastiCache console and enable the `volatile-lru` eviction policy.
2. Force a rolling restart of the Auth Service pods in Kubernetes.
3. Issue a temporary local JWT fallback strategy by setting `ENABLE_LOCAL_JWT_CACHE=true` in Vercel.
