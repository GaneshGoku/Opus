# OpsDesk — Cloud Incident and Service Management Platform

Detect. Track. Resolve.

Ganesh Sonwane · Frigga Cloud Labs internship assessment

OpsDesk will centralize manually reported incidents, ownership and resolution history for a single engineering team. Phase 1 provides the development environment only.

## Local development

Use Node 24 and npm 10. From this directory run `npm install` for both workspaces or `npm run setup` for a clean lockfile install (replaces installed dependencies). Then run `npm run dev` and open http://127.0.0.1:5173. Stop both processes with Ctrl+C.

The React/Vite client in client/ uses Tailwind. The Express app in server/ listens on 127.0.0.1:5000. The Vite proxy forwards /api there. An unknown route returns JSON with status 404.

Defaults work without environment files. For later phases copy each .env.example to .env in the same directory. Keep secrets local. MongoDB and JWT configuration, authentication, seed data and incident features are pending. The seed command will arrive with the seed implementation.

Run `npm run lint` for ESLint, `npm run format` to apply Prettier, `npm test` for Vitest and `npm run build` to generate client/dist.

## Project references

- [Specification](docs/project-specification.md)
- [Architecture](docs/architecture.md)
- [API](docs/api-documentation.md)
- [Checks and results](docs/testing.md)
- [Development log](docs/development-log.md)
- [Code0 record](docs/code0-experience.md)
