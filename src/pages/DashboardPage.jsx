import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AppContext';
import { attendanceStore, leaveStore } from '../store/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Clock, Users, Calendar, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { formatTime, formatDate, getGreeting } from '../lib/utils';

const DashboardPage = () => {
  const { user } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [userLeaves, setUserLeaves] = useState([]);
  const [isClockingIn, setIsClockingIn] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = () => {
    // Load today's attendance
    const attendance = attendanceStore.getTodayAttendance(user.id);
    setTodayAttendance(attendance);

    // Load user's recent leaves
    const leaves = leaveStore.getLeavesByUser(user.id)
      .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
      .slice(0, 5);
    setUserLeaves(leaves);
  };

  const handleClockAction = async () => {
    setIsClockingIn(true);
    setMessage('');

    try {
      if (!todayAttendance || todayAttendance.clockOut) {
        // Clock in
        const record = attendanceStore.clockIn(user.id);
        setTodayAttendance(record);
        setMessage('Successfully clocked in!');
      } else {
        // Clock out
        const record = attendanceStore.clockOut(user.id);
        setTodayAttendance(record);
        setMessage('Successfully clocked out!');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsClockingIn(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const getAttendanceStatus = () => {
    if (!todayAttendance) return 'Not clocked in';
    if (todayAttendance.clockOut) return 'Clocked out';
    return 'Currently working';
  };

  const getStatusColor = () => {
    if (!todayAttendance) return 'text-gray-500';
    if (todayAttendance.clockOut) return 'text-red-600';
    return 'text-green-600';
  };

  const getLeaveStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-600';
      case 'rejected': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getLeaveStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          {getGreeting()}, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Welcome to your dashboard. Here's what's happening today.
        </p>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-md ${
          message.includes('Successfully') 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          {message}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Status</CardTitle>
            <Clock className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAttendanceStatus()}</div>
            <p className={`text-xs ${getStatusColor()}`}>
              {todayAttendance?.clockIn && `Clocked in at ${formatTime(todayAttendance.clockIn)}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hours Today</CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayAttendance?.totalHours || 0}h
            </div>
            <p className="text-xs text-gray-500">
              Target: 8 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Leaves</CardTitle>
            <Calendar className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userLeaves.filter(leave => leave.status === 'pending').length}
            </div>
            <p className="text-xs text-gray-500">
              Awaiting approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Department</CardTitle>
            <Users className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user?.department}</div>
            <p className="text-xs text-gray-500">
              {user?.role}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Attendance</CardTitle>
            <CardDescription>
              Manage your daily attendance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Current Status</p>
                <p className={`text-sm ${getStatusColor()}`}>
                  {getAttendanceStatus()}
                </p>
              </div>
              <Button 
                onClick={handleClockAction}
                disabled={isClockingIn}
                variant={(!todayAttendance || todayAttendance.clockOut) ? "default" : "destructive"}
              >
                {isClockingIn ? 'Please wait...' : 
                 (!todayAttendance || todayAttendance.clockOut) ? 'Clock In' : 'Clock Out'}
              </Button>
            </div>
            
            {todayAttendance && (
              <div className="pt-4 border-t">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Clock In</p>
                    <p className="font-medium">{formatTime(todayAttendance.clockIn)}</p>
                  </div>
                  {todayAttendance.clockOut && (
                    <div>
                      <p className="text-gray-500">Clock Out</p>
                      <p className="font-medium">{formatTime(todayAttendance.clockOut)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Leave Requests</CardTitle>
            <CardDescription>
              Your latest leave applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userLeaves.length > 0 ? (
              <div className="space-y-3">
                {userLeaves.map((leave) => (
                  <div key={leave.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{leave.leaveType}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                      </p>
                    </div>
                    <div className={`flex items-center space-x-1 ${getLeaveStatusColor(leave.status)}`}>
                      {getLeaveStatusIcon(leave.status)}
                      <span className="text-xs font-medium capitalize">{leave.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No leave requests yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;