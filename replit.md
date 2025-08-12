# Overview

This is a QR code-based greeting card application that allows users to create personalized digital greeting cards with optional background music. Users can generate QR codes that link to their greeting messages, making it easy to share special messages by scanning the code. The system includes an admin dashboard for managing greeting keys, viewing statistics, and customizing QR code appearance.

# User Preferences

Preferred communication style: Simple, everyday language.
Complete Vietnamese language interface throughout the application.
Copyright protection for "Ng Chien Thang" with developer tools blocking (F12, Ctrl+U, right-click).

# Recent Changes (December 2025)

✅ **Vietnamese Interface Complete** - All UI text converted to Vietnamese
✅ **Copyright Protection Implemented** - Footer attribution and HTML meta tags for "Ng Chien Thang"
✅ **Developer Tools Blocking** - Disabled F12, Ctrl+U, right-click, text selection
✅ **Console Protection** - Warning messages and periodic console clearing every 5 seconds
✅ **Footer Component** - Added copyright footer to all pages (home, auth, admin, greeting)
✅ **HTML Protection Styles** - Added CSS to prevent text selection and disable touch interactions
✅ **Admin-Only Registration Removed** - Only login form remains, admin user auto-created (chienthang/anhlacthang@)
✅ **QR Scanner Removed** - QR codes now link directly to greeting cards without requiring user-side scanning
✅ **Direct QR Links** - Admin generates QR codes that lead straight to `/g/${code}` greeting pages

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Authentication**: Passport.js with local strategy using scrypt for password hashing
- **Session Management**: Express sessions with PostgreSQL session store
- **File Handling**: Multer for audio and image file uploads with 10MB size limits
- **Rate Limiting**: Express rate limit middleware for API protection
- **Development**: Vite integration for hot module replacement in development

## Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Database**: Neon PostgreSQL for serverless database hosting
- **Schema**: Three main tables:
  - `users`: User accounts with username/password authentication
  - `greetingKeys`: Greeting cards with title, message, music files, QR customization
  - `greetingViews`: Analytics tracking for views and scans
- **Relations**: Foreign key relationships between users and their greeting keys

## File Storage & QR Generation
- **File Management**: Local file system storage with organized directories (music, logos, qr)
- **QR Code Generation**: QRCode library for generating PNG and SVG QR codes
- **Audio Support**: MP3 file uploads for background music
- **Image Support**: Logo uploads for QR code customization
- **File Cleanup**: Automatic file deletion when greeting keys are removed

## Security & Performance
- **Rate Limiting**: 100 requests per 15 minutes for general endpoints, 10 for strict endpoints
- **Input Validation**: Zod schemas for runtime type validation
- **File Validation**: MIME type checking for uploaded files
- **Session Security**: Secure session configuration with proper cookie settings
- **CORS**: Configured for cross-origin requests in development

# External Dependencies

## Database & Hosting
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Replit**: Development and hosting platform with built-in environment variables

## Core Libraries
- **React Ecosystem**: React 18, React DOM, React Hook Form, TanStack Query
- **UI Framework**: Radix UI components, Tailwind CSS, Lucide React icons
- **Backend Framework**: Express.js, Passport.js authentication, Multer file uploads
- **Database**: Drizzle ORM, Neon serverless driver, PostgreSQL session store

## Utility Libraries
- **Validation**: Zod for schema validation and type inference
- **Date Handling**: date-fns for date formatting and manipulation
- **File Processing**: QRCode library for QR code generation
- **Development Tools**: Vite build tool, TypeScript compiler, ESBuild bundler

## Development & Monitoring
- **Replit Integration**: Cartographer plugin for development tracking
- **Error Handling**: Runtime error overlay for development debugging
- **Logging**: Custom request logging middleware for API monitoring