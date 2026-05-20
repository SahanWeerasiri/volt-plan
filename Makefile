SHELL := /bin/zsh

PROJECT_ROOT := $(CURDIR)
BACKEND_DIR := $(PROJECT_ROOT)/backend
FRONTEND_DIR := $(PROJECT_ROOT)/frontend

.PHONY: help install install-backend install-frontend up down restart logs backend-dev frontend-dev
.PHONY: test-backend build-frontend lint-frontend db-status db-logs db-shell db-size db-connections seed db-clear
.PHONY: migrate migrate-make migrate-downgrade migrate-status drive-setup

help:
	@echo "Available targets:"
	@echo "  install            Install backend and frontend dependencies"
	@echo "  install-backend    Install Python dependencies from requirements.txt"
	@echo "  install-frontend   Install Node dependencies"
	@echo "  up                 Start all services with docker compose"
	@echo "  down               Stop all services"
	@echo "  restart            Restart all services"
	@echo "  logs               Tail all service logs"
	@echo "  backend-dev        Run backend locally (uvicorn --reload)"
	@echo "  frontend-dev       Run frontend locally (vite dev server)"
	@echo "  test-backend       Run backend pytest suite"
	@echo "  build-frontend     Build frontend"
	@echo "  lint-frontend      Lint frontend"
	@echo "  db-status          Show DB container and readiness"
	@echo "  db-logs            Tail Postgres logs"
	@echo "  db-shell           Open psql shell in DB container"
	@echo "  db-size            Show database size"
	@echo "  db-connections     Show active DB connections"
	@echo "  seed               Seed the database with initial data"
	@echo "  db-clear           Clear all data from the database tables"
	@echo "  migrate            Apply pending database migrations"
	@echo "  migrate-make       Generate a new migration (make migrate-make MSG='description')"
	@echo "  migrate-downgrade  Downgrade to previous migration"
	@echo "  migrate-status     Show current migration status"
	@echo "  drive-setup        Setup Google Drive credentials (requires credentials.json)"

install: install-backend install-frontend

install-backend:
	cd "$(BACKEND_DIR)" && pip install -r requirements.txt

install-frontend:
	cd "$(FRONTEND_DIR)" && npm install

up:
	docker compose up -d --build

down:
	docker compose down

restart: down up

logs:
	docker compose logs -f --tail=200

backend-dev:
	cd "$(BACKEND_DIR)" && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

frontend-dev:
	cd "$(FRONTEND_DIR)" && npm run dev

test-backend:
	cd "$(BACKEND_DIR)" && pytest

build-frontend:
	cd "$(FRONTEND_DIR)" && npm run build

lint-frontend:
	cd "$(FRONTEND_DIR)" && npm run lint

db-status:
	docker compose ps db && docker compose exec db pg_isready -U voltplan -d voltplan

db-logs:
	docker compose logs -f db

db-shell:
	docker compose exec db psql -U voltplan -d voltplan

db-size:
	docker compose exec db psql -U voltplan -d voltplan -c "SELECT pg_size_pretty(pg_database_size('voltplan')) AS db_size;"

db-connections:
	docker compose exec db psql -U voltplan -d voltplan -c "SELECT pid, usename, application_name, state, query_start FROM pg_stat_activity WHERE datname='voltplan' ORDER BY query_start DESC;"

seed:
	docker compose exec backend python -m app.seeds.run_seed

db-clear:
	docker compose exec backend python -m app.scripts.clear_db

migrate:
	docker compose exec backend alembic -c /app/alembic/alembic.ini upgrade head

migrate-make:
	cd "$(BACKEND_DIR)" && alembic -c alembic/alembic.ini revision --autogenerate -m "$(MSG)"

migrate-downgrade:
	docker compose exec backend alembic -c /app/alembic/alembic.ini downgrade -1

migrate-status:
	docker compose exec backend alembic -c /app/alembic/alembic.ini current

drive-setup:
	@./setup-drive.sh
