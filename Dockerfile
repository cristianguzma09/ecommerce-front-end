# ---------- Etapa 1: build de Angular ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build -- --configuration production

# ---------- Etapa 2: servir con nginx ----------
FROM nginx:stable-alpine
# URL del API Gateway dentro de la red de docker-compose
ENV API_GATEWAY_URL=http://api-gateway:8080
# nginx:alpine procesa /etc/nginx/templates/*.template con envsubst al iniciar
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/ecommerce-front-end/browser /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
