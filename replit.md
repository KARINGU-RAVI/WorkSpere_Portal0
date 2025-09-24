# WorkSphere - Employee Portal

## Overview
WorkSphere is a comprehensive HR and Employee Management Portal built with React, TypeScript, and Vite. This is a frontend-only application that provides a modern interface for employee management, attendance tracking, leave management, payroll, and more.

## Recent Changes
- **2024-09-24**: Initial setup for Replit environment
  - Configured Vite to bind to 0.0.0.0:5000 for Replit proxy compatibility
  - Set up HMR (Hot Module Replacement) client port for development
  - Created deployment configuration for production builds
  - Established workflow for development server

## Project Architecture
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5.4.8
- **Styling**: Tailwind CSS with PostCSS
- **Icons**: Lucide React
- **State Management**: React Context (AuthContext)
- **External APIs**: Google Generative AI, Supabase (currently using mock data)

## Key Features
- Employee Dashboard
- User Authentication (mock data)
- Profile Management
- Attendance Tracking
- Leave Management
- Employee Management
- Payroll Management
- Reports & Analytics
- Announcements
- AI Assistant Integration
- Notification Center

## Development Setup
- **Port**: 5000 (required for Replit environment)
- **Host**: 0.0.0.0 (configured for proxy compatibility)
- **Dev Command**: `npm run dev`
- **Build Command**: `npm run build`
- **Preview Command**: `npm run preview`

## Current State
- Application is successfully running in Replit environment
- All dependencies are properly installed
- Vite configuration optimized for Replit proxy
- Deployment configuration set for autoscale target
- Ready for development and production deployment

## File Structure
```
src/
├── components/
│   ├── AI/              # AI Assistant components
│   ├── Announcements/   # Announcement management
│   ├── Attendance/      # Attendance tracking
│   ├── Auth/           # Login/authentication
│   ├── Dashboard/      # Main dashboard components
│   ├── Employees/      # Employee management
│   ├── Layout/         # Header, Sidebar components
│   ├── Leaves/         # Leave management
│   ├── Notifications/  # Notification system
│   ├── Payroll/        # Payroll management
│   ├── Profile/        # User profile
│   └── Reports/        # Analytics and reporting
├── contexts/           # React contexts (Auth)
├── types/             # TypeScript type definitions
├── App.tsx           # Main application component
├── main.tsx          # Application entry point
└── index.css         # Global styles
```