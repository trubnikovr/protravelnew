#!/usr/bin/env python3
"""Prepare or apply a one-server release; run on the target server only."""
import argparse
import base64
import fcntl
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
import uuid

ROOT = Path(__file__).resolve().parents[3]
OVERLAY = ROOT / 'infra/kubernetes/one-server'
NAMESPACE = 'protravel-prod'
IMAGES = {
    'ghcr.io/trubnikovr/protravelnew-backend': 'protravel-backend',
    'ghcr.io/trubnikovr/protravelnew-dashboard': 'protravel-dashboard',
    'ghcr.io/trubnikovr/protravelnew-migrator': 'protravel-database-migration',
}


def kubectl(args, *, context=None, data=None, capture=False):
    command = ['kubectl'] + (['--context', context] if context else []) + args
    return subprocess.run(command, input=data, text=True, check=True,
                          stdout=subprocess.PIPE if capture else None).stdout


def parse_objects(text):
    decoder = json.JSONDecoder()
    values = []
    while text.strip():
        text = text.lstrip()
        value, end = decoder.raw_decode(text)
        values.extend(value['items'] if value.get('kind') == 'List' else [value])
        text = text[end:]
    return values


def render(sha, context):
    manifest = kubectl(['kustomize', str(OVERLAY)], context=context, capture=True)
    with tempfile.NamedTemporaryFile(mode='w', suffix='.yaml') as temp:
        temp.write(manifest)
        temp.flush()
        objects = parse_objects(kubectl(['create', '--dry-run=client', '--validate=false',
                                        '-f', temp.name, '-o', 'json'], context=context, capture=True))
    matched = set()
    for obj in objects:
        name = obj['metadata']['name']
        if obj['kind'] == 'ConfigMap' and name == 'protravel-backend-config':
            obj['data']['SENTRY_RELEASE'] = sha
        if obj['kind'] not in ('Deployment', 'Job'):
            continue
        for container in obj['spec']['template']['spec']['containers']:
            image = container.get('image', '')
            for repository, expected_name in IMAGES.items():
                if name == expected_name and image.startswith(repository + ':'):
                    container['image'] = f'{repository}:{sha}'
                    matched.add(repository)
    if matched != set(IMAGES):
        raise ValueError('Release manifest does not contain exactly the expected application images')
    return objects


def prepare(objects, sha):
    bootstrap, workloads, jobs = [], [], []
    for obj in objects:
        kind, name = obj['kind'], obj['metadata']['name']
        if kind == 'Job' and name == 'protravel-database-migration':
            jobs.append(obj)
        elif kind == 'Deployment' and name in ('protravel-backend', 'protravel-dashboard'):
            workloads.append(obj)
        else:
            bootstrap.append(obj)
    if len(jobs) != 1 or len(workloads) != 2:
        raise ValueError('Expected one migration Job and two application Deployments')
    job = jobs[0]
    job['metadata']['name'] = f'protravel-migrate-{sha[:12]}-{uuid.uuid4().hex[:8]}'
    job['metadata'].pop('annotations', None)
    return bootstrap, job, workloads


def as_list(items):
    return json.dumps({'apiVersion': 'v1', 'kind': 'List', 'items': items})


def check_configuration(objects):
    configs = {obj['metadata']['name']: obj.get('data', {}) for obj in objects if obj['kind'] == 'ConfigMap'}
    domains = configs['protravel-domains']
    for key in ('API_DOMAIN', 'ADMIN_DOMAIN'):
        value = domains.get(key, '')
        if not value or value.endswith('.example') or '://' in value or '/' in value:
            raise ValueError(f'Configure a real hostname for {key} in domains.env')
    config = configs['protravel-backend-config']
    for key in ('TTBOOKING_BASE_URL', 'TTBOOKING_FARE_RULES_URL'):
        if not config.get(key) or 'replace-with-' in config[key]:
            raise ValueError(f'Configure {key} in config.yaml')
    if config.get('PAYMENT_PROVIDER') != 'raiffeisen':
        raise ValueError('Configure PAYMENT_PROVIDER=raiffeisen before deploying this production overlay')
    if config.get('RAIFFEISEN_BASE_URL') != 'https://pay.raif.ru':
        raise ValueError('Configure the production Raiffeisen base URL before deployment')
    return config


def preflight(context, config, retry_after_failure):
    secret = json.loads(kubectl(['-n', NAMESPACE, 'get', 'secret', 'protravel-backend-secrets', '-o', 'json'], context=context, capture=True))
    required = ['DATABASE_PASSWORD', 'REDIS_PASSWORD', 'CUSTOMER_JWT_ACCESS_SECRET',
                'CUSTOMER_JWT_REFRESH_SECRET', 'ADMIN_JWT_ACCESS_SECRET',
                'DOCUMENT_ENCRYPTION_KEY', 'NOTIFICATION_ENCRYPTION_KEY', 'SMSPILOT_API_KEY',
                'TTBOOKING_AGENCY_ID', 'TTBOOKING_USER_ID', 'TTBOOKING_PASSWORD']
    if config.get('PAYMENT_PROVIDER') == 'raiffeisen':
        required.extend(('RAIFFEISEN_PUBLIC_ID', 'RAIFFEISEN_SECRET_KEY'))
    values = {key: base64.b64decode(secret.get('data', {}).get(key, '')).decode('utf-8') for key in required}
    invalid = [key for key, value in values.items() if not value or value.startswith('replace-')]
    invalid.extend(key for key in ('CUSTOMER_JWT_ACCESS_SECRET', 'CUSTOMER_JWT_REFRESH_SECRET', 'ADMIN_JWT_ACCESS_SECRET') if len(values[key]) < 32 and key not in invalid)
    invalid.extend(key for key in ('DOCUMENT_ENCRYPTION_KEY', 'NOTIFICATION_ENCRYPTION_KEY') if not re.fullmatch(r'[0-9a-fA-F]{64}', values[key]) and key not in invalid)
    if invalid:
        raise ValueError('Secret has missing or invalid values: ' + ', '.join(invalid))
    jobs = json.loads(kubectl(['-n', NAMESPACE, 'get', 'jobs', '-o', 'json'], context=context, capture=True))
    for job in jobs['items']:
        name = job['metadata']['name']
        if name != 'protravel-database-migration' and not name.startswith('protravel-migrate-'):
            continue
        conditions = job.get('status', {}).get('conditions', [])
        finished = any(item.get('type') in ('Complete', 'Failed') and item.get('status') == 'True' for item in conditions)
        if not finished:
            raise ValueError(f'Migration Job {name} has not finished; resolve it before retrying')
        if not retry_after_failure and any(item.get('type') == 'Failed' and item.get('status') == 'True' for item in conditions):
            raise ValueError(f'Migration Job {name} failed; inspect it and use --retry-after-failure only after resolving the problem')


def deploy(context, bootstrap, job, workloads):
    kubectl(['apply', '-f', '-'], context=context, data=as_list(bootstrap))
    for service in ('protravel-postgres', 'protravel-redis'):
        kubectl(['-n', NAMESPACE, 'rollout', 'status', f'statefulset/{service}', '--timeout=10m'], context=context)
    name = job['metadata']['name']
    kubectl(['-n', NAMESPACE, 'create', '-f', '-'], context=context, data=json.dumps(job))
    try:
        kubectl(['-n', NAMESPACE, 'wait', '--for=condition=complete', f'job/{name}', '--timeout=10m'], context=context)
    except subprocess.CalledProcessError:
        subprocess.run(['kubectl', '--context', context, '-n', NAMESPACE, 'logs', f'job/{name}', '--all-containers=true'], check=False)
        raise RuntimeError('Migration did not complete; application rollout stopped. Check the Job before retrying.')
    kubectl(['apply', '-f', '-'], context=context, data=as_list(workloads))
    for service in ('protravel-backend', 'protravel-dashboard'):
        kubectl(['-n', NAMESPACE, 'rollout', 'status', f'deployment/{service}', '--timeout=10m'], context=context)
    print('Release completed. Verify external health and application flows.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sha', required=True, help='Full 40-character commit SHA used for all images')
    parser.add_argument('--context', help='Explicit Kubernetes context; mandatory with --apply')
    parser.add_argument('--apply', action='store_true', help='Apply the release; default is preview only')
    parser.add_argument('--retry-after-failure', action='store_true', help='Acknowledge a previously failed migration after investigating it')
    args = parser.parse_args()
    if not re.fullmatch(r'[0-9a-f]{40}', args.sha):
        parser.error('--sha must be a full lowercase Git commit SHA')
    if args.apply and not args.context:
        parser.error('--context is required with --apply')
    objects = render(args.sha, args.context)
    bootstrap, job, workloads = prepare(objects, args.sha)
    print(f'Images: {args.sha}; bootstrap resources: {len(bootstrap)}; migration: {job["metadata"]["name"]}; deployments: {len(workloads)}', flush=True)
    if not args.apply:
        print('Preview only. Nothing was applied.')
        return
    checked_out = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, check=True, text=True, stdout=subprocess.PIPE).stdout.strip()
    if checked_out != args.sha:
        raise ValueError('The checkout must match --sha before applying the release')
    config = check_configuration(objects)
    lock_path = os.path.join(tempfile.gettempdir(), 'caravantur-single-server-release.lock')
    with open(lock_path, 'w', encoding='utf-8') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        preflight(args.context, config, args.retry_after_failure)
        deploy(args.context, bootstrap, job, workloads)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, RuntimeError, subprocess.CalledProcessError, BlockingIOError) as error:
        print(f'Release stopped: {error}', file=sys.stderr)
        sys.exit(1)
