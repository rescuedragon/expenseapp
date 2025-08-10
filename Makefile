.PHONY: help dev backend-dev web-dev seed test lint

help:
	@echo "Available targets:"
	@echo "  dev           - docker compose up --build (requires Docker)"
	@echo "  backend-dev   - placeholder for backend dev"
	@echo "  web-dev       - placeholder for web dev"
	@echo "  seed          - run sample seed script"
	@echo "  test          - run tests"
	@echo "  lint          - run eslint"

dev:
	@docker compose -f infra/docker-compose.yml up --build

backend-dev:
	@echo "TODO: implement backend dev script"

web-dev:
	@echo "TODO: implement web dev script"

seed:
	@pnpm -w -s dlx tsx scripts/seed_sample.ts || true

test:
	@pnpm -w -s run test || true

lint:
	@pnpm -w -s run lint || true
