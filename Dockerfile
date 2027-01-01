FROM node:22-slim AS build
WORKDIR /app
COPY package.json .npmrc ./
RUN npm install --no-audit --no-fund
COPY . .
# Bundling the server means the final image needs no node_modules.
RUN npm run build \
 && npx esbuild server/index.ts --bundle --platform=node --format=esm --outfile=server.mjs

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.mjs ./
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
