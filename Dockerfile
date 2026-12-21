# ---- Stage 1: Build Vite application ----
FROM node:24-alpine AS build

WORKDIR /app

RUN npm install -g pnpm@10

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

# Public frontend build-time configuration
ARG VITE_API_BASE
ARG VITE_AUTH_MODE=keycloak
ARG VITE_KEYCLOAK_URL
ARG VITE_KEYCLOAK_REALM
ARG VITE_KEYCLOAK_CLIENT_ID

ENV VITE_API_BASE=${VITE_API_BASE} \
    VITE_AUTH_MODE=${VITE_AUTH_MODE} \
    VITE_KEYCLOAK_URL=${VITE_KEYCLOAK_URL} \
    VITE_KEYCLOAK_REALM=${VITE_KEYCLOAK_REALM} \
    VITE_KEYCLOAK_CLIENT_ID=${VITE_KEYCLOAK_CLIENT_ID}

RUN test -n "$VITE_API_BASE" \
 && if [ "$VITE_AUTH_MODE" = "keycloak" ]; then \
      test -n "$VITE_KEYCLOAK_URL" && \
      test -n "$VITE_KEYCLOAK_REALM" && \
      test -n "$VITE_KEYCLOAK_CLIENT_ID"; \
    fi \
 && pnpm run build

# ---- Stage 2: Non-root NGINX runtime ----
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

USER root

RUN apk upgrade --no-cache

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

USER 101:101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s \
  --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
