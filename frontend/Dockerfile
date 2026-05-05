# =============================================================================
# Frontend Dockerfile — build multi-stage (Node -> Nginx)
# =============================================================================
# Stage 1 : build Vite
# -----------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# VITE_API_BASE_URL injecté au moment du build (depuis docker-compose.yml)
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY package.json yarn.lock* ./
RUN yarn install --frozen-lockfile 2>/dev/null || yarn install

COPY . .
RUN yarn build

# -----------------------------------------------------------------------------
# Stage 2 : service statique léger Nginx
# -----------------------------------------------------------------------------
FROM nginx:1.27-alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]