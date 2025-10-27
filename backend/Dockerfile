# Etapa 1 — build
FROM node:20-alpine AS builder
WORKDIR /app

# Copia apenas package.json para instalar dependências
COPY package*.json ./
RUN npm install

# Copia o resto do código (exceto node_modules, via .dockerignore)
COPY . .

RUN npx prisma generate --schema=src/prisma/schema.prisma

RUN npm run build

# Etapa 2 — runtime
FROM node:20-alpine
WORKDIR /app

COPY --from=builder /app/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3001
CMD ["node", "dist/main.js"]
