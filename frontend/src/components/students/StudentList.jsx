import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../common/SearchBar';
import Pagination from '../common/Pagination';
import ConfirmModal from '../common/ConfirmModal';
import { FiPlus, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';

const statusColors = {
  ACTIVE: 'badge-success',
  INACTIVE: 'badge-secondary',
  GRADUATED: 'badge-info',
  SUSPENDED: 'badge-danger',
  TRANSFERRED: 'badge-warning',
};

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, student: null });
  const [deleting, setDeleting] = useState(false);
  
  const { hasRole } = useAuth();

  useEffect(() => {
    loadStudents();
  }, [page, searchKeyword]);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      let response;
      
      if (searchKeyword) {
        response = await studentService.search(searchKeyword, params);
      } else {
        response = await studentService.getAll(params);
      }
      
      setStudents(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword) => {
    setSearchKeyword(keyword);
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteModal.student) return;
    
    setDeleting(true);
    try {
      await studentService.delete(deleteModal.student.id);
      toast.success('Student deleted successfully');
      setDeleteModal({ open: false, student: null });
      loadStudents();
    } catch (error) {
      toast.error('Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-900">Students</h1>
          <p className="text-secondary-500 mt-1">Manage student records and information</p>
        </div>
        {hasRole('ADMIN', 'TEACHER') && (
          <Link to="/students/new" className="btn btn-primary gap-2">
            <FiPlus className="w-4 h-4" />
            Add Student
          </Link>
        )}
      </div>
      
      {/* Search */}
      <div className="flex gap-4">
        <SearchBar 
          placeholder="Search by name, email, or roll number..." 
          onSearch={handleSearch}
        />
      </div>
      
      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-secondary-500">No students found</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll Number</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-medium">
                            {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-secondary-900">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-sm text-secondary-500">
                              {student.gender || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="font-mono text-sm">{student.rollNumber}</span>
                      </td>
                      <td>{student.email}</td>
                      <td>{student.phoneNumber || 'N/A'}</td>
                      <td>
                        <span className={`badge ${statusColors[student.status] || 'badge-secondary'}`}>
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/students/${student.id}`}
                            className="p-2 text-secondary-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="View details"
                          >
                            <FiEye className="w-4 h-4" />
                          </Link>
                          {hasRole('ADMIN', 'TEACHER') && (
                            <>
                              <Link
                                to={`/students/${student.id}/edit`}
                                className="p-2 text-secondary-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </Link>
                              {hasRole('ADMIN') && (
                                <button
                                  onClick={() => setDeleteModal({ open: true, student })}
                                  className="p-2 text-secondary-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete"
                                >
                                  <FiTrash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
        onClose={() => setDeleteModal({ open: false, student: null })}
        onConfirm={handleDelete}
        title="Delete Student"
        message={`Are you sure you want to delete ${deleteModal.student?.firstName} ${deleteModal.student?.lastName}? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
