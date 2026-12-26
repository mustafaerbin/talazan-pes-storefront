FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_URL=http://talazan-pes-server:8080/api
ARG API_INTERNAL_URL=http://talazan-pes-server:8080/api
ARG NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS="https://pes.talazan.com.tr https://ramazonsoft.com.tr https://www.ramazonsoft.com.tr"
ARG HOME_BUILDER_FRAME_ANCESTORS="https://pes.talazan.com.tr https://ramazonsoft.com.tr https://www.ramazonsoft.com.tr"
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV API_INTERNAL_URL=$API_INTERNAL_URL
ENV NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS=$NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS
ENV HOME_BUILDER_FRAME_ANCESTORS=$HOME_BUILDER_FRAME_ANCESTORS
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ARG API_INTERNAL_URL=http://talazan-pes-server:8080/api
ARG NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS="https://pes.talazan.com.tr https://ramazonsoft.com.tr https://www.ramazonsoft.com.tr"
ARG HOME_BUILDER_FRAME_ANCESTORS="https://pes.talazan.com.tr https://ramazonsoft.com.tr https://www.ramazonsoft.com.tr"
ENV API_INTERNAL_URL=$API_INTERNAL_URL
ENV NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS=$NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS
ENV HOME_BUILDER_FRAME_ANCESTORS=$HOME_BUILDER_FRAME_ANCESTORS
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next-build/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next-build/static ./.next-build/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
