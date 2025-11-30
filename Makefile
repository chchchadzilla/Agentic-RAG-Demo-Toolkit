SHELL := /bin/bash

.PHONY: install dev backend frontend ingest test lint

install:
	cd backend && uv sync
	cd frontend && npm install

dev:
	docker compose -f infrastructure/docker-compose.yml up --build

backend:
	cd backend && uv run uvicorn app.main:app --reload

frontend:
	cd frontend && npm run dev

ingest:
	cd backend && uv run python -m app.ingestion.loader

test:
	cd backend && uv run pytest
	cd frontend && npm run test

lint:
	cd backend && uv run ruff check
	cd frontend && npm run lint
