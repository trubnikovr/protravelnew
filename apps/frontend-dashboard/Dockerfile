# syntax=docker/dockerfile:1.7
FROM node:24-bookworm-slim AS build
ARG SENTRY_RELEASE
ENV SENTRY_RELEASE=$SENTRY_RELEASE VITE_SENTRY_RELEASE=$SENTRY_RELEASE
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY apps/backend-api/package.json apps/backend-api/package.json
COPY apps/frontend-dashboard/package.json apps/frontend-dashboard/package.json
COPY apps/mobile/package.json apps/mobile/package.json
RUN npm ci
COPY tsconfig.base.json ./
COPY apps/frontend-dashboard apps/frontend-dashboard
RUN --mount=type=secret,id=sentry_auth_token,required=false \
    if [ -s /run/secrets/sentry_auth_token ]; then export SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_auth_token)"; fi; \
    npm run dashboard:build

FROM nginxinc/nginx-unprivileged:1.28-alpine
COPY apps/frontend-dashboard/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/frontend-dashboard/dist /usr/share/nginx/html
EXPOSE 8080
