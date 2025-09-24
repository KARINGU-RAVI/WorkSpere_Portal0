// Hybrid data store - non-sensitive data persists to localStorage, credentials in-memory only
// Replace this with a real backend for full production persistence

// Initial demo users (without passwords for security)
const initialUsers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@company.com',
    role: 'Employee',
    department: 'Engineering',
    joiningDate: '2023-01-15',
    isActive: true,
    phone: '+1234567890',
    location: 'New York'
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@company.com',
    role: 'Manager',
    department: 'Engineering',
    joiningDate: '2022-03-20',
    isActive: true,
    phone: '+1234567891',
    location: 'New York'
  },
  {
    id: 3,
    name: 'Admin User',
    email: 'admin@company.com',
    role: 'Admin',
    department: 'IT',
    joiningDate: '2021-06-10',
    isActive: true,
    phone: '+1234567892',
    location: 'New York'
  }
];

// Initialize data from localStorage or use defaults
const initializeData = () => {
  try {
    const storedUsers = localStorage.getItem('worksphere_users');
    const storedAttendance = localStorage.getItem('worksphere_attendance');
    const storedLeaves = localStorage.getItem('worksphere_leaves');
    const storedAnnouncements = localStorage.getItem('worksphere_announcements');
    
    return {
      users: storedUsers ? JSON.parse(storedUsers) : [...initialUsers],
      attendance: storedAttendance ? JSON.parse(storedAttendance) : [],
      leaves: storedLeaves ? JSON.parse(storedLeaves) : [],
      announcements: storedAnnouncements ? JSON.parse(storedAnnouncements) : []
    };
  } catch (error) {
    console.warn('Failed to load data from localStorage, using defaults');
    return {
      users: [...initialUsers],
      attendance: [],
      leaves: [],
      announcements: []
    };
  }
};

const { users: initializedUsers, attendance: initializedAttendance, leaves: initializedLeaves, announcements: initializedAnnouncements } = initializeData();

// In-memory data arrays (with localStorage persistence for non-sensitive data)
let users = initializedUsers;
let attendance = initializedAttendance;
let leaves = initializedLeaves;
let announcements = initializedAnnouncements;

// Credentials kept in-memory only for security (never persisted to localStorage)
let credentials = {
  'john@company.com': 'password123',
  'jane@company.com': 'password123', 
  'admin@company.com': 'admin123'
};

// Helper function to generate IDs
const generateId = () => Date.now() + Math.random();

// Helper function to format date
const formatDate = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

// Helper function to persist data to localStorage (excluding sensitive credentials)
const persistData = () => {
  try {
    localStorage.setItem('worksphere_users', JSON.stringify(users));
    localStorage.setItem('worksphere_attendance', JSON.stringify(attendance));
    localStorage.setItem('worksphere_leaves', JSON.stringify(leaves));
    localStorage.setItem('worksphere_announcements', JSON.stringify(announcements));
  } catch (error) {
    console.warn('Failed to persist data to localStorage');
  }
};

// User management functions
export const userStore = {
  // Get all users
  getUsers: () => users,
  
  // Get user by email
  getUserByEmail: (email) => users.find(user => user.email === email),
  
  // Get user by ID
  getUserById: (id) => users.find(user => user.id == id),
  
  // Add new user (signup)
  addUser: (userData) => {
    const { password, ...userDataWithoutPassword } = userData;
    const newUser = {
      id: generateId(),
      ...userDataWithoutPassword,
      joiningDate: formatDate(new Date()),
      isActive: true
    };
    users.push(newUser);
    
    // Store credentials separately
    if (password) {
      credentials[newUser.email] = password;
    }
    
    // Persist to localStorage
    persistData();
    
    return newUser;
  },
  
  // Update user
  updateUser: (id, userData) => {
    const index = users.findIndex(user => user.id == id);
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
      persistData();
      return users[index];
    }
    return null;
  },
  
  // Authenticate user (using separate credentials store for security)
  authenticate: (email, password) => {
    if (credentials[email] === password) {
      return users.find(user => user.email === email);
    }
    return null;
  },
  
  // Change password (in-memory only for security)
  changePassword: (email, newPassword) => {
    if (credentials[email]) {
      credentials[email] = newPassword;
      // Note: credentials are never persisted to localStorage for security
      return true;
    }
    return false;
  },
  
  // Verify current password
  verifyPassword: (email, password) => {
    return credentials[email] === password;
  }
};

// Attendance management functions
export const attendanceStore = {
  // Get all attendance records
  getAttendance: () => attendance,
  
  // Get attendance by user ID
  getAttendanceByUser: (userId) => attendance.filter(record => record.userId == userId),
  
  // Clock in
  clockIn: (userId) => {
    const today = formatDate(new Date());
    const existingRecord = attendance.find(record => 
      record.userId == userId && record.date === today
    );
    
    if (existingRecord && !existingRecord.clockOut) {
      throw new Error('Already clocked in today');
    }
    
    const newRecord = {
      id: generateId(),
      userId: userId,
      date: today,
      clockIn: new Date().toISOString(),
      clockOut: null,
      totalHours: 0
    };
    
    attendance.push(newRecord);
    persistData();
    return newRecord;
  },
  
  // Clock out
  clockOut: (userId) => {
    const today = formatDate(new Date());
    const record = attendance.find(record => 
      record.userId == userId && record.date === today && !record.clockOut
    );
    
    if (!record) {
      throw new Error('No active clock-in found for today');
    }
    
    const clockOutTime = new Date();
    const clockInTime = new Date(record.clockIn);
    const totalHours = (clockOutTime - clockInTime) / (1000 * 60 * 60);
    
    record.clockOut = clockOutTime.toISOString();
    record.totalHours = Math.round(totalHours * 100) / 100;
    
    persistData();
    return record;
  },
  
  // Get today's attendance for user
  getTodayAttendance: (userId) => {
    const today = formatDate(new Date());
    return attendance.find(record => record.userId == userId && record.date === today);
  }
};

// Leave management functions
export const leaveStore = {
  // Get all leaves
  getLeaves: () => leaves,
  
  // Get leaves by user ID
  getLeavesByUser: (userId) => leaves.filter(leave => leave.userId == userId),
  
  // Apply for leave
  applyLeave: (leaveData) => {
    const newLeave = {
      id: generateId(),
      ...leaveData,
      appliedDate: new Date().toISOString(),
      status: 'pending'
    };
    leaves.push(newLeave);
    persistData();
    return newLeave;
  },
  
  // Update leave status (approve/reject)
  updateLeaveStatus: (leaveId, status, rejectionReason = '') => {
    const leave = leaves.find(l => l.id == leaveId);
    if (leave) {
      leave.status = status;
      leave.rejectionReason = rejectionReason;
      leave.reviewedDate = new Date().toISOString();
      persistData();
      return leave;
    }
    return null;
  },
  
  // Get pending leaves (for managers)
  getPendingLeaves: () => leaves.filter(leave => leave.status === 'pending')
};

// Announcement management functions
export const announcementStore = {
  // Get all announcements
  getAnnouncements: () => announcements,
  
  // Add announcement
  addAnnouncement: (announcementData) => {
    const newAnnouncement = {
      id: generateId(),
      ...announcementData,
      createdDate: new Date().toISOString(),
      isActive: true
    };
    announcements.push(newAnnouncement);
    persistData();
    return newAnnouncement;
  },
  
  // Update announcement
  updateAnnouncement: (id, data) => {
    const index = announcements.findIndex(a => a.id == id);
    if (index !== -1) {
      announcements[index] = { ...announcements[index], ...data };
      persistData();
      return announcements[index];
    }
    return null;
  },
  
  // Delete announcement
  deleteAnnouncement: (id) => {
    const index = announcements.findIndex(a => a.id == id);
    if (index !== -1) {
      announcements.splice(index, 1);
      persistData();
      return true;
    }
    return false;
  }
};

// Reset all data (useful for testing)
export const resetAllData = () => {
  users = [...initialUsers];
  attendance = [];
  leaves = [];
  announcements = [];
  // Reset credentials to initial state (in-memory only)
  credentials = {
    'john@company.com': 'password123',
    'jane@company.com': 'password123', 
    'admin@company.com': 'admin123'
  };
  // Clear all localStorage data including user session
  localStorage.removeItem('worksphere_users');
  localStorage.removeItem('worksphere_attendance');
  localStorage.removeItem('worksphere_leaves');
  localStorage.removeItem('worksphere_announcements');
  localStorage.removeItem('currentUser');
};

// Export data for debugging
export const exportData = () => ({
  users,
  attendance, 
  leaves,
  announcements
});