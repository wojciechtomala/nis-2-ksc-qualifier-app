# syntax=docker/dockerfile:1

FROM node:24-alpine AS build
COPY --from=rules_engine package.json tsconfig.json tsconfig.build.json /rules-engine/
COPY --from=rules_engine src /rules-engine/src
WORKDIR /app/frontend
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run rules && npx ng build --configuration production

FROM nginx:1.29-alpine AS runtime
COPY --from=frontend_docker nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist/nis2-ksc-qualifier/browser /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --retries=5 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
