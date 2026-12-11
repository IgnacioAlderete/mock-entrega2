# ---------- Etapa 1: dependencias de producción ----------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---------- Etapa 2: tests (todas las dependencias, incluidas las de dev) ----------
# Uso: docker build --target test .   (o el servicio "test" del docker-compose)
FROM node:20-alpine AS test
WORKDIR /app
ENV NODE_ENV=test
COPY package*.json ./
RUN npm ci
COPY .mocharc.json ./
COPY src ./src
COPY tests ./tests
CMD ["npm", "test"]

# ---------- Etapa 3: imagen final (solo lo necesario para correr) ----------
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

# Carpetas de escritura (uploads de Multer y logs de Winston) para el usuario no-root
RUN mkdir -p uploads logs && chown -R node:node /app
USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:${PORT:-8080}/api/health || exit 1

CMD ["node", "src/server.js"]