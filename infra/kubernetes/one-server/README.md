# Single-server Kubernetes deployment

This overlay is a starting point for a single Linux server running k3s with
Traefik and the `local-path` StorageClass. It runs one backend replica, one
dashboard replica, PostgreSQL and Redis. It does not provide high availability;
server loss also makes its local volumes unavailable. Configure and verify
backups to another machine or object storage before storing important data.

## Prepare

1. Install k3s, cert-manager and Argo CD on the server. Keep Kubernetes API,
   Argo CD and data services private; expose only HTTP/HTTPS as needed.
2. Copy `domains.env.example` to `domains.env` on the server. Set `API_DOMAIN`
   and `ADMIN_DOMAIN` in `domains.env` to the actual public
   hostnames (without `https://`, ports, paths or quotes), and configure matching
   DNS. Kustomize inserts them into Ingress, TLS, backend URLs and the dashboard
   runtime ConfigMap. `domains.env` is excluded from Git. Replace the TTBooking placeholders in
   `config.yaml`. Set the email in
   `cluster-issuer.example.yaml`, then apply that file after cert-manager is
   ready. Its solver uses Traefik HTTP-01 and requires port 80 reachability.
3. Publish images using GitHub Actions and replace the three image tags in
   `kustomization.yaml` with the same full commit SHA. GHCR packages may be
   private: grant a read-only registry credential to both the `default` and
   `protravel-backend` ServiceAccounts using `imagePullSecrets`.
4. Create namespace `protravel-prod` and the `protravel-backend-secrets` Secret
   from a private env file based on `../secrets.env.example`. Do not commit
   real credentials. In particular SMSPilot uses `SMSPILOT_API_KEY`, and
   `SMS_PROVIDER=smspilot` is configured in the overlay.
5. Create and validate independent backups for PostgreSQL and the uploads and
   Redis volumes. Select server capacity, restore procedures and monitoring.

## Deployment order

Render and review the manifest with `kubectl kustomize
infra/kubernetes/one-server`. Initial provisioning must create the
namespace, Secrets, ConfigMaps, PostgreSQL, Redis and volumes and wait for the
database before running the migration Job. Then deploy the backend and
dashboard. The migration has an Argo CD `PreSync` hook: on a first sync it
cannot create its own dependencies, so provisioning those dependencies is a
separate bootstrap step. Do not apply the whole overlay to a fresh cluster and
assume the migration waits for PostgreSQL.

Apply the issuer separately after replacing its example email. The example Argo
CD Application cannot render this overlay directly from Git because
`domains.env` is deliberately ignored. Before using Argo CD, configure a secure
server-side mechanism to supply that file during manifest generation; do not
enable sync until that mechanism is in place. See the main Kubernetes README
for required migration ordering and operational checks.

This is infrastructure scaffolding, not a verified deployment. In-memory
customer login challenges are lost on restart, files are on one server, Redis
and PostgreSQL have no HA, payment defaults to mock, and no backup is included.
Do not scale backend replicas until login challenges and other process-local
state are shared. Also confirm provider configuration, SMS sender approval,
secrets, backup restoration and application security before public use.
