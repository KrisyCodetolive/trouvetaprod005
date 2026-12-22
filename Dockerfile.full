 FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
# Valeur factice, uniquement pour la compilation.
RUN BETTER_AUTH_SECRET=build-only-secret-not-used-at-runtime-000 npm run build

# Outils : mise à jour de la base, création d'un administrateur
FROM deps AS tools
RUN apk add --no-cache ffmpeg
COPY tsconfig.json ./
COPY drizzle ./drizzle
COPY scripts ./scripts
COPY src ./src

FROM node:22-alpine AS app
RUN apk add --no-cache ffmpeg
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 STORAGE_DIR=/data
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/emails ./emails
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "server.js"]
