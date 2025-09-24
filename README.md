# WorkSphere - Employee Portal

A clean, frontend-only employee management application built with React, TypeScript, and Vite.

## 🚀 Features

- **Dashboard**: Overview of attendance, leaves, and quick actions
- **Attendance Tracking**: Clock in/out functionality with hours tracking
- **Leave Management**: Apply for leaves and track application status
- **AI Assistant**: Interactive chat interface for HR queries (demo with predefined responses)
- **Settings**: Profile management, password change, notifications, and security settings
- **Modern UI**: Built with Tailwind CSS and shadcn/ui components

## 🏗️ Architecture

This is a **frontend-only application** that uses **hybrid data storage** - non-sensitive data persists to localStorage while credentials remain in-memory only for security.

### Folder Structure
```
src/
├── components/
│   ├── ui/           # Reusable UI components (Button, Card, Input, etc.)
│   └── Layout.jsx    # Main application layout
├── pages/            # Page components
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── AttendancePage.jsx
│   ├── LeavesPage.jsx
│   ├── SettingsPage.jsx
│   └── AIAssistantPage.jsx
├── store/
│   └── store.js      # In-memory data store with CRUD operations
├── contexts/
│   └── AppContext.jsx # React Context for state management
├── lib/
│   └── utils.js      # Utility functions
├── App.jsx           # Main app component
└── main.tsx          # Entry point
```

## 🔧 Technology Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Context** - State management
- **Local Storage** - Session persistence (excluding sensitive data)

## 🚦 Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   ```

4. **Preview production build**
   ```bash
   npm run preview
   ```

## 👤 Demo Accounts

The application includes demo accounts for testing:

- **Employee**: john@company.com / password123
- **Manager**: jane@company.com / password123  
- **Admin**: admin@company.com / admin123

## 📊 Data Storage

This project uses a **hybrid storage approach** designed for frontend-only operation:

### Persistent Data (localStorage)
- **User profiles** (without passwords)
- **Attendance records** 
- **Leave applications**
- **Announcements**
- **User sessions** (excluding sensitive data)

### In-Memory Only (for security)
- **Authentication credentials** - Never stored in localStorage
- **Passwords** - Reset to defaults on page reload

### Important Notes
- **New user signups** work during a session but revert to demo accounts after reload
- **Password changes** work during a session but reset on reload  
- **Non-sensitive data** persists across browser sessions
- To add full persistence, replace the `store.js` file with a backend API integration

## 🔒 Security Features

- Passwords are stored separately from user objects
- Sensitive data is excluded from localStorage
- Demo-appropriate security measures implemented

## 🌐 Deployment

This application can be deployed to any static hosting service:

### Netlify
1. Build the project: `npm run build`
2. Upload the `dist` folder to Netlify
3. Configure redirects for SPA routing

### Vercel
1. Connect your repository to Vercel
2. Vercel will automatically detect the Vite configuration
3. Deploy with default settings

### Other Platforms
The built application in the `dist` folder can be served by any web server that supports single-page applications.

## 🔄 Development Notes

- **Hot Module Replacement (HMR)** is enabled for fast development
- **TypeScript** support is configured but components use JSX for simplicity
- **ESLint** is configured for code quality
- **Responsive design** works on mobile and desktop

## 🎯 Future Enhancements

To convert this to a production-ready application:

1. **Backend Integration**: Replace `store.js` with API calls to a real backend
2. **Database**: Add PostgreSQL, MongoDB, or another database for data persistence  
3. **Authentication**: Implement JWT tokens or OAuth for secure authentication
4. **Real-time Updates**: Add WebSocket support for live notifications
5. **File Uploads**: Add profile photo and document upload capabilities
6. **Advanced Reporting**: Add charts and analytics for attendance/leave data

## 📝 License

This project is for demonstration purposes. Use it as a starting point for your own employee management system.

---

**Note**: This is a frontend-only demo with hybrid storage. Credentials are in-memory only for security. Replace `store.js` with a proper backend for production use.