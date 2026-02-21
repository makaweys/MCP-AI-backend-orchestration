# MCP-AI-backend-orchestration

A comprehensive Node.js backend API with AI integration, code generation, and cloud provisioning capabilities.

## Features

### 1. User Authentication

- Sign up, login, logout
- JWT-based authentication with refresh tokens
- Password reset via email
- Change password
- Two-Factor Authentication (2FA) with Google Authenticator
- Session management

### 2. AI Integration

- Process prompts through OpenAI/Z.ai API
- Configurable models (GPT-4, GPT-3.5-turbo)
- Temperature and token control
- Interaction history tracking
- Optional user authentication

### 3. Code Generation

- Generate complete project structures
- Support for web, mobile, and API projects
- Multiple languages (TypeScript, JavaScript, Python)
- Framework support (Express, React, etc.)
- Automatic package.json generation
- Download as ZIP archive

### 4. Cloud Provisioning

- DigitalOcean droplet management
- Create, list, get, delete droplets
- Power actions (start, stop, reboot)
- Available regions, sizes, and images
- Resource tracking in database

### 5. MCP Pipeline

- Preprocessing, routing, processing, postprocessing
- Input validation and sanitization
- Comprehensive logging
- Error handling
- Metrics collection

### 6. Security Features

- Rate limiting
- Helmet.js security headers
- CORS configuration
- Input validation with Joi
- Password hashing with bcrypt
- JWT token authentication
- Session management

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT, bcrypt, speakeasy (2FA)
- **AI**: OpenAI API, Z.ai API
- **Cloud**: DigitalOcean API
- **Email**: Nodemailer
- **Validation**: Joi
- **Logging**: Winston
- **Testing**: Jest
- **Container**: Docker, Docker Compose

## Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis (optional, for rate limiting)
- DigitalOcean account (for cloud features)
- OpenAI API key (for AI features)
- SMTP server (for emails)

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd mcp-ai-backend-orchestration
```
