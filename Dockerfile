FROM node:20-alpine AS builder

WORKDIR /app

# Build-time configuration (embedded in the public bundle)
ARG VITE_API_BASE_URL=https://api.pos.k-tech.uz/api/v1
ARG VITE_SIGNATURE_SECRET
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_SIGNATURE_SECRET=$VITE_SIGNATURE_SECRET

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
