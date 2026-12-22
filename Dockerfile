FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY waitlist/package*.json ./
RUN npm ci --no-audit --no-fund
COPY waitlist/ ./
COPY src/components/arrangeur-landing.tsx src/components/action-form.tsx src/components/landing-sound.tsx src/components/poster-art.tsx src/components/logo-paths.ts src/components/status-icon.tsx ./src/components/
COPY src/app/globals.css ./src/app/
COPY src/lib/mail.ts ./src/lib/
RUN node build.mjs && npm prune --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 DATA_DIR=/data
RUN mkdir /data && chown node:node /data
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./
COPY public/arrangeurs ./public/arrangeurs
COPY public/brand ./public/brand
COPY public/icons/favicon.svg ./public/
COPY emails/bienvenue.html emails/logo.png emails/vinyle.png ./emails/
USER node
VOLUME ["/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s CMD ["node","-e","fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1))"]
CMD ["node","server.mjs"]
