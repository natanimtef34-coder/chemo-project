FROM oven/bun:1 AS build

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1 AS runtime

ENV NODE_ENV=production
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile
COPY --from=build /app/server.ts ./server.ts
COPY --from=build /app/dist ./dist

EXPOSE 8080
CMD ["bun", "server.ts"]
