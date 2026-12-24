# Tahap 1: ubah kode menjadi file statis.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Kunci publik sfpk_ memang ikut masuk ke website. Jangan pernah menambahkan
# kunci rahasia di sini, karena isinya bisa dibaca semua pengunjung.
ARG VITE_SCALEV_STORE_ID=""
ARG VITE_SCALEV_API_KEY=""
ARG VITE_TEMPLATE=""
RUN VITE_SCALEV_STORE_ID="$VITE_SCALEV_STORE_ID" VITE_SCALEV_API_KEY="$VITE_SCALEV_API_KEY" VITE_TEMPLATE="$VITE_TEMPLATE" npm run build

# Tahap 2: tampilkan file statis itu.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
