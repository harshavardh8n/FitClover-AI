FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_KEYCLOAK_URL=http://localhost:8181
ARG VITE_REDIRECT_URI=http://localhost
ENV VITE_KEYCLOAK_URL=$VITE_KEYCLOAK_URL
ENV VITE_REDIRECT_URI=$VITE_REDIRECT_URI
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
