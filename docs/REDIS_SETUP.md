# Redis Setup Guide

This guide covers setting up Redis for the Volt-Plan project.

## Overview

Redis is used in this project for caching and session management. The project is configured to connect to Redis via the `REDIS_URL` environment variable.

**Current Configuration:**
```
REDIS_URL=redis://redis:6379/0
```

## Setup Options

### Option 1: Using Docker Compose (Recommended for Development)

The easiest way to run Redis locally is using Docker Compose, which is already configured in the project.

#### Prerequisites
- Docker and Docker Compose installed
- See [Docker Installation Guide](https://docs.docker.com/get-docker/)

#### Steps

1. **Start Redis with Docker Compose:**
   ```bash
   docker-compose up redis -d
   ```

2. **Verify Redis is running:**
   ```bash
   docker-compose ps
   ```
   You should see the `redis` service with status `Up`.

3. **Test the connection:**
   ```bash
   docker-compose exec redis redis-cli ping
   ```
   Expected output: `PONG`

4. **Stop Redis:**
   ```bash
   docker-compose down
   ```

#### Accessing Redis CLI

Access the Redis interactive shell:
```bash
docker-compose exec redis redis-cli
```

Common commands:
```bash
PING                    # Test connection
KEYS *                  # List all keys
GET <key>              # Get value by key
SET <key> <value>      # Set key-value pair
FLUSHALL               # Clear all data
INFO                   # Server information
EXIT                   # Exit CLI
```

---

### Option 2: Local Installation (macOS/Linux)

#### macOS - Using Homebrew

1. **Install Redis:**
   ```bash
   brew install redis
   ```

2. **Start Redis:**
   ```bash
   brew services start redis
   ```

3. **Verify it's running:**
   ```bash
   redis-cli ping
   ```

4. **Stop Redis:**
   ```bash
   brew services stop redis
   ```

#### Linux (Ubuntu/Debian)

1. **Install Redis:**
   ```bash
   sudo apt-get update
   sudo apt-get install redis-server
   ```

2. **Start Redis:**
   ```bash
   sudo systemctl start redis-server
   ```

3. **Verify it's running:**
   ```bash
   redis-cli ping
   ```

4. **Stop Redis:**
   ```bash
   sudo systemctl stop redis-server
   ```

---

### Option 3: Local Installation (Windows)

#### Using Windows Subsystem for Linux (WSL2) - Recommended

1. **Install Redis in WSL2:**
   ```bash
   sudo apt-get update
   sudo apt-get install redis-server
   ```

2. **Start Redis:**
   ```bash
   redis-server
   ```

3. **In another terminal, verify it's running:**
   ```bash
   redis-cli ping
   ```

#### Using Pre-built Windows Binaries

1. Download from: https://github.com/microsoftarchive/redis/releases
2. Extract and run `redis-server.exe`
3. Verify: Open another terminal and run `redis-cli ping`

#### Using Docker Desktop (Easiest)

Install Docker Desktop for Windows and use Option 1 (Docker Compose).

---

## Configuration for Development

### Using Local Redis (macOS/Linux/WSL)

Update `.env` file:
```env
REDIS_URL=redis://localhost:6379/0
```

### Using Docker Compose

Keep the default configuration:
```env
REDIS_URL=redis://redis:6379/0
```

### Using Remote Redis

For production or remote Redis instances:
```env
REDIS_URL=redis://username:password@host:port/database
```

Example with authentication:
```env
REDIS_URL=redis://:mypassword@redis.example.com:6379/0
```

---

## Verification

### Check Connection from Backend

1. **Start the backend:**
   ```bash
   cd backend
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Check for Redis connection errors** in the logs. If Redis is properly connected, you should not see connection refused errors.

### Test with Python

Create a test script `test_redis.py` in the backend directory:

```python
import redis
import os

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
r = redis.from_url(redis_url)

try:
    response = r.ping()
    print(f"✓ Redis connection successful: {response}")
    
    # Test set/get
    r.set("test_key", "test_value", ex=60)
    value = r.get("test_key")
    print(f"✓ Test key-value pair: {value}")
    
except Exception as e:
    print(f"✗ Redis connection failed: {e}")
```

Run the test:
```bash
cd backend
python test_redis.py
```

---

## Common Issues & Troubleshooting

### Connection Refused

**Error:** `ConnectionError: Error -2 trying to connect to redis://localhost:6379/0`

**Solutions:**
- Check if Redis is running: `redis-cli ping`
- Verify `REDIS_URL` in `.env` matches your Redis configuration
- Ensure Redis is listening on the correct port (default: 6379)

### Docker-specific Issues

**Redis container won't start:**
```bash
# Check logs
docker-compose logs redis

# Rebuild the container
docker-compose down
docker-compose up redis --build
```

**Port already in use:**
```bash
# Stop all containers
docker-compose down

# Or change the port in docker-compose.yml
```

### Memory Issues

Redis keeps data in memory. If running out of memory:

1. **Check memory usage:**
   ```bash
   redis-cli INFO memory
   ```

2. **Clear old data:**
   ```bash
   redis-cli FLUSHALL
   ```

3. **Set eviction policy** in `redis.conf`:
   ```
   maxmemory 256mb
   maxmemory-policy allkeys-lru
   ```

### Slow Responses

Monitor Redis performance:
```bash
# Monitor all commands
redis-cli MONITOR

# Get stats
redis-cli INFO stats
```

---

## Production Considerations

### Persistence

For production, enable persistence to prevent data loss:

1. **RDB (Snapshots)** - Point-in-time snapshots
2. **AOF (Append-Only File)** - Write-ahead logging

Configure in `redis.conf`:
```
save 900 1          # Save if 1 key changed in 900 sec
appendonly yes      # Enable AOF
```

### Authentication

Set Redis password in `redis.conf`:
```
requirepass mySecurePassword
```

Update `.env`:
```env
REDIS_URL=redis://:mySecurePassword@localhost:6379/0
```

### Clustering & High Availability

For production deployments, consider:
- Redis Sentinel for high availability
- Redis Cluster for horizontal scaling
- Managed Redis services (AWS ElastiCache, Azure Cache for Redis, etc.)

---

## Resources

- [Official Redis Documentation](https://redis.io/documentation)
- [Redis Commands](https://redis.io/commands)
- [Docker Redis Image](https://hub.docker.com/_/redis)
- [Python Redis Client](https://github.com/redis/redis-py)

