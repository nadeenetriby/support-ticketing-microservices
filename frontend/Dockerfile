# Stage 1: build React/Vite app
FROM node:20-alpine AS builder

WORKDIR /app

ARG VITE_TICKET_SERVICE_URL=http://localhost:3000
ARG VITE_SUPPORT_SERVICE_URL=http://localhost:4000
ARG VITE_NOTIFICATION_SERVICE_URL=http://localhost:5000
ARG VITE_REPORTING_SERVICE_URL=http://localhost:6000

ENV VITE_TICKET_SERVICE_URL=$VITE_TICKET_SERVICE_URL
ENV VITE_SUPPORT_SERVICE_URL=$VITE_SUPPORT_SERVICE_URL
ENV VITE_NOTIFICATION_SERVICE_URL=$VITE_NOTIFICATION_SERVICE_URL
ENV VITE_REPORTING_SERVICE_URL=$VITE_REPORTING_SERVICE_URL

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src

RUN npm run build

# Stage 2: serve static assets with nginx (separate base image: nginx)
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
