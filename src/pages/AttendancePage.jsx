import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AppContext';
import { attendanceStore } from '../store/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Clock, Calendar, TrendingUp } from 'lucide-react';
import { formatTime, formatDate, calculateDuration } from '../lib/utils';

const AttendancePage = () => {
  const { user } = useAuth();
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      loadAttendanceData();
    }
  }, [user]);

  const loadAttendanceData = () => {
    const records = attendanceStore.getAttendanceByUser(user.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    setAttendanceRecords(records);
    
    const today = attendanceStore.getTodayAttendance(user.id);
    setTodayRecord(today);
  };

  const handleClockAction = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      if (!todayRecord || todayRecord.clockOut) {
        const record = attendanceStore.clockIn(user.id);
        setTodayRecord(record);
        setMessage('Successfully clocked in!');
      } else {
        const record = attendanceStore.clockOut(user.id);
        setTodayRecord(record);
        setMessage('Successfully clocked out!');
      }
      loadAttendanceData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const getTotalHoursThisWeek = () => {
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    weekStart.setHours(0, 0, 0, 0);
    
    return attendanceRecords
      .filter(record => new Date(record.date) >= weekStart)
      .reduce((total, record) => total + (record.totalHours || 0), 0)
      .toFixed(1);
  };

  const getAverageHours = () => {
    if (attendanceRecords.length === 0) return 0;
    const totalHours = attendanceRecords.reduce((total, record) => total + (record.totalHours || 0), 0);
    return (totalHours / attendanceRecords.length).toFixed(1);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Attendance Tracking</h1>
        <p className="text-gray-600">Manage your daily attendance and track your hours.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${
          message.includes('Successfully') 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          {message}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Hours</CardTitle>
            <Clock className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayRecord?.totalHours || 0}h</div>
            <p className="text-xs text-gray-500">Target: 8 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Calendar className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalHoursThisWeek()}h</div>
            <p className="text-xs text-gray-500">Target: 40 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Daily</CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAverageHours()}h</div>
            <p className="text-xs text-gray-500">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Clock In/Out */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Attendance</CardTitle>
          <CardDescription>Clock in and out to track your working hours</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                Status: {todayRecord ? (todayRecord.clockOut ? 'Clocked Out' : 'Working') : 'Not Clocked In'}
              </p>
              {todayRecord && (
                <div className="text-sm text-gray-500">
                  Clocked in at {formatTime(todayRecord.clockIn)}
                  {todayRecord.clockOut && ` • Clocked out at ${formatTime(todayRecord.clockOut)}`}
                </div>
              )}
            </div>
            <Button 
              onClick={handleClockAction}
              disabled={isLoading}
              variant={(!todayRecord || todayRecord.clockOut) ? "default" : "destructive"}
            >
              {isLoading ? 'Please wait...' : 
               (!todayRecord || todayRecord.clockOut) ? 'Clock In' : 'Clock Out'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Attendance History */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
          <CardDescription>Your recent attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          {attendanceRecords.length > 0 ? (
            <div className="space-y-4">
              {attendanceRecords.slice(0, 10).map((record) => (
                <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{formatDate(record.date)}</p>
                    <div className="text-sm text-gray-500 mt-1">
                      {formatTime(record.clockIn)} - {record.clockOut ? formatTime(record.clockOut) : 'Still working'}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{record.totalHours}h</p>
                    <p className="text-sm text-gray-500">
                      {record.totalHours >= 8 ? '✓ Complete' : 'Incomplete'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No attendance records yet. Clock in to get started!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendancePage;