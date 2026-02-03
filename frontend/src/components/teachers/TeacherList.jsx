import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teacherService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SearchBar from '../common/SearchBar';
import Pagination from '../common/Pagination';
import ConfirmModal from '../common/ConfirmModal';
import { FiPlus, FiEdit2, FiTrash2, FiMail, FiPhone, FiBook } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function TeacherList() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, teacher: null });
  const [deleting, setDeleting] = useState(false);
  
  const { hasRole } = useAuth();

  useEffect(() => {
    loadTeachers();
  }, [page, searchKeyword]);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const params = { page, size: 10 };
      let response;
      
      if (searchKeyword) {
        response = await teacherService.search(searchKeyword, params);
      } else {
        response = await teacherService.getAll(params);
      }
      
      setTeachers(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword) => {
    setSearchKeyword(keyword);
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteModal.teacher) return;
    
    setDeleting(true);
    try {
      await teacherService.delete(deleteModal.teacher.id);
      toast.success('Teacher deleted successfully');
      setDeleteModal({ open: false, teacher: null });
      loadTeachers();
    } catch (error) {
      toast.error('Failed to delete teacher');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-900">Teachers</h1>
          <p className="text-secondary-500 mt-1">Manage faculty and instructors</p>
        </div>
        {hasRole('ADMIN') && (
          <Link to="/teachers/new" className="btn btn-primary gap-2">
            <FiPlus className="w-4 h-4" />
            Add Teacher
          </Link>
        )}
      </div>
      
      <div className="flex gap-4">
        <SearchBar 
          placeholder="Search by name, email, or employee ID..." 
          onSearch={handleSearch}
        />
      </div>
      
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : teachers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-secondary-500">No teachers found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
              {teachers.map((teacher) => (
                <div key={teacher.id} className="border border-secondary-200 rounded-xl p-5 hover:shadow-soft transition-shadow">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                      {teacher.firstName?.charAt(0)}{teacher.lastName?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-secondary-900">
                        {teacher.firstName} {teacher.lastName}
                      </h3>
                      <p className="text-sm text-secondary-500 font-mono">{teacher.employeeId}</p>
                      <span className={`badge mt-2 ${teacher.isActive ? 'badge-success' : 'badge-secondary'}`}>
                        {teacher.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-secondary-600">
                      <FiMail className="w-4 h-4 text-secondary-400" />
                      <span className="truncate">{teacher.email}</span>
                    </div>
                    {teacher.phoneNumber && (
                      <div className="flex items-center gap-2 text-sm text-secondary-600">
                        <FiPhone className="w-4 h-4 text-secondary-400" />
                        <span>{teacher.phoneNumber}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-secondary-600">
                      <FiBook className="w-4 h-4 text-secondary-400" />
                      <span>{teacher.department || 'No department'}</span>
                    </div>
                  </div>
                  
                  {teacher.specialization && (
                    <p className="text-sm text-secondary-500 mb-4">
                      <span className="font-medium">Specialization:</span> {teacher.specialization}
                    </p>
                  )}
                  
                  {hasRole('ADMIN') && (
                    <div className="flex items-center gap-2 pt-4 border-t border-secondary-100">
                      <Link
                        to={`/teachers/${teacher.id}/edit`}
                        className="btn btn-ghost flex-1 text-sm"
                      >
                        <FiEdit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Link>
                      <button
                        onClick={() => setDeleteModal({ open: true, teacher })}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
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
        onClose={() => setDeleteModal({ open: false, teacher: null })}
        onConfirm={handleDelete}
        title="Delete Teacher"
        message={`Are you sure you want to delete ${deleteModal.teacher?.firstName} ${deleteModal.teacher?.lastName}?`}
        loading={deleting}
      />
    </div>
  );
}
