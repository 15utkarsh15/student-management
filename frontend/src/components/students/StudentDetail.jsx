import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { studentService, enrollmentService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiArrowLeft, FiEdit2, FiMail, FiPhone, FiMapPin, FiCalendar, FiUser, FiBook } from 'react-icons/fi';
import toast from 'react-hot-toast';

const statusColors = {
  ACTIVE: 'badge-success',
  INACTIVE: 'badge-secondary',
  GRADUATED: 'badge-info',
  SUSPENDED: 'badge-danger',
  TRANSFERRED: 'badge-warning',
};

const enrollmentStatusColors = {
  ENROLLED: 'badge-info',
  COMPLETED: 'badge-success',
  DROPPED: 'badge-warning',
  WITHDRAWN: 'badge-secondary',
  FAILED: 'badge-danger',
};

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudent();
  }, [id]);

  const loadStudent = async () => {
    try {
      const response = await studentService.getById(id);
      setStudent(response.data);
    } catch (error) {
      toast.error('Failed to load student details');
      navigate('/students');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!student) return null;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/students')}
            className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-display font-bold text-secondary-900">Student Details</h1>
        </div>
        {hasRole('ADMIN', 'TEACHER') && (
          <Link to={`/students/${id}/edit`} className="btn btn-primary gap-2">
            <FiEdit2 className="w-4 h-4" />
            Edit
          </Link>
        )}
      </div>
      
      {/* Profile Card */}
      <div className="card mb-6">
        <div className="card-body">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
              {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
            </div>
            
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-display font-bold text-secondary-900">
                    {student.firstName} {student.lastName}
                  </h2>
                  <p className="text-secondary-500 font-mono">{student.rollNumber}</p>
                </div>
                <span className={`badge ${statusColors[student.status] || 'badge-secondary'}`}>
                  {student.status}
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="flex items-center gap-3 text-secondary-600">
                  <FiMail className="w-5 h-5 text-secondary-400" />
                  <span>{student.email}</span>
                </div>
                {student.phoneNumber && (
                  <div className="flex items-center gap-3 text-secondary-600">
                    <FiPhone className="w-5 h-5 text-secondary-400" />
                    <span>{student.phoneNumber}</span>
                  </div>
                )}
                {student.gender && (
                  <div className="flex items-center gap-3 text-secondary-600">
                    <FiUser className="w-5 h-5 text-secondary-400" />
                    <span>{student.gender}</span>
                  </div>
                )}
                {student.dateOfBirth && (
                  <div className="flex items-center gap-3 text-secondary-600">
                    <FiCalendar className="w-5 h-5 text-secondary-400" />
                    <span>{new Date(student.dateOfBirth).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              
              {student.address && (
                <div className="flex items-start gap-3 text-secondary-600 mt-4">
                  <FiMapPin className="w-5 h-5 text-secondary-400 mt-0.5" />
                  <span>{student.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-primary-600">
            {student.totalCoursesEnrolled || 0}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Courses Enrolled</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-emerald-600">
            {student.gpa?.toFixed(2) || 'N/A'}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Current GPA</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-amber-600">
            {student.enrollments?.filter(e => e.status === 'ENROLLED').length || 0}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Active Courses</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-purple-600">
            {student.enrollments?.filter(e => e.status === 'COMPLETED').length || 0}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Completed</p>
        </div>
      </div>
      
      {/* Enrollments Table */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h3 className="text-lg font-semibold text-secondary-900">Course Enrollments</h3>
          <FiBook className="w-5 h-5 text-secondary-400" />
        </div>
        
        {student.enrollments?.length > 0 ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Credits</th>
                  <th>Status</th>
                  <th>Grade</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {student.enrollments.map((enrollment) => (
                  <tr key={enrollment.enrollmentId}>
                    <td>
                      <div>
                        <p className="font-medium text-secondary-900">{enrollment.courseName}</p>
                        <p className="text-sm text-secondary-500">{enrollment.courseCode}</p>
                      </div>
                    </td>
                    <td>{enrollment.credits}</td>
                    <td>
                      <span className={`badge ${enrollmentStatusColors[enrollment.status] || 'badge-secondary'}`}>
                        {enrollment.status}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono font-semibold">
                        {enrollment.letterGrade || 'N/A'}
                      </span>
                      {enrollment.totalGrade && (
                        <span className="text-secondary-500 text-sm ml-1">
                          ({enrollment.totalGrade.toFixed(1)}%)
                        </span>
                      )}
                    </td>
                    <td>{enrollment.gradePoints?.toFixed(1) || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-body text-center py-12">
            <p className="text-secondary-500">No course enrollments yet</p>
            <Link to="/enrollments/new" className="btn btn-primary mt-4">
              Enroll in a Course
            </Link>
          </div>
        )}
      </div>
      
      {/* Guardian Info */}
      {(student.guardianName || student.guardianPhone) && (
        <div className="card mt-6">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-secondary-900">Guardian Information</h3>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {student.guardianName && (
                <div>
                  <p className="text-sm text-secondary-500">Name</p>
                  <p className="font-medium text-secondary-900">{student.guardianName}</p>
                </div>
              )}
              {student.guardianPhone && (
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="font-medium text-secondary-900">{student.guardianPhone}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
