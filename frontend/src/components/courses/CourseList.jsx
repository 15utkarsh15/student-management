import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../common/SearchBar';
import Pagination from '../common/Pagination';
import ConfirmModal from '../common/ConfirmModal';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiUsers, FiBookOpen } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, course: null });
  const [deleting, setDeleting] = useState(false);
  
  const { hasRole } = useAuth();

  useEffect(() => {
    loadCourses();
  }, [page, searchKeyword]);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      let response;
      
      if (searchKeyword) {
        response = await courseService.search(searchKeyword, params);
      } else {
        response = await courseService.getAll(params);
      }
      
      setCourses(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword) => {
    setSearchKeyword(keyword);
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteModal.course) return;
    
    setDeleting(true);
    try {
      await courseService.delete(deleteModal.course.id);
      toast.success('Course deleted successfully');
      setDeleteModal({ open: false, course: null });
      loadCourses();
    } catch (error) {
      toast.error('Failed to delete course');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-900">Courses</h1>
          <p className="text-secondary-500 mt-1">Manage course offerings and curriculum</p>
        </div>
        {hasRole('ADMIN') && (
          <Link to="/courses/new" className="btn btn-primary gap-2">
            <FiPlus className="w-4 h-4" />
            Add Course
          </Link>
        )}
      </div>
      
      <div className="flex gap-4">
        <SearchBar 
          placeholder="Search by code, name, or department..." 
          onSearch={handleSearch}
        />
      </div>
      
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-secondary-500">No courses found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
              {courses.map((course) => (
                <div key={course.id} className="border border-secondary-200 rounded-xl p-5 hover:shadow-soft transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-primary-50 rounded-xl">
                      <FiBookOpen className="w-6 h-6 text-primary-600" />
                    </div>
                    <span className={`badge ${course.isActive ? 'badge-success' : 'badge-secondary'}`}>
                      {course.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-secondary-900 mb-1">{course.courseName}</h3>
                  <p className="text-sm text-secondary-500 font-mono mb-3">{course.courseCode}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-secondary-500">Department</span>
                      <span className="font-medium">{course.department || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-secondary-500">Credits</span>
                      <span className="font-medium">{course.credits}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-secondary-500">Instructor</span>
                      <span className="font-medium">{course.teacherName || 'Unassigned'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-secondary-500 mb-4">
                    <FiUsers className="w-4 h-4" />
                    <span>
                      {course.currentEnrollmentCount} / {course.maxCapacity || '∞'} enrolled
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 pt-4 border-t border-secondary-100">
                    <Link
                      to={`/courses/${course.id}`}
                      className="btn btn-ghost flex-1 text-sm"
                    >
                      <FiEye className="w-4 h-4 mr-1" />
                      View
                    </Link>
                    {hasRole('ADMIN', 'TEACHER') && (
                      <Link
                        to={`/courses/${course.id}/edit`}
                        className="btn btn-ghost flex-1 text-sm"
                      >
                        <FiEdit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Link>
                    )}
                    {hasRole('ADMIN') && (
                      <button
                        onClick={() => setDeleteModal({ open: true, course })}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="px-6 pb-4">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
      
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, course: null })}
        onConfirm={handleDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${deleteModal.course?.courseName}"? This will also remove all associated enrollments.`}
        loading={deleting}
      />
    </div>
  );
}
