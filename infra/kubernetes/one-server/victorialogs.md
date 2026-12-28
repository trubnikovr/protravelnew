# Private VictoriaLogs on the current server

`victorialogs.yaml` is a standalone single-server deployment for the current
`protravel-dev` namespace. It creates a private ClusterIP service with no Ingress
or externally exposed port; a NetworkPolicy denies normal pod ingress. Access
from outside the server requires an authorized SSH
account and Kubernetes permission to port-forward to the pod. Verify network
policy enforcement by the cluster before relying on this isolation.

The persistent volume holds up to 30 days of logs, limited to 8 GiB, on the
same server. This is not an off-server backup. On the current server the pod,
volume and network policy are installed. SSH port forwarding and blocked pod
ingress were checked; application log delivery is not configured yet.

The backend can send Pino records using its asynchronous OTLP exporter through
the internal service. Replace `SERVICE_IP` with its Kubernetes ClusterIP:

```sh
KUBECONFIG=$HOME/.kube/config kubectl -n protravel-dev get service caravantur-victorialogs -o jsonpath='{.spec.clusterIP}'
```

```text
OTEL_ENABLED=true
OTEL_LOGS_ENDPOINT=http://SERVICE_IP:9428/insert/opentelemetry/v1/logs
LOG_FORMAT=json
```

Set these in the backend process environment only after deploying code that
supports `OTEL_LOGS_ENDPOINT` and removes raw provider payloads from stdout.
Existing telemetry traces and metrics still target `OTEL_EXPORTER_OTLP_ENDPOINT`;
an absent collector can produce background export errors. The exporter is
best effort, not a durable business audit trail. Existing PM2 files are not
imported and may already contain sensitive development-mode output.

After deployment, an authorized operator can connect from their workstation:

```sh
ssh -L 9428:127.0.0.1:9428 deploy@SERVER \
  'KUBECONFIG=$HOME/.kube/config kubectl -n protravel-dev port-forward deployment/caravantur-victorialogs 9428:9428 --address 127.0.0.1'
```

Open `http://127.0.0.1:9428/select/vmui` locally. Do not expose port 9428
publicly. Confirm connectivity over the SSH tunnel before considering the
service operational. Opening the tunnel alone does not configure log delivery.
