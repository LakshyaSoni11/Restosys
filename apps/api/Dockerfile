from node:20-alpine as deps
workdir /app
copy apps/api/package.json ./apps/api/package.json
run npm install --prefix apps/api --no-audit --no-fund
copy apps/api/prisma .apps/api/prisma
run npm run prisma:generate --prefix aps/api


from node:20-alpine as build 
workdir /app
copy --from=deps app/apps/api/node_modules .apps/api/node_modules
copy .  .
run npm run build --prefix apps/api


from node:20-alpine as run 
workdir /app
env NODE_ENV=production 
copy --from=deps /app/apps/api/node_modules ./apps/api/node_modules
copy --from=build /app/apps/api/package.json ./apps/api/package.json
copy --from=build /app/apps/api/dist .apps/api/dist
expose 3001
cmd ["node", "apps/api/dist/src/server.js"] 