# Infrastructure & DevOps — LearnOS

## Docker Compose (Full Stack)

```yaml
# docker-compose.yml
version: "3.9"

services:
  # ─── Reverse Proxy ──────────────────────────────────────
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/certs:/etc/nginx/certs:ro
    depends_on: [frontend, api]
    restart: unless-stopped

  # ─── Frontend ───────────────────────────────────────────
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      target: production
    environment:
      - NEXT_PUBLIC_API_URL=https://learnos.your-domain.com/api
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
    restart: unless-stopped

  # ─── API (2 replicas) ───────────────────────────────────
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - DATABASE_URL=postgresql+asyncpg://learnos:${POSTGRES_PASSWORD}@postgres:5432/learnos
      - TIMESCALE_URL=postgresql+asyncpg://learnos:${POSTGRES_PASSWORD}@timescale:5432/learnos_ts
      - REDIS_URL=redis://redis:6379/0
      - KAFKA_BOOTSTRAP=kafka:9092
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - MLFLOW_TRACKING_URI=http://mlflow:5000
      - SECRET_KEY=${SECRET_KEY}
    depends_on:
      - postgres
      - timescale
      - redis
      - kafka
    restart: unless-stopped
    deploy:
      replicas: 2
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # ─── ML Worker ──────────────────────────────────────────
  worker:
    build:
      context: ./backend
      dockerfile: Dockerfile.worker
    command: celery -A app.workers.celery_app worker --loglevel=info --concurrency=4 -Q shap,counterfactual,drift,retrain
    environment:
      - DATABASE_URL=postgresql+asyncpg://learnos:${POSTGRES_PASSWORD}@postgres:5432/learnos
      - REDIS_URL=redis://redis:6379/0
      - KAFKA_BOOTSTRAP=kafka:9092
    depends_on: [redis, postgres, kafka]
    restart: unless-stopped
    deploy:
      replicas: 2

  # ─── Celery Monitoring ──────────────────────────────────
  flower:
    image: mher/flower:latest
    command: celery flower --broker=redis://redis:6379/0 --port=5555
    ports:
      - "5555:5555"
    depends_on: [redis]

  # ─── Redis ──────────────────────────────────────────────
  redis:
    image: redis:7-alpine
    command: redis-server --maxmemory 512mb --maxmemory-policy allkeys-lru --save "" --appendonly no
    ports:
      - "6379:6379"
    restart: unless-stopped

  # ─── Kafka ──────────────────────────────────────────────
  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000
    restart: unless-stopped

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    depends_on: [zookeeper]
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"
    restart: unless-stopped

  # ─── Databases ──────────────────────────────────────────
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: learnos
      POSTGRES_USER: learnos
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/db/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U learnos"]
      interval: 10s
      timeout: 5s
      retries: 5

  timescale:
    image: timescale/timescaledb:latest-pg16
    environment:
      POSTGRES_DB: learnos_ts
      POSTGRES_USER: learnos
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - timescale_data:/var/lib/postgresql/data
      - ./backend/db/timescale_init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5433:5432"
    restart: unless-stopped

  # ─── MLflow ─────────────────────────────────────────────
  mlflow:
    image: ghcr.io/mlflow/mlflow:v2.10.0
    command: mlflow server --backend-store-uri postgresql://learnos:${POSTGRES_PASSWORD}@postgres:5432/mlflow --default-artifact-root /mlflow/artifacts --host 0.0.0.0 --port 5000
    volumes:
      - mlflow_artifacts:/mlflow/artifacts
    depends_on: [postgres]
    ports:
      - "5000:5000"

  # ─── Observability ──────────────────────────────────────
  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml:ro
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:latest
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=${GRAFANA_PASSWORD}
    volumes:
      - ./monitoring/grafana/dashboards:/etc/grafana/provisioning/dashboards:ro
      - ./monitoring/grafana/datasources:/etc/grafana/provisioning/datasources:ro
      - grafana_data:/var/lib/grafana
    ports:
      - "3001:3000"
    depends_on: [prometheus]

volumes:
  postgres_data:
  timescale_data:
  mlflow_artifacts:
  grafana_data:
```

---

## Nginx Configuration

```nginx
# nginx/nginx.conf
worker_processes auto;
events { worker_connections 1024; }

http {
    # Rate limiting zones
    limit_req_zone $binary_remote_addr zone=api:10m rate=100r/m;
    limit_req_zone $binary_remote_addr zone=predict:10m rate=30r/m;

    upstream api_backend {
        least_conn;
        server api:8000;
        keepalive 32;
    }

    upstream frontend_backend {
        server frontend:3000;
    }

    server {
        listen 443 ssl;
        server_name learnos.your-domain.com;

        ssl_certificate     /etc/nginx/certs/fullchain.pem;
        ssl_certificate_key /etc/nginx/certs/privkey.pem;
        ssl_protocols       TLSv1.2 TLSv1.3;

        # Gzip compression
        gzip on;
        gzip_types application/json text/css application/javascript;
        gzip_min_length 1000;

        # API routes
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://api_backend/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Request-ID $request_id;
            proxy_read_timeout 60s;
        }

        # Predict (stricter rate limit)
        location /api/predict {
            limit_req zone=predict burst=5 nodelay;
            proxy_pass http://api_backend/predict;
        }

        # WebSocket (What-If real-time)
        location /ws/ {
            proxy_pass http://api_backend/ws/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_read_timeout 3600s;
        }

        # SSE (narration streaming)
        location /api/narrate {
            proxy_pass http://api_backend/narrate;
            proxy_buffering off;
            proxy_cache off;
            proxy_set_header X-Accel-Buffering no;
            chunked_transfer_encoding on;
        }

        # Frontend
        location / {
            proxy_pass http://frontend_backend;
            proxy_set_header Host $host;
        }
    }

    # HTTP → HTTPS redirect
    server {
        listen 80;
        return 301 https://$host$request_uri;
    }
}
```

---

## CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy LearnOS

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Backend tests
        run: |
          cd backend
          pip install -e ".[test]"
          pytest tests/ -v --cov=app --cov-report=xml
      - name: Frontend tests  
        run: |
          cd frontend
          npm ci
          npm run test
          
  build-and-push:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build and push Docker images
        run: |
          docker build -t learnos-api:${{ github.sha }} ./backend
          docker build -t learnos-frontend:${{ github.sha }} ./frontend
          docker build -t learnos-worker:${{ github.sha }} -f ./backend/Dockerfile.worker ./backend
          
  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: deploy
          key: ${{ secrets.DEPLOY_KEY }}
          script: |
            cd /opt/learnos
            git pull origin main
            docker-compose pull
            docker-compose up -d --no-deps --build api worker frontend
            docker-compose exec api alembic upgrade head
```

---

## Environment Variables

```bash
# .env (never committed — use .env.example as template)

# Database
POSTGRES_PASSWORD=your_secure_password_here
DATABASE_URL=postgresql+asyncpg://learnos:${POSTGRES_PASSWORD}@localhost:5432/learnos

# Security
SECRET_KEY=your_256_bit_secret_key_here
NEXTAUTH_SECRET=your_nextauth_secret_here

# External APIs
ANTHROPIC_API_KEY=sk-ant-...
YOUTUBE_API_KEY=AIza...

# Monitoring
GRAFANA_PASSWORD=admin_password_here

# MLflow
MLFLOW_TRACKING_URI=http://localhost:5000
```

---

## Deployment Targets

### Option A: Single VPS (Hackathon)
- DigitalOcean Droplet: 4 vCPU, 8GB RAM, $48/mo
- All services on one machine via docker-compose
- SSL via Let's Encrypt + certbot

### Option B: Cloud (Production)
- Frontend → Vercel (edge)
- API → Railway or Fly.io (auto-scaling)
- Databases → Managed (Neon for Postgres, Upstash for Redis)
- Kafka → Confluent Cloud (managed)
- MLflow → Dagshub or self-hosted

### Minimum viable for demo
- Single VPS with docker-compose
- Public URL confirmed before submission
- `/health` and `/predict` accessible to judges
