.PHONY: ci

ci:
	cd lib/common && npm ci && npm test
	cd backend && npm ci && npm run build && npm test
	cd frontend && npm ci && npm run build && npm test
