# Foccacia – Football Groups Web Application

[![version](https://img.shields.io/badge/version-1.0-green)](https://img.shields.io/badge/version-1.0-green)

## Overview

This project implements a **football team group management system** composed of:

- A RESTful Web API
- A server-side rendered Web UI
- A service layer implementing business logic
- A pluggable data layer (in-memory or Elastic-ready)

Users can search football teams and leagues using an external football API, create personal groups, and manage favorite teams by league and season.

---
## Important Notes

### 1. Code Organization
- The layered architecture must be preserved
- Routing, logic, and persistence are strictly separated
- The server module only coordinates requests

### 2. Layer Responsibilities
- Web API / Web UI: request handling and response formatting
- Services: business logic, validation, authorization
- Data layer: persistence and data access
- External API: football teams, leagues, and seasons data

### 3. Authentication
- Users are identified using a UUID token
- Tokens are generated using `crypto.randomUUID()`
- API requests require a Bearer token in the Authorization header
- Web UI authentication uses sessions via Passport.js
---