# Crypto Portfolio & Trading Journal

A multi-user crypto portfolio tracker and trading journal built with modern full-stack technologies. This project focuses on backend engineering, financial calculations, portfolio analytics, and scalable application architecture.

## Overview

The Crypto Portfolio & Trading Journal is designed to help traders manage their portfolios, record trades, track performance, and evaluate their trading decisions through data-driven analytics.

The project is being developed as a hands-on learning experience, applying real-world software engineering practices such as modular architecture, authentication, authorization, database relationships, validation, testing, and financial logic.

## Tech Stack

### Backend
- **NestJS** – Backend framework
- **TypeScript** – Programming language
- **Prisma ORM** – Database ORM
- **JWT** – Authentication
- **bcrypt** – Password hashing
- **Jest** – Unit testing

### Database
- **PostgreSQL** – Relational database

### Planned Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Planned Integrations
- CoinGecko API – Cryptocurrency market data

### Planned Deployment
- Vercel – Frontend
- Render / Railway – Backend
- Neon PostgreSQL – Database

## Implemented Features

### Authentication & Security
- User registration
- User login
- Password hashing with bcrypt
- JWT-based authentication
- Protected API endpoints
- Authenticated user identification
- User-specific resource ownership validation

### Portfolio Management
- Create, retrieve, update, and delete portfolios
- Multiple portfolios per user
- Initial balance tracking
- Available balance management
- Capital reservation when opening trades
- Portfolio ownership validation

### Trade Management
- Create and retrieve trades
- Update trade information
- Delete trades
- LONG and SHORT positions
- OPEN and CLOSED trade statuses
- Dedicated trade-closing endpoint
- Entry price and exit price tracking
- Stop-loss and take-profit levels
- Trade validation and lifecycle restrictions
- Realized P&L calculation

### Portfolio Analytics
- Total trades
- Open and closed trades
- Winning, losing, and breakeven trades
- Win rate
- Total realized P&L
- Average winning and losing P&L
- Best and worst trades
- Portfolio performance
- Invested capital
- Portfolio equity
- Historical equity snapshots
- Equity curve data
- Maximum drawdown
- Expectancy
- Profit factor
- Risk/reward ratio
- Performance breakdown by cryptocurrency
- Performance breakdown by position type (LONG / SHORT)

### Testing
- Unit tests using Jest
- Financial calculation tests
- Trade validation tests
- Portfolio analytics tests
- Service-level tests with mocked dependencies

**Latest testing status:** 37 tests passing across 6 test suites.

## Project Structure

Current backend structure:

```txt
crypto-journal-app/
└── backend/
    ├── src/
    │   ├── auth/
    │   ├── users/
    │   ├── trades/
    │   ├── portfolio/
    │   ├── common/
    │   ├── generated/
    │   │   └── prisma/
    │   ├── prisma/
    │   └── main.ts
    ├── prisma/
    │   └── schema.prisma
    ├── test/
    ├── prisma.config.ts
    ├── package.json
    └── pnpm-lock.yaml
```

The frontend and additional modules will be added as development progresses.

## Backend Architecture

The backend follows NestJS modular architecture, separating application responsibilities into modules.

- **Auth Module** – Registration, login, and authentication.
- **Users Module** – User-related operations.
- **Trades Module** – Trade management, lifecycle validation, and P&L calculations.
- **Portfolio Module** – Portfolio management, financial analytics, and snapshots.
- **Prisma Module** – Database access and Prisma Client integration.

### Architecture Principles

- Separation of concerns
- Service-layer business logic
- DTO-based input validation
- Modular application structure
- Centralized database access
- Authentication and authorization
- User-specific data ownership
- Unit testing of business logic

## Database Design

The core database models include:

### Users
- `id`
- `email`
- `passwordHash`
- `createdAt`

### Portfolios
- `id`
- `name`
- `balance`
- `initialBalance`
- `userId`
- `createdAt`

### Trades
- `id`
- `coin`
- `position`
- `entry`
- `exit`
- `stopLoss`
- `takeProfit`
- `quantity`
- `status`
- `portfolioId`
- `createdAt`

### Portfolio Snapshots
- `id`
- `portfolioId`
- `balance`
- `investedCapital`
- `equity`
- `snapshotDate`
- `createdAt`

The database uses relational models and Prisma-managed migrations to maintain schema consistency.

## Financial Logic

The application implements several financial calculations to support portfolio and trading analytics.

| Metric | Description |
|---|---|
| Realized P&L | Calculates profit or loss from closed trades |
| Win Rate | Percentage of profitable closed trades |
| Average P&L | Average profit or loss per trade |
| Expectancy | Expected average result per trade |
| Profit Factor | Gross profit divided by gross loss |
| Risk/Reward | Potential reward compared to planned risk |
| Drawdown | Decline from a previous portfolio equity peak |
| Equity Curve | Historical portfolio equity based on snapshots |

The application supports LONG and SHORT P&L calculations.

## Development Roadmap

### Phase 1 – Foundation
- [x] TypeScript fundamentals
- [x] NestJS setup
- [x] PostgreSQL setup
- [x] Prisma integration
- [x] Authentication system

### Phase 2 – Core Backend Features
- [x] Portfolio CRUD
- [x] Trade CRUD
- [x] JWT authentication and protected APIs
- [x] Trade lifecycle management
- [x] Capital reservation

### Phase 3 – Portfolio Analytics
- [x] Realized P&L calculations
- [x] Trade statistics
- [x] Portfolio performance
- [x] Historical equity snapshots
- [x] Drawdown analysis
- [x] Expectancy and profit factor
- [x] Risk/reward calculations
- [x] Performance breakdown by coin and position

### Phase 4 – Advanced Backend Engineering
- [ ] Date-based analytics and filtering
- [ ] Database query optimization
- [ ] Advanced Prisma queries
- [ ] Transactions and data consistency improvements
- [ ] API documentation with Swagger
- [ ] Exception handling and logging improvements
- [ ] Rate limiting and configuration management

### Phase 5 – Market Data Integration
- [ ] CoinGecko API integration
- [ ] Current cryptocurrency prices
- [ ] Unrealized P&L
- [ ] Historical market data
- [ ] Background jobs
- [ ] Redis integration
- [ ] Notifications

### Phase 6 – Testing & Reliability
- [x] Unit testing
- [x] Financial calculation tests
- [x] Service-level tests
- [ ] Database integration tests
- [ ] End-to-end testing
- [ ] Security testing
- [ ] Performance testing

### Phase 7 – Frontend Development
- [ ] Next.js project setup
- [ ] Authentication interface
- [ ] Dashboard
- [ ] Portfolio management interface
- [ ] Trade management interface
- [ ] Trading journal
- [ ] Analytics and charts
- [ ] Market data integration
- [ ] Responsive design

### Phase 8 – Deployment & Production
- [ ] Hosted PostgreSQL database
- [ ] Backend deployment
- [ ] Frontend deployment
- [ ] CI/CD pipeline
- [ ] Production security improvements
- [ ] Monitoring and logging
- [ ] Documentation
- [ ] Final application review

## Installation

### Prerequisites
- Node.js
- pnpm
- PostgreSQL

### Clone Repository

```bash
git clone https://github.com/roychrlstian/crypto-journal-app.git
cd crypto-journal-app
```

### Backend Setup

```bash
cd backend
pnpm install
```

Configure your environment variables in a `.env` file.

```env
DATABASE_URL=
DIRECT_URL=
JWT_SECRET=
PORT=
```

Run Prisma migrations and generate the Prisma Client using the project's configured Prisma scripts.

```bash
pnpm prisma migrate dev
pnpm prisma generate
```

Start the development server:

```bash
pnpm start:dev
```

Run tests:

```bash
pnpm test
```

**Note:** The frontend setup will be documented once frontend development begins.

## Git Workflow

Suggested branch naming convention:

```txt
main
develop
feature/auth
feature/trades
feature/portfolio
feature/analytics
feature/market-data
feature/frontend
```

Use feature branches for individual features and merge completed, tested changes into the development branch.

## Learning Objectives

This project aims to develop practical experience in:

- TypeScript and object-oriented programming
- Backend development with NestJS
- REST API design
- Authentication and authorization
- Relational database design
- Prisma ORM and database migrations
- Financial calculations and business logic
- Modular and maintainable architecture
- Unit and integration testing
- API security and data validation
- Background processing and external API integration
- Full-stack application development
- Deployment and production engineering

## Author

**Roy Christian Cruz**

BS Information Technology Graduate | Backend & Full-Stack Developer

## License

This project is intended for educational and portfolio purposes.