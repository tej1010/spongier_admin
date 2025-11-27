import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { AlertTriangle, BarChart3, BookOpen, CreditCard, GraduationCap, LogIn, Play, Plus, TrendingUp, UserPlus, Users } from 'lucide-react'
import Button from '../../../shared/ui/button';
import StateCard from '../../../shared/ui/stateCard';
import Card from '../../../shared/ui/card';

const Dashboard = () => {
  const stats = [
    { title: 'Active Users', value: '12,485', icon: Users, change: 12, trend: 'up', color: 'blue' },
    { title: 'New Registrations', value: '1,247', icon: UserPlus, change: 8, trend: 'up', color: 'green' },
    { title: 'Daily Logins', value: '8,924', icon: LogIn, change: -3, trend: 'down', color: 'yellow' },
    { title: 'Total Courses', value: '156', icon: BookOpen, change: 5, trend: 'up', color: 'purple' },
    { title: 'Total Videos', value: '2,847', icon: Play, change: 15, trend: 'up', color: 'blue' },
    { title: 'Active Subscriptions', value: '9,234', icon: CreditCard, change: 7, trend: 'up', color: 'green' },
  ];

  const revenueData = [
    { month: 'Jan', revenue: 45000, users: 1200 },
    { month: 'Feb', revenue: 52000, users: 1400 },
    { month: 'Mar', revenue: 48000, users: 1350 },
    { month: 'Apr', revenue: 61000, users: 1600 },
    { month: 'May', revenue: 68000, users: 1800 },
    { month: 'Jun', revenue: 75000, users: 2000 },
  ];

  const engagementData = [
    { day: 'Mon', avgTime: 45 },
    { day: 'Tue', avgTime: 52 },
    { day: 'Wed', avgTime: 48 },
    { day: 'Thu', avgTime: 61 },
    { day: 'Fri', avgTime: 55 },
    { day: 'Sat', avgTime: 67 },
    { day: 'Sun', avgTime: 43 },
  ];

  const notifications = [
    { id: 1, type: 'warning', message: '15 flagged videos pending review', time: '2 hours ago' },
    { id: 2, type: 'error', message: '3 failed payment attempts', time: '4 hours ago' },
    { id: 3, type: 'info', message: '5 new school registration requests', time: '6 hours ago' },
    { id: 4, type: 'success', message: '120 new course enrollments today', time: '8 hours ago' },
  ];

  const quickActions = [
    { label: 'Add Course', icon: Plus, action: () => { }, color: 'primary' },
    { label: 'Add School', icon: GraduationCap, action: () => { }, color: 'secondary' },
    { label: 'View Reports', icon: BarChart3, action: () => { }, color: 'outline' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here&apos;s what&apos;s happening on your platform.</p>
        </div>
        <div className="flex space-x-3">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              variant={action.color}
              icon={action.icon}
              onClick={action.action}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {stats.map((stat, index) => (
          <StateCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Revenue Trend" subtitle="Monthly revenue and user growth">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value, name) => [
                name === 'revenue' ? `₹${value.toLocaleString()}` : value,
                name === 'revenue' ? 'Revenue' : 'Users'
              ]} />
              <Line type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Student Engagement" subtitle="Average time spent per day (minutes)">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value} minutes`, 'Avg. Time']} />
              <Bar dataKey="avgTime" fill="#14B8A6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Summary */}
        <Card title="Revenue Summary" className="lg:col-span-1">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Revenue</span>
              <span className="text-2xl font-bold text-gray-900">₹4,45,000</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">This Month</span>
              <span className="text-lg font-semibold text-green-600">₹75,000</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Growth Rate</span>
              <span className="text-lg font-semibold text-blue-600 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                12%
              </span>
            </div>
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Refund Rate</span>
                <span className="text-red-600">2.3%</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Recent Notifications */}
        <Card title="Recent Notifications" className="lg:col-span-2">
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div key={notification.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50">
                <div className={`w-2 h-2 rounded-full mt-2 ${notification.type === 'warning' ? 'bg-yellow-500' :
                    notification.type === 'error' ? 'bg-red-500' :
                      notification.type === 'info' ? 'bg-blue-500' : 'bg-green-500'
                  }`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{notification.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                </div>
                {notification.type === 'warning' || notification.type === 'error' ? (
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;