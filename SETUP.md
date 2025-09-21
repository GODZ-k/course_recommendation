# Course Management Monorepo Setup

This is a monorepo containing multiple applications and shared packages for a course management system.

## Structure

```
coursemanagement/
├── apps/
│   ├── auth/           # Authentication service
│   ├── course/         # Course management service
│   ├── project/        # Next.js frontend application
│   ├── recommendation/ # Recommendation service
│   └── web/           # Web application
├── packages/
│   ├── db/            # Database models and utilities
│   ├── eslint-config/ # Shared ESLint configuration
│   ├── typescript-config/ # Shared TypeScript configuration
│   └── ui/            # Shared UI components
└── package.json       # Root package.json with workspace configuration
```

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build all packages:**
   ```bash
   npm run build
   ```

3. **Start development servers:**
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run build` - Build all packages and apps
- `npm run dev` - Start all development servers
- `npm run lint` - Lint all packages and apps
- `npm run format` - Format code with Prettier
- `npm run check-types` - Type check all TypeScript files

## Services

### Auth Service (Port: TBD)
- Handles user authentication
- JWT token management
- User registration and login

### Course Service (Port: TBD)
- Course management
- Course data processing
- CSV import functionality

### Recommendation Service (Port: TBD)
- Course recommendations
- AI-powered matching

### Project App (Port: 9002)
- Next.js frontend with AI features
- Course matching interface
- Admin dashboard

### Web App (Port: 3000)
- Main web application
- Course browsing and management

## Shared Packages

### @repo/db
- Database connection utilities
- Mongoose models for Auth, Course, and Recommendation
- Shared database configuration

### @repo/ui
- Reusable UI components
- Shared component library

### @repo/eslint-config
- Shared ESLint configurations
- Consistent code style across all packages

### @repo/typescript-config
- Shared TypeScript configurations
- Consistent type checking across all packages

## Development

Each app can be developed independently:

```bash
# Start specific app
cd apps/auth && npm run dev
cd apps/course && npm run dev
cd apps/project && npm run dev
cd apps/recommendation && npm run dev
cd apps/web && npm run dev
```

## Environment Variables

Create `.env` files in each app directory as needed:

- Database connection strings
- JWT secrets
- API keys
- Port configurations

## Troubleshooting

1. **Dependency issues:** Run `npm install` from the root directory
2. **Build errors:** Ensure all TypeScript configurations are correct
3. **Port conflicts:** Check that each service uses a unique port
4. **Database connection:** Verify MongoDB connection strings in environment variables
