import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/api';
import { FiUsers, FiBook, FiUserCheck, FiClipboard, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#5a73f2', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await dashboardService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatGradeData = () => {
    if (!stats?.gradeDistribution) return [];
    return Object.entries(stats.gradeDistribution)
      .filter(([_, count]) => count > 0)
      .map(([grade, count]) => ({ grade, count }));
  };

  const formatStatusData = () => {
    if (!stats?.studentsByStatus) return [];
    return Object.entries(stats.studentsByStatus)
      .filter(([_, count]) => count > 0)
      .map(([status, count]) => ({ name: status, value: count }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    { 
      title: 'Total Students', 
      value: stats?.totalStudents || 0, 
      subtitle: `${stats?.activeStudents || 0} active`,
      icon: FiUsers, 
      color: 'bg-blue-500',
      link: '/students'
    },
    { 
      title: 'Total Courses', 
      value: stats?.totalCourses || 0, 
      subtitle: `${stats?.activeCourses || 0} active`,
      icon: FiBook, 
      color: 'bg-emerald-500',
      link: '/courses'
    },
    { 
      title: 'Total Teachers', 
      value: stats?.totalTeachers || 0, 
      subtitle: `${stats?.activeTeachers || 0} active`,
      icon: FiUserCheck, 
      color: 'bg-purple-500',
      link: '/teachers'
    },
    { 
      title: 'Enrollments', 
      value: stats?.totalEnrollments || 0, 
      subtitle: `Avg Grade: ${stats?.overallAverageGrade?.toFixed(1) || 'N/A'}%`,
      icon: FiClipboard, 
      color: 'bg-amber-500',
      link: '/enrollments'
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-secondary-900">Dashboard</h1>
        <p className="text-secondary-500 mt-1">Welcome to your student management overview</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {statCards.map((stat, index) => (
          <Link 
            key={stat.title} 
            to={stat.link}
            className="stat-card group animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-500">{stat.title}</p>
                <p className="text-3xl font-display font-bold text-secondary-900 mt-2">{stat.value}</p>
                <p className="text-sm text-secondary-400 mt-1">{stat.subtitle}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color} text-white`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-primary-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <span>View details</span>
              <FiArrowRight className="w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>
      
      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grade Distribution Chart */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-secondary-900">Grade Distribution</h2>
          </div>
          <div className="card-body">
            {formatGradeData().length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formatGradeData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="grade" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                  <Bar dataKey="count" fill="#5a73f2" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-secondary-400">
                No grade data available
              </div>
            )}
          </div>
        </div>
        
        {/* Student Status Chart */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-secondary-900">Students by Status</h2>
          </div>
          <div className="card-body">
            {formatStatusData().length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={formatStatusData()}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {formatStatusData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-secondary-400">
                No status data available
              </div>
            )}
            {/* Legend */}
            <div className="flex flex-wrap gap-4 justify-center mt-4">
              {formatStatusData().map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-sm text-secondary-600">{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-secondary-900">Quick Actions</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/students/new" className="btn btn-secondary justify-start gap-2">
              <FiUsers className="w-4 h-4" />
              Add Student
            </Link>
            <Link to="/courses/new" className="btn btn-secondary justify-start gap-2">
              <FiBook className="w-4 h-4" />
              Add Course
            </Link>
            <Link to="/teachers/new" className="btn btn-secondary justify-start gap-2">
              <FiUserCheck className="w-4 h-4" />
              Add Teacher
            </Link>
            <Link to="/enrollments/new" className="btn btn-secondary justify-start gap-2">
              <FiClipboard className="w-4 h-4" />
              New Enrollment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
