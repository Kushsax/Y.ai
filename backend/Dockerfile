FROM python:3.11-slim

# Install uv.
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

# Copy the project
COPY pyproject.toml ./
# COPY uv.lock ./   (if we want frozen, but for dev we omit uv.lock in case we add more via compose)
# Or copy everything:
COPY app/ ./app/

# Install the project's dependencies
RUN uv sync

EXPOSE 8000

CMD ["uv", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
