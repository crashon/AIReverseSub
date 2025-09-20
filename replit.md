# replit.md

## Overview

AI Reverse Subtitle Translation is a full-stack web application that provides intelligent subtitle translation with reverse translation capabilities and tone adjustment features. The application allows users to upload video files or provide YouTube URLs, extract subtitles, and translate them through multiple languages with customizable tone styles to preserve meaning and context.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Server**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **API Design**: RESTful endpoints with proper error handling
- **File Upload**: Multer for handling video file uploads (100MB limit)
- **Background Processing**: Asynchronous job processing for translation tasks

### Translation Pipeline
- **Multi-step Translation**: Source → Intermediate → Target language translation
- **Tone Adjustment**: AI-powered tone style modification (conversational, documentary, horror, humorous)
- **Subtitle Extraction**: Support for YouTube URLs and direct video file uploads
- **Multiple Output Formats**: SRT, VTT, and ASS subtitle format generation

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Translation jobs table with JSONB fields for subtitle data
- **Connection**: Neon Database serverless PostgreSQL
- **In-Memory Fallback**: MemStorage implementation for development/testing

### Development Environment
- **Development Server**: Vite dev server with HMR
- **Production Build**: ESBuild for server bundling, Vite for client
- **Type Checking**: Strict TypeScript configuration
- **Path Resolution**: Absolute imports with @ aliases

## External Dependencies

### Core Services
- **OpenAI API**: GPT model integration for subtitle translation and tone adjustment
- **YouTube Data Extraction**: yt-dlp for video subtitle extraction and audio processing
- **Neon Database**: Serverless PostgreSQL database hosting

### UI and Styling
- **Radix UI**: Comprehensive primitive component library for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library with consistent visual design

### Development Tools
- **Replit Integration**: Development environment plugins for runtime error overlay and development banner
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **TypeScript**: Static type checking and enhanced developer experience

### File Processing
- **Multer**: Multipart form data handling for video file uploads
- **Audio Processing**: Integration with Whisper API for audio transcription when subtitles aren't available

### Authentication and Session Management
- **PostgreSQL Sessions**: connect-pg-simple for session storage
- **Session-based Authentication**: Express session management with PostgreSQL backing