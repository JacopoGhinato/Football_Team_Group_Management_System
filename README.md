
# FOCCACIA  
**FOotball Complete Clubs API and Chelas Internet Application**

[![version](https://img.shields.io/badge/version-1.0-green)](https://img.shields.io/badge/version-1.0-green)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Express](https://img.shields.io/badge/Express.js-Backend-lightgrey)
![REST](https://img.shields.io/badge/API-REST-blue)

---

## Overview

FOCCACIA is a modular web application and REST API that integrates an external Football API to provide structured access to football clubs, leagues, and seasons.  
The system supports authenticated users, private group management, and scalable data persistence, following industry-standard backend architecture practices.

---

## Value

- Centralized access to football data through a unified API
- User-specific data isolation and access control
- Scalable architecture with pluggable storage
- Clean separation between API, UI, business logic, and persistence
- Suitable for production environments and extensible for future features

---


## Functional Capabilities

- Search football clubs by name
- Retrieve leagues and seasons associated with teams
- Create, edit, list, and delete private groups
- Add and remove teams from groups
- Register users and authenticate access
- Web UI and REST API parity

---

## Authentication & Security

- User identification via UUID tokens
- Bearer token authentication for REST API
- Session-based authentication for Web UI
- Group-level data isolation per user
- Access restrictions enforced at service layer

---
## Architecture

The application follows a layered architecture designed to ensure scalability, maintainability, and clear separation of concerns.
Each layer is isolated and can be independently extended or replaced without impacting the others.

## Core Modules

### foccacia-server.mjs
Initializes the Express server, configures middleware, authentication, routing, and static assets.

### foccacia-web-api.mjs
Defines REST endpoints for managing users, groups, teams, and leagues.  
All business logic is delegated to the service layer.

### foccacia-web-site.js
Implements the server-side rendered Web UI using Handlebars, providing a user-friendly interface equivalent to the REST API.

### foccacia-services.mjs
Contains the core business logic, including validation, authorization, and coordination between persistence and external APIs.

### authWebUI.js
Manages authentication and session handling using Passport.js.

### Persistence Layer
- **foccacia-data-mem.mjs**: In-memory storage for development and testing  
- **foccacia-data-elastic.mjs**: ElasticSearch-based storage for production environments
---

### Requirements
- Node.js 18 or higher
- ElasticSearch (optional, recommended for production)

### Install Dependencies
```bash
npm install

## Testing

Automated tests are implemented using Mocha.

## Technology Stack

- Node.js (ES Modules)
- Express.js
- Passport.js
- Handlebars
- ElasticSearch
- RESTful APIs
- HTML, CSS, JavaScript
- Mocha