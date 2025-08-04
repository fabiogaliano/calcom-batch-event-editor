# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

- `bun install` - Install dependencies
- `bun dev` - Start development server with hot reloading (port 3006)
- `bun start` - Start production server
- `bun run build` - Build for production using custom build script

## Project Overview

Cal.com Event Manager - A web application for managing Cal.com event types with both individual and batch operations. Built with:

- **Runtime**: Bun (replaces Node.js)
- **Frontend**: Preact with TypeScript
- **Styling**: TailwindCSS v4 with bun-plugin-tailwind
- **Architecture**: Server-rendered HTML with Preact hydration
- **API**: Cal.com v2 API proxy through backend routes

### Key Features

- **Individual Event Management**: Edit single event types with real-time change tracking
- **Batch Operations**: Update multiple events simultaneously with common settings
- **Time Management**: Configure buffers, booking notices, slot intervals, and scheduling
- **API Integration**: Full Cal.com v2 API integration with proper authentication

## Architecture

### Backend (`src/index.tsx`)
- Bun.serve() with route-based API handling
- API proxy to Cal.com v2 (`/api/calcom/*` → Cal.com API)
- Environment configuration endpoint (`/api/config`)
- HTML serving for single-page application

### Frontend Structure
- **Main App** (`src/App.tsx`): Root component with state management coordination
- **Components**:
  - `BatchOperationsPanel`: Bulk update interface with usage statistics
  - `EventFormFields`: Individual event editing forms
  - `EventListControls`: List manipulation controls
  - `StatusNotification`: Toast notifications system
- **Hooks**:
  - `useEventManager`: Core business logic for event CRUD operations
  - `useSelectionManager`: Event selection and UI state management
  - `useStatusNotifications`: Toast notification system
- **Services**:
  - `calcomApiService`: Cal.com API integration with payload building
- **Utils**:
  - `eventFieldValidator`: Field validation and type conversion
  - `eventUpdateBuilder`: Form data to API payload transformation

### State Management Pattern

The app uses a custom hook-based architecture:

1. **Event Manager Hook** (`useEventManager`):
   - Manages event loading, updates, and API communication
   - Tracks changed events with original data comparison
   - Handles both individual and batch operations

2. **Selection Manager Hook** (`useSelectionManager`):
   - Manages UI state (selected events, expanded forms)
   - Provides bulk selection operations

3. **Status Notifications Hook** (`useStatusNotifications`):
   - Global notification system for user feedback

### Cal.com API Integration

- **Authentication**: Bearer token via `CALCOM_API_KEY` environment variable
- **API Version**: Uses 2024-06-14 version header
- **Endpoints**: 
  - `GET /v2/event-types` - List event types
  - `PATCH /v2/event-types/{id}` - Update individual event type
- **Payload Optimization**: Only sends changed fields to minimize API calls

## Environment Configuration

Required environment variables:
- `CALCOM_API_KEY` - Cal.com API key (format: `cal_xxxxxx`)
- `CALCOM_API_URL` - API base URL (default: `https://api.cal.com`)

## Development Workflow

### Running the Application
1. Set environment variables in `.env` file
2. `bun install` to install dependencies  
3. `bun dev` to start development server
4. Navigate to `http://localhost:3006`

### Code Patterns

- **Component Structure**: Functional components with TypeScript interfaces
- **State Updates**: Use functional setters to avoid React batching issues
- **API Calls**: Async/await pattern with proper error handling
- **Form Handling**: Real-time validation with change tracking
- **Styling**: TailwindCSS with responsive design patterns

### Key Implementation Details

- **Change Detection**: Deep comparison between current and original event data
- **Batch Operations**: Parallel API calls with progress tracking
- **Error Handling**: User-friendly error messages with detailed logging
- **Performance**: Optimized re-renders with proper key usage and memoization

## Bun Usage Guidelines

Default to using Bun instead of Node.js:

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun build <file.html|file.ts|file.css>` instead of `webpack` or `esbuild`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Bun automatically loads .env, so don't use dotenv