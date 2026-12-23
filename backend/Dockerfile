FROM node:24-alpine AS build
COPY --from=rules_engine package.json tsconfig.json tsconfig.build.json /rules-engine/
COPY --from=rules_engine src /rules-engine/src
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

FROM node:24-alpine AS deps
COPY --from=rules_engine package.json /rules-engine/
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=rules_engine --chown=node:node package.json /rules-engine/
COPY --from=build --chown=node:node /rules-engine/dist /rules-engine/dist
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api/v1/health/ready || exit 1
CMD ["node", "dist/server.js"]
