# The site is built by GitHub Actions (npm run build), so this only needs a web server
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY dist /srv
EXPOSE 80
