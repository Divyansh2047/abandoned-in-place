# ── Abandoned in Place — production container ────────────────────────────────
# Used by Hugging Face Spaces (sdk: docker, app_port: 3000).
# Build locally:  docker build -t abandoned .
# Run locally:    docker run -p 3000:3000 abandoned

FROM oven/bun:1 AS builder
WORKDIR /app

# Install dependencies first (this layer is cached between builds)
COPY package.json bun.lock ./
RUN bun install

# Copy the project and build the standalone server
# (pre-create .cache so the build still succeeds if a browser upload
#  skipped the hidden folder — reels then just fall back to live TTS)
RUN mkdir -p .cache/narration
COPY . .
ENV DATABASE_URL=file:/app/db/custom.db
ENV NEXT_TELEMETRY_DISABLED=1
RUN bunx prisma generate
RUN bun run build

# ── Runtime image ─────────────────────────────────────────────────────────────
FROM oven/bun:1-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV DATABASE_URL=file:/app/db/custom.db

# Standalone server (the build script already copied .next/static and public/ inside it)
COPY --from=builder /app/.next/standalone ./

# Museum state: SQLite database + pre-synthesized EVA-1 narration (56 MB, gives
# the twenty reels instant audio even when the TTS provider is unreachable)
COPY --from=builder /app/db ./db
COPY --from=builder /app/.cache ./.cache

# Safety: guarantee the Prisma query engine ships with the image
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 3000
CMD ["bun", "server.js"]
