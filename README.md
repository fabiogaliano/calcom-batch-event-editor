# Cal.com Batch Event Editor

Cal.com doesn't have batch editing, so I built this for myself. Sharing it in case others find it useful.

Lets you edit multiple Cal.com event types at once instead of clicking through each one individually. Also allows individual editing that's faster than Cal.com's interface.

## Screenshot

![Cal.com Batch Event Editor](screenshot.png)

## Features

- **Individual Event Management**: Edit single event types with real-time change tracking
- **Batch Operations**: Update multiple events simultaneously with common settings
- **Time Management**: Configure buffers, booking notices, slot intervals, and scheduling
- **Full Cal.com Integration**: Direct integration with Cal.com v2 API

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) (latest version)
- Cal.com API key (format: `cal_xxxxxx`)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/calcom-event-manager.git
   cd calcom-event-manager
   ```

2. Install dependencies:

   ```bash
   bun install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env
   # Edit .env file with your Cal.com credentials
   ```

4. Start the development server:

   ```bash
   bun dev
   ```

5. Open your browser to `http://localhost:3006`

## Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
CALCOM_API_KEY=cal_your_api_key_here
CALCOM_API_URL=https://api.cal.com
CALCOM_USERNAME=your-cal-username
```

Required:

- `CALCOM_API_KEY`: Your Cal.com API key (get it from [Cal.com Dashboard](https://app.cal.com/settings/developer))
- `CALCOM_USERNAME`: Your Cal.com username (required to fetch your event types and for preview links)

Optional:

- `CALCOM_API_URL`: Update Cal.com API base URL if outdated (defaults to `https://api.cal.com/v2`)

## Usage

### Individual Event Management

1. **View Events**: All your Cal.com event types are displayed in a clean list
2. **Edit Fields**: Click on any field to edit it inline
3. **Save Changes**: Use the "Save" button for individual events that have changes
4. **Reset Changes**: Use the "Reset" button to discard unsaved changes

### Batch Operations

1. **Select Events**: Use checkboxes to select multiple events
2. **Set Common Values**: Use the batch operations panel to set common settings
3. **Apply Changes**: Click "Update Selected Events" to apply changes to all selected events

### Supported Fields

- **Basic Information**: Title, slug, description, color
- **Timing**: Duration, slot intervals, offset start
- **Buffers**: Before/after event buffers
- **Booking Rules**: Minimum booking notice
- **Scheduling**: Schedule assignment

## Technology Stack

- **Runtime**: [Bun](https://bun.sh) - Fast JavaScript runtime
- **Frontend Framework**: [Preact](https://preactjs.com) - Lightweight React alternative
- **Styling**: [TailwindCSS v4](https://tailwindcss.com) - Utility-first CSS framework
- **Build Tool**: Custom Bun-based build system
- **API Integration**: Cal.com v2 API with proper authentication

## Architecture

### Backend (`src/index.tsx`)

- Bun.serve() with route-based API handling
- Proxy to Cal.com v2 API with authentication
- Environment configuration management
- Static file serving

### Frontend Structure

- **Components**: Modular UI components with TypeScript
- **Hooks**: Custom hooks for state management and business logic
- **Services**: API integration layer
- **Utils**: Validation and data transformation utilities

### State Management

- Custom hook-based architecture
- Real-time change tracking with deep comparison
- Optimistic UI updates with error handling

## Development

### Available Scripts

```bash
bun dev          # Start development server with hot reloading
bun start        # Start production server
bun run build    # Build for production
bun install      # Install dependencies
```

### Building for Production

```bash
bun run build
```

This creates optimized production files in the `dist/` directory.

### Project Structure

```
src/
├── components/          # UI components
├── hooks/              # Custom React hooks
├── services/           # API integration
├── utils/              # Helper functions
├── types.ts           # TypeScript type definitions
├── index.tsx          # Server entry point
├── frontend.tsx       # Client entry point
└── index.html         # HTML template
```

## API Integration

This application integrates with Cal.com's v2 API:

- **Authentication**: Bearer token authentication
- **API Version**: 2024-06-14
- **Endpoints Used**:
  - `GET /v2/event-types` - Fetch event types
  - `PATCH /v2/event-types/{id}` - Update event types

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Cal.com](https://cal.com)
- [Bun](https://bun.sh)
- [Preact](https://preactjs.com)
- [TailwindCSS](https://tailwindcss.com)
