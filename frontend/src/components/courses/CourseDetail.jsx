import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { courseService, enrollmentService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiArrowLeft, FiEdit2, FiUsers, FiBook, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';

const enrollmentStatusColors = {
  ENROLLED: 'badge-info',
  COMPLETED: 'badge-success',
  DROPPED: 'badge-warning',
  WITHDRAWN: 'badge-secondary',
  FAILED: 'badge-danger',
};

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourse();
    loadEnrollments();
  }, [id]);

  const loadCourse = async () => {
    try {
      const response = await courseService.getById(id);
      setCourse(response.data);
    } catch (error) {
      toast.error('Failed to load course details');
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  const loadEnrollments = async () => {
    try {
      const response = await enrollmentService.getByCourse(id);
      setEnrollments(response.data);
    } catch (error) {
      console.error('Failed to load enrollments');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/courses')}
            className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-display font-bold text-secondary-900">Course Details</h1>
        </div>
        {hasRole('ADMIN', 'TEACHER') && (
          <Link to={`/courses/${id}/edit`} className="btn btn-primary gap-2">
            <FiEdit2 className="w-4 h-4" />
            Edit
          </Link>
        )}
      </div>
      
      <div className="card mb-6">
        <div className="card-body">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center">
              <FiBook className="w-10 h-10 text-white" />
            </div>
            
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-display font-bold text-secondary-900">
                    {course.courseName}
                  </h2>
                  <p className="text-secondary-500 font-mono text-lg">{course.courseCode}</p>
                </div>
                <span className={`badge ${course.isActive ? 'badge-success' : 'badge-secondary'}`}>
                  {course.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              {course.description && (
                <p className="text-secondary-600 mt-4">{course.description}</p>
              )}
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                <div>
                  <p className="text-sm text-secondary-500">Credits</p>
                  <p className="font-semibold text-secondary-900">{course.credits}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Department</p>
                  <p className="font-semibold text-secondary-900">{course.department || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Semester</p>
                  <p className="font-semibold text-secondary-900">{course.semester || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Academic Year</p>
                  <p className="font-semibold text-secondary-900">{course.academicYear || 'N/A'}</p>
                </div>
              </div>
              
              {course.teacherName && (
                <div className="flex items-center gap-3 mt-6 p-4 bg-secondary-50 rounded-xl">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <FiUser className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">Instructor</p>
                    <p className="font-semibold text-secondary-900">{course.teacherName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-primary-600">
            {course.currentEnrollmentCount || 0}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Enrolled</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-emerald-600">
            {course.maxCapacity || '∞'}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Capacity</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-amber-600">
            {course.availableSlots >= 0 ? course.availableSlots : '∞'}
          </p>
          <p className="text-sm text-secondary-500 mt-1">Available</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-display font-bold text-purple-600">
            {course.averageGrade?.toFixed(1) || 'N/A'}%
          </p>
          <p className="text-sm text-secondary-500 mt-1">Avg Grade</p>
        </div>
      </div>
      
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h3 className="text-lg font-semibold text-secondary-900">Enrolled Students</h3>
          <FiUsers className="w-5 h-5 text-secondary-400" />
        </div>
        
        {enrollments.length > 0 ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll Number</th>
                  <th>Status</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((enrollment) => (
                  <tr key={enrollment.id}>
                    <td>
                      <Link 
                        to={`/students/${enrollment.studentId}`}
                        className="font-medium text-primary-600 hover:text-primary-700"
                      >
                        {enrollment.studentName}
                      </Link>
                    </td>
                    <td>
                      <span className="font-mono text-sm">{enrollment.studentRollNumber}</span>
                    </td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-body text-center py-12">
            <p className="text-secondary-500">No students enrolled yet</p>
            <Link to="/enrollments/new" className="btn btn-primary mt-4">
              Enroll Student
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
