# FitClover AI — Event-Driven Full-Stack Fitness & AI Coaching Platform

An end-to-end full-stack microservices platform built with **Java 21, Spring Boot 4, Spring Cloud 2026, React 19, Keycloak 26, RabbitMQ, PostgreSQL, MongoDB, Gemini AI, Docker, and Caddy**, deployed on **AWS EC2** with automated Let's Encrypt HTTPS.

> **Live Demo:** https://13.60.214.192.sslip.io  
> **Repository:** https://github.com/harshavardh8n/FitClover-AI

---

## Demo Login & Self-Service Registration

1. Open **https://13.60.214.192.sslip.io** and click **Continue with Keycloak**.
2. Click **Register** on the Keycloak login screen to create an account in seconds (or sign in with a demo account below if configured):
   - **Demo Email / Username:** `<your-demo-username-or-email>`
   - **Demo Password:** `<your-demo-password>`
3. On your first API request, the API Gateway (`KeyclockUserSyncFilter`) automatically extracts your JWT `sub` claim and syncs your profile into PostgreSQL via `user-service`.

---

## 60-Second Walkthrough

- **0:00 – 0:15 · OAuth2 PKCE Login:** Click **Continue with Keycloak** to authenticate via Keycloak (`S256` PKCE flow). The reactive Spring Cloud Gateway validates the JWT against Keycloak's JWKS endpoint, syncs the user into PostgreSQL if new, and attaches a trusted `X-User-ID` header.
- **0:15 – 0:30 · Log a Workout (`POST /api/activities`):** Pick an activity type (e.g., `RUNNING`, `WALKING`, `HIIT`), duration, and calories burned. `activity-service` validates the user against `USER-SERVICE`, persists the workout in MongoDB, and publishes an event to RabbitMQ (`fitness.exchange` → `activity.queue`) without blocking the HTTP response.
- **0:30 – 0:45 · Async Gemini AI Coaching:** `ai-service` consumes the RabbitMQ event, calls Google's **Gemini API** with structured JSON schema prompting (`responseMimeType: application/json`), and saves tailored **Analysis**, **Improvements**, **Suggestions**, and **Safety** guidelines in MongoDB.
- **0:45 – 1:00 · View Insights (`GET /api/recommendations/activity/{id}`):** Open any activity card to inspect the AI coaching breakdown (with `404` polling support while generation completes and graceful fallback recommendations on upstream rate limits).

---

## Screenshots & Screen Recording

> Replace the placeholder paths below after adding your images/video to `docs/media/` (or drag-and-drop a video directly into GitHub's README editor).

### Screen Recording (60-Second Demo)
> 🎥 *[Placeholder: Add 60-second screen recording / GIF here]*

### Screenshots

| Login & Hero Showcase | Activity Dashboard & Log Form |
| :---: | :---: |
| <img width="1512" height="904" alt="Screenshot 2026-12-09 at 3 04 16 AM" src="https://github.com/user-attachments/assets/af35d6b0-68e9-4636-a3e7-cfb6703ab1a0" />|<img width="1512" height="904" alt="Screenshot 2026-12-09 at 3 05 53 AM" src="https://github.com/user-attachments/assets/31695b44-ea48-4c0a-bc80-1a88f9744f60" /> |


| AI Coaching Detail | Eureka Service Registry |
| :---: | :---: |
| ![AI Recommendation](docs/media/ai-recommendation.png) | ![Eureka Dashboard](docs/media/eureka-registry.png) |
| *Structured Gemini AI workout insights* | *Registered Spring Cloud microservices* |

---

## System Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + PKCE)"] -->|HTTPS 443| Caddy["Caddy 2 (Let's Encrypt TLS)"]
    Caddy -->|/realms, /resources, /admin| Keycloak["Keycloak 26 (OIDC / JWKS)"]
    Caddy -->|/*| Nginx["Frontend (Nginx + Vite Build)"]
    Nginx -->|/api/*| Gateway["API Gateway (WebFlux + JWT + UserSyncFilter)"]

    Gateway -->|lb://USER-SERVICE| UserSvc["user-service (8081)"]
    Gateway -->|lb://ACTIVITY-SERVICE| ActivitySvc["activity-service (8082)"]
    Gateway -->|lb://AI-SERVICE| AiSvc["ai-service (8083)"]

    UserSvc --> Postgres[("PostgreSQL 16")]
    ActivitySvc -->|Sync Validate| UserSvc
    ActivitySvc --> MongoActivity[("MongoDB 7 (FitnessActivity)")]
    ActivitySvc -->|Publish Event| RabbitMQ["RabbitMQ (fitness.exchange)"]
    RabbitMQ -->|Consume activity.queue| AiSvc
    AiSvc -->|Generate JSON| Gemini["Google Gemini API"]
    AiSvc --> MongoAI[("MongoDB 7 (FitnessRecommendation)")]

    Eureka["Eureka Server (8761)"] --- Gateway
    Config["Config Server (8888)"] --- Gateway
```

---

## Services & Stack Inventory

| Service | Port (Internal) | Database / Tech | Responsibility |
| :--- | :---: | :--- | :--- |
| `caddy` | `80`, `443` *(public)* | Caddy 2 Alpine | TLS termination & reverse proxy (`/realms/*` → Keycloak, `/*` → Frontend) |
| `frontend` | `80` *(internal)* | React 19, Redux Toolkit, Nginx | SPA UI, OAuth2 PKCE client, `/api/*` proxy to Gateway |
| `api-gateway` | `8080` | Spring Cloud Gateway (WebFlux) | JWT validation, CORS, `KeyclockUserSyncFilter`, `lb://` routing |
| `eureka` | `8761` | Netflix Eureka Server | Service registry & discovery |
| `configserver` | `8888` | Spring Cloud Config Server | Centralized `native` config for all services |
| `user-service` | `8081` | PostgreSQL 16 + Spring Data JPA | User registration, `keycloakId` sync, profile & validation APIs |
| `activity-service` | `8082` | MongoDB 7 + RabbitMQ Producer | Activity tracking, `USER-SERVICE` validation, async event publishing |
| `ai-service` | `8083` | MongoDB 7 + RabbitMQ Consumer + Gemini | Async LLM workout analysis, structured JSON parsing, recommendations API |
| `keycloak` | `8080` | Keycloak 26 | OIDC provider, PKCE (`S256`), self-service registration |
| `postgres` | `5432` | PostgreSQL 16 Alpine | Relational storage for `users` |
| `mongodb` | `27017` | MongoDB 7 | Document storage for `activities` & `recommendations` |
| `rabbitmq` | `5672` / `15672` | RabbitMQ 3 Management | Async message broker (`fitness.exchange` → `activity.queue`) |

---

## Measured Production Metrics (AWS EC2)

Captured directly from the live 12-container deployment on an AWS EC2 `c7i-flex.large` (`4 GB` RAM) instance:

- **Total Memory Footprint:** **`~2.26 GiB`** across all 12 running containers (`~61%` of `3.73 GiB` available RAM).
- **Lean Multi-Stage Alpine Images:** **`69.5 MB`** frontend (`node:22-alpine` → `nginx:alpine`) and **`256–293 MB`** per Java 21 microservice (`maven:3.9-eclipse-temurin-21-alpine` → `eclipse-temurin:21-jre-alpine`).
- **Network Isolation:** Reduced external attack surface from **11+ internal ports to 2 public ports (`80`/`443`)**; databases and domain services are reachable only inside the `fitclover-net` Docker bridge network.
- **Public HTTPS Latency:** **`0.66s–0.74s`** cold TLS handshake (`200 OK` on `/` and OIDC discovery).
- **Gemini AI Payload:** `~1,707` tokens per workout (`227` prompt + `993` thinking + `487` output tokens) with `maxOutputTokens: 8192` and automatic fallback recommendations on `429`/upstream errors.

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
git clone https://github.com/harshavardh8n/FitClover-AI.git
cd FitClover-AI
cp .env.example .env
# Edit .env and set GEMINI_API_KEY, passwords, and SITE_ADDRESS (e.g. http://localhost or your domain)
docker compose up -d --build
```

1. Open Keycloak Admin (`/admin`), create realm **`fitness-oauth2`**, enable **User registration**, and create public PKCE client **`oauth2-pkce-client`** with your frontend URL in **Valid redirect URIs** & **Web origins**.
2. Open **`http://localhost`** (or **`https://<your-domain>`** on EC2).

### Option 2: Local Development (IDE + Vite)

1. Start PostgreSQL (`5432`), MongoDB (`27017`), RabbitMQ (`5672`), and Keycloak (`8181`).
2. Start backend services in order: `eureka` (`8761`) → `configserver` (`8888`) → `userService` (`8081`), `activityservice` (`8082`), `aiservice` (`8083`) → `gateway` (`8080`).
3. Start the frontend:
   ```bash
   cd fitClover-frontend
   npm install
   npm run dev
   ```
   Open **http://localhost:5173**.
