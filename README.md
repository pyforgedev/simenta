# SIMENTA-Task-Management-Application
SIMENTA adalah sebuah proyek manajemen tugas yang dikembangkan menggunakan Node.js, Express.js, dan Sequelize. Proyek ini menyediakan fitur-fitur penting seperti validasi, autentikasi, dan autorisasi untuk membantu pengguna dalam mengatur dan mengelola tugas-tugas mereka secara efisien.

## Getting Started

### Prerequisites
- Docker & Docker Compose
- Git

### Quick Start

1. Clone repository
```bash
git clone https://github.com/pyforgedev/simenta.git
cd simenta
```

2. Setup environment
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start development
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

4. Access application
```
http://localhost:3000
```

## Testing

### Smoke Test

Run quick verification after applying fixes:

```bash
bash docs/test/test-smoke.sh
```

This validates:
- JavaScript syntax
- Environment configuration
- Docker services
- HTTP response
- Security headers
- Database connection

## Documentation

- `docs/audit/` - Security and code audit reports
- `docs/test/` - Test scripts
- `AGENTS.md` - Project architecture and conventions
