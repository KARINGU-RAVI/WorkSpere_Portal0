import { createContext, useContext, useState, useEffect } from 'react';
import { userStore } from '../store/store';

const AppContext = createContext();

export const useAuth = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAuth must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        // Verify user still exists in our store
        const existingUser = userStore.getUserById(user.id);
        if (existingUser) {
          setCurrentUser(existingUser);
        } else {
          localStorage.removeItem('currentUser');
        }
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const user = userStore.authenticate(email, password);
      if (user) {
        // Remove sensitive data before storing
        const { password: pwd, ...safeUser } = user;
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(safeUser));
        return { success: true };
      } else {
        return { success: false, error: 'Invalid email or password' };
      }
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const signup = async (userData) => {
    try {
      // Check if user already exists
      const existingUser = userStore.getUserByEmail(userData.email);
      if (existingUser) {
        return { success: false, error: 'User with this email already exists' };
      }

      const newUser = userStore.addUser(userData);
      // Remove sensitive data before storing
      const { password, ...safeUser } = newUser;
      setCurrentUser(newUser);
      localStorage.setItem('currentUser', JSON.stringify(safeUser));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Signup failed. Please try again.' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const updateProfile = async (userData) => {
    try {
      const updatedUser = userStore.updateUser(currentUser.id, userData);
      if (updatedUser) {
        // Remove sensitive data before storing
        const { password, ...safeUser } = updatedUser;
        setCurrentUser(updatedUser);
        localStorage.setItem('currentUser', JSON.stringify(safeUser));
        return { success: true };
      }
      return { success: false, error: 'Failed to update profile' };
    } catch (error) {
      return { success: false, error: 'Update failed. Please try again.' };
    }
  };

  const value = {
    user: currentUser,
    isLoading,
    login,
    signup,
    logout,
    updateProfile
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};