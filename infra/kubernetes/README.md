# Kubernetes

- [`one-server`](one-server/README.md) — current single-server k3s setup.
- [`multi-node`](multi-node/README.md) — separate multi-node configuration for
  future use; it is not required for the single-server deployment.

The two setups have independent manifests. Secrets remain outside Git and are
configured using `secrets.env.example`.
