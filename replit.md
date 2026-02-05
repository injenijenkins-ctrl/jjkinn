# replit.md

## Overview

This is a Valentine's Day themed web application called "rest-express" - a romantic, playful experience featuring photo galleries, love notes/memories, interactive games, quizzes, and a Valentine's Day response tracker. The app uses a full-stack TypeScript architecture with React frontend and Express backend, connected to a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, bundled via Vite
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Theming**: next-themes for dark/light mode toggle
- **Animations**: Framer Motion for micro-animations and bear hug effect
- **SEO**: react-helmet-async for per-page meta tags
- **File Uploads**: Uppy with AWS S3 presigned URL support

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript compiled with TSX for development, esbuild for production
- **API Design**: REST endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Database**: PostgreSQL with Drizzle ORM
- **File Storage**: Google Cloud Storage integration via Replit object storage sidecar

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` - defines tables for memories, photos, quiz questions, game scores, and valentine responses
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization
- **Validation**: Zod schemas derived from Drizzle schemas using drizzle-zod

### Project Structure
```
client/           # React frontend
  src/
    components/   # Reusable UI components
    pages/        # Route pages (Home, Gallery, Notes, Games, Quizzes)
    hooks/        # Custom React hooks for data fetching
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API route handlers
  storage.ts      # Database operations interface
  db.ts           # Database connection
  replit_integrations/  # Object storage service
shared/           # Shared between client and server
  schema.ts       # Database schema definitions
  routes.ts       # API route contracts with Zod validation
```

### Key Design Patterns
- **API Contracts**: Routes defined in `shared/routes.ts` with request/response Zod schemas, ensuring type safety across client and server
- **Storage Interface**: `IStorage` interface in `server/storage.ts` abstracts database operations
- **Custom Hooks**: Each data entity (memories, photos, quizzes, scores, valentine) has dedicated React hooks for CRUD operations
- **Component Composition**: AppShell wraps all pages providing consistent navigation and theming

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### File Storage
- **Google Cloud Storage**: Object storage accessed via Replit sidecar at `http://127.0.0.1:1106`
- **Presigned URLs**: Files uploaded directly to storage using presigned URLs

### UI Libraries
- **shadcn/ui**: Complete component library based on Radix UI primitives
- **Radix UI**: Accessible, unstyled component primitives
- **Lucide React**: Icon library

### Build & Development
- **Vite**: Frontend bundler with HMR support
- **esbuild**: Server-side bundling for production
- **TSX**: TypeScript execution for development

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required)
- `PUBLIC_OBJECT_SEARCH_PATHS`: Optional paths for public object storage access