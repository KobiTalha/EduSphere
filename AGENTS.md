# AGENTS.md

## NestJS

The backend is under `backend/`, and its source files are under `backend/src/`.

Before changing backend code, consult the current NestJS documentation at https://docs.nestjs.com/llms.txt. Follow the existing project patterns and prefer NestJS first-party packages for integrations before adding another library or writing a replacement.

The project README specifies Node.js 20.19+ or 22.12+ for NestJS packages that load through `require(esm)`.
