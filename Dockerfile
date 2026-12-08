FROM node:26-slim

WORKDIR /app

# o Prisma precisa do openssl para rodar as migrations
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

# sem .git dentro da imagem: o husky não tem o que instalar
ENV HUSKY=0

# o postinstall roda `prisma generate`, então o schema entra antes do npm ci
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3334

# aplica as migrations pendentes e sobe a API; se a migration falhar, o container cai e o erro fica no log
CMD ["sh", "-c", "npx prisma migrate deploy && exec node dist/server.js"]
