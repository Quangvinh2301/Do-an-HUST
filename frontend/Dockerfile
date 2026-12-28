# Multi-stage build for IELTS HUST Frontend (React 19 + Vite + Nginx Reverse Proxy)
# IMPORTANT: Build with repository root (.) as Docker context so ../ai-sdk/lib is accessible:
#   docker build -f frontend/Dockerfile -t ielts-frontend .
FROM node:22-alpine AS builder
WORKDIR /workspace

COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN cd frontend && npm ci --no-audit --no-fund

COPY ai-sdk ./ai-sdk
COPY frontend ./frontend

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_USE_MOCK=false
ARG VITE_MEDIAPIPE_BASE_URL=/mediapipe
ARG VITE_SHOW_DEMO_ACCOUNTS=false

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_USE_MOCK=$VITE_USE_MOCK \
    VITE_MEDIAPIPE_BASE_URL=$VITE_MEDIAPIPE_BASE_URL \
    VITE_SHOW_DEMO_ACCOUNTS=$VITE_SHOW_DEMO_ACCOUNTS

RUN cd frontend && npm run build

FROM nginx:1.27-alpine AS runtime
RUN rm -rf /usr/share/nginx/html/*
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /workspace/frontend/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
