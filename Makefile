# ==========================================
# Red Tetris
# ==========================================


help:
	@echo ""
	@echo "Red Tetris Commands"
	@echo ""
	@echo "make install     Install dependencies"
	@echo "make dev         Run client and server in development"
	@echo "make dev-client  Run Vite client"
	@echo "make dev-server  Run Fastify server"
	@echo "make build       Build frontend and backend"
	@echo "make start       Start production server"
	@echo "make test        Run Jest tests"
	@echo "make coverage    Run coverage report"
	@echo "make clean       Remove generated files"
	@echo ""

install:
	npm install

dev:
	npm run dev

dev-client:
	npm run dev:client

dev-server:
	npm run dev:server

build:
	npm run build

start:
	npm run start

test:
	npm test

coverage:
	npm run coverage

lint:
	npm run lint

lint-fix:
	npm run lint:fix

format:
	npm run format

format-check:
	npm run format:check

url:
	@echo "The public IP address is: "
	@curl ifconfig.me
	@echo

clean:
	rm -rf dist
	rm -rf coverage
	rm -rf .vite
	rm -rf node_modules/.cache

fclean:
	rm -rf dist
	rm -rf coverage
	rm -rf .vite
	rm -rf node_modules

.PHONY: help install dev dev-client dev-server build start test coverage clean