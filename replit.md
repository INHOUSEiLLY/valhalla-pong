# Overview

This is a 3D Pong game built with React, Three.js, and Express. The application features a full-stack architecture with a React frontend using React Three Fiber for 3D rendering, and an Express backend with PostgreSQL database support via Drizzle ORM. The game includes keyboard controls, sound effects, score tracking, and a modern UI built with Radix UI components and Tailwind CSS.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework & Rendering**
- React 18 with TypeScript for type safety
- React Three Fiber (@react-three/fiber) as the primary 3D rendering engine, wrapping Three.js for declarative 3D scenes
- React Three Drei (@react-three/drei) for helpful 3D components and utilities (KeyboardControls, etc.)
- React Three Postprocessing for visual effects and shaders
- Vite as the build tool and development server with HMR support

**State Management**
- Zustand with subscribeWithSelector middleware for game state (phase management: ready/playing/ended)
- Zustand for audio state (sound effects, mute control)
- TanStack React Query for server state management and API data fetching

**UI Components**
- Radix UI primitives for accessible, unstyled component foundation
- Tailwind CSS for styling with custom design tokens (CSS variables for theming)
- shadcn/ui component patterns (Button, Card, Dialog, etc.)
- Custom 3D game components (PongScene, Paddle, Ball, Scoreboard)

**Build Configuration**
- TypeScript with strict mode enabled
- Path aliases (@/ for client/src, @shared/ for shared)
- GLSL shader support via vite-plugin-glsl
- Asset handling for 3D models (GLTF/GLB) and audio files (MP3/OGG/WAV)

## Backend Architecture

**Server Framework**
- Express.js with TypeScript for RESTful API endpoints
- HTTP server creation via Node's built-in http module
- Session-based architecture preparation (connect-pg-simple for session store)

**Development Setup**
- Vite middleware mode for development with HMR
- Custom error overlay (@replit/vite-plugin-runtime-error-modal)
- Separate production and development serving strategies
- Request/response logging middleware with duration tracking

**API Design**
- RESTful endpoints prefixed with `/api`
- JSON request/response format
- Centralized error handling middleware
- Storage abstraction layer for data operations

**Data Layer**
- Storage interface (IStorage) for CRUD operations
- In-memory storage implementation (MemStorage) for development/testing
- Prepared for PostgreSQL integration via storage interface

## Database Schema

**ORM & Migrations**
- Drizzle ORM for type-safe database queries
- Drizzle Kit for schema migrations (migrations stored in ./migrations)
- Zod integration for runtime validation via drizzle-zod

**Current Schema**
- Users table with id (serial primary key), username (unique text), password (text)
- Schema defined in shared/schema.ts for use across client and server
- Type exports: InsertUser (for creation), User (for selection)

**Database Provider**
- Configured for PostgreSQL dialect
- Neon serverless driver (@neondatabase/serverless) for connection pooling
- Environment-based connection via DATABASE_URL

## External Dependencies

**Database**
- PostgreSQL (via Neon serverless driver)
- Connection managed through DATABASE_URL environment variable
- Session store using connect-pg-simple for PostgreSQL-backed sessions

**3D Graphics & Audio**
- Three.js ecosystem (React Three Fiber, Drei, Postprocessing)
- GLSL shaders for custom visual effects
- Browser Web Audio API for sound effects (hit sounds, success sounds)

**UI Framework**
- Radix UI primitives (30+ component primitives)
- Tailwind CSS with PostCSS for processing
- Fontsource for Inter font family

**Development Tools**
- TSX for TypeScript execution in development
- ESBuild for production server bundling
- Vite for frontend bundling and development server

**Deployment Considerations**
- Separate build commands for client (Vite) and server (ESBuild)
- Production mode uses compiled JavaScript from dist/
- Static assets served from dist/public after build
- Environment variable validation (DATABASE_URL required at runtime)