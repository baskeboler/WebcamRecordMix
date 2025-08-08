# WebCam Mixer - Video Recording with Audio Mixing

## Overview

WebCam Mixer is a professional web application for recording webcam video while mixing microphone audio with background music. The application provides real-time audio level monitoring, advanced recording settings, and file management capabilities. Built as a full-stack TypeScript application, it uses Express.js for the backend API and React for the frontend interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite for fast development and optimized builds
- **Component Structure**: Modular components organized by feature (video preview, recording controls, audio settings, etc.)

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with proper HTTP status codes and error handling
- **File Upload**: Multer middleware for handling video and audio file uploads
- **Storage**: In-memory storage implementation with interface for future database integration
- **Development**: Hot reload with Vite integration in development mode

### Audio Processing System
- **Audio Mixer**: Custom Web Audio API implementation for real-time audio mixing
- **Media Recording**: MediaRecorder API with support for multiple formats (WebM, MP4)
- **Audio Features**: 
  - Real-time microphone and music level monitoring
  - Separate gain controls for microphone, background music, and master volume
  - Support for various audio codecs (Opus, AAC, MP3)

### Database Design
- **ORM**: Drizzle ORM with TypeScript-first approach
- **Schema**: PostgreSQL schema for recordings with metadata (filename, duration, file size, MIME type, background music flag)
- **Migrations**: Drizzle Kit for database schema management
- **Connection**: Neon Database serverless PostgreSQL integration

### File Management
- **Upload Directory**: Local file system storage in `/uploads` directory
- **File Validation**: MIME type checking for video and audio files
- **Size Limits**: 500MB maximum file size for video uploads
- **File Serving**: Static file serving for video downloads and playback

### Recording Features
- **Video Quality Options**: Support for 720p, 1080p, and 4K recording
- **Frame Rate Control**: Configurable frame rates (24, 30, 60 FPS)
- **Audio Sample Rates**: Multiple options (44.1kHz, 48kHz, 96kHz)
- **Format Support**: WebM and MP4 output formats with codec selection

### Development Environment
- **Hot Reload**: Vite development server with Express API integration
- **TypeScript**: Strict type checking across frontend and backend
- **Path Aliases**: Organized import paths for better code maintainability
- **Error Handling**: Runtime error overlay for development debugging

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form with Zod validation
- **Backend Framework**: Express.js with TypeScript support
- **Build Tools**: Vite, ESBuild for production builds

### UI and Styling
- **Design System**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **Icons**: Lucide React icon library
- **Fonts**: Google Fonts (Roboto) integration

### Database and ORM
- **Database**: PostgreSQL via Neon Database serverless
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Validation**: Zod schema validation with Drizzle integration

### Media Processing
- **File Uploads**: Multer for multipart form handling
- **Audio Processing**: Web Audio API (browser native)
- **Video Recording**: MediaRecorder API (browser native)

### State Management and Data Fetching
- **Server State**: TanStack React Query for API state management
- **Form State**: React Hook Form for form management
- **Notifications**: Custom toast system with Radix UI primitives

### Development Tools
- **TypeScript**: Full TypeScript support with strict configuration
- **Hot Reload**: Vite development server integration
- **Error Handling**: Custom error overlay for development
- **Code Quality**: Class variance authority for component variants

### Session and Storage
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **File Storage**: Local filesystem with configurable upload directory
- **Memory Storage**: Fallback in-memory storage for development