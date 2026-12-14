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
3. After a successful CI run for a push to `main`, GitHub Actions builds and
   publishes the three images using that commit's full SHA. A maintainer may
   also publish an already verified `main` commit with the manual
   `Publish images` workflow. Replace the three image tags in
   `kustomization.yaml` with the same full commit SHA. GHCR packages may be
   private: grant a read-only registry credential to both the `default` and
   `protravel-backend` ServiceAccounts using `imagePullSecrets`.
4. Create namespace `protravel-prod` and the `protravel-backend-secrets` Secret
   from a private env file based on `../secrets.env.example`. Do not commit
   real credentials. In particular SMSPilot uses `SMSPILOT_API_KEY`, and
   `SMS_PROVIDER=smspilot` is configured in the overlay.
   Fill the local, private env file from `../secrets.env.example`, then run
   `kubectl create namespace protravel-prod` and
   `kubectl -n protravel-prod create secret generic protravel-backend-secrets --from-env-file=/path/to/private/secrets.env`.
   The file contains database and Redis passwords, JWT and encryption keys,
   SMS and provider credentials. Never commit it or paste it into a chat.
   Configure `PAYMENT_PROVIDER=raiffeisen` and
   `RAIFFEISEN_BASE_URL=https://pay.raif.ru` in `config.yaml` before release.
5. Create and validate independent backups for PostgreSQL and the uploads and
   Redis volumes. Select server capacity, restore procedures and monitoring.

## Deployment order

The checked-in `release.py` is an operator-run release procedure for this
single server. It uses Python 3 and kubectl, and must run on the server from a
checkout of the exact published commit. It defaults to preview only:

```sh
python3 infra/kubernetes/one-server/release.py --sha FULL_40_CHARACTER_GIT_SHA
python3 infra/kubernetes/one-server/release.py --sha FULL_40_CHARACTER_GIT_SHA --context SERVER_CONTEXT --apply
```

Before `--apply`, provision the namespace and Secret, registry pull credentials,
DNS, cert-manager, ClusterIssuer and off-server backups as described above.
The script validates the checkout, domains, production provider settings and
required Secret values; then it applies infrastructure, waits for PostgreSQL
and Redis, creates a uniquely named migration Job, waits for its completion,
and only then applies and waits for both application Deployments. It sets all
three image tags and the Sentry release to the supplied SHA without editing the
checkout. Failure stops later steps; it does not roll back database migrations.
An unfinished Job blocks another release. Investigate a failed Job before using
`--retry-after-failure`. A timeout can leave the Job running: check its status
before doing anything else. The local process lock protects concurrent runs on
the same server only; do not run it alongside Argo CD or a separate deployer.
The procedure has not yet been exercised on the target server.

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

CI validates backend, dashboard and mobile TypeScript/lint, builds backend and
dashboard, validates the migration journal and renders this overlay. Image
publishing does not deploy to the cluster. The manually triggered **Deploy
server** workflow is a prepared remote CD path; it is not operational until the
server and GitHub settings below are provisioned and verified. A successful CI run does not mean that
backups, payment configuration or a production rollout have been verified.

## Prepared GitHub deployment path

The manual workflow accepts a full main-branch SHA, verifies successful CI and
that all three SHA-tagged images are available, then requests deployment over
SSH. The receiver independently rechecks that the SHA is on main and has a
successful push CI run using the public GitHub API, and runs `release.py` from a
temporary checkout. That script applies prerequisites, waits for the database,
runs migrations, and only then rolls out the applications. A failed migration
blocks rollout; deployment is not a database rollback mechanism.

Provision on the server before using it:

1. Complete the prerequisites above, including k3s, TLS, production provider
   configuration, namespace, secrets, registry access and tested backups.
2. Create `/opt/caravantur/repository` as a Git clone of this repository with
   `origin/main` fetch access. The deploy account must be able to create Git
   worktrees and reach the Kubernetes cluster. Configure its kubeconfig and
   set the actual context in `receive-release.sh` before installing it.
3. Store the real `domains.env` and the fully configured `config.yaml` as
   `/etc/caravantur/domains.env` and `/etc/caravantur/config.yaml`. Protect them
   from changes by untrusted accounts. The receiver copies these into its
   temporary checkout; Kubernetes secrets remain provisioned on the server.
4. Install `receive-release.sh` at `/usr/local/sbin/caravantur-deploy` with
   executable permissions and root-controlled ownership. Give a dedicated SSH
   key only the forced command `/usr/local/sbin/caravantur-deploy`, with agent,
   port and X11 forwarding and PTY disabled. Do not grant an unrestricted shell
   to the CI key. Deployment access can change application code and database
   schema and must be restricted to trusted maintainers.

Set GitHub Actions variables `DEPLOY_HOST`, `DEPLOY_USER`, optional
`DEPLOY_PORT`, and `DEPLOY_KNOWN_HOSTS` containing the server's independently
verified SSH host key in known_hosts format. Set `DEPLOY_SSH_PRIVATE_KEY` as a
GitHub Actions secret. Do not accept a host key fetched without independent
verification. Never put backend environment secrets, kubeconfig, service-account
JSON or SSH private keys in the public repository. Once the server is ready,
manually run **Deploy server** for a SHA whose CI and image publishing succeeded.
