.PHONY: infra-up infra-down backend ai frontend test-backend test-ai test-frontend lint

infra-up:
	docker compose up -d mysql redis

infra-down:
	docker compose down

backend:
	cd backend && uvicorn app.main:app --reload --port 8000

ai:
	cd ai-service && uvicorn app.main:app --reload --port 8001

frontend:
	cd frontend && npm run dev

test-backend:
	cd backend && pytest

test-ai:
	cd ai-service && pytest

test-frontend:
	cd frontend && npm test

lint:
	cd backend && ruff check .
	cd ai-service && ruff check .
	cd frontend && npm run lint
