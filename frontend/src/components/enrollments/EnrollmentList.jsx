import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { enrollmentService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../common/Pagination';
import ConfirmModal from '../common/ConfirmModal';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const statusColors = {
  ENROLLED: 'badge-info',
  COMPLETED: 'badge-success',
  DROPPED: 'badge-warning',
  WITHDRAWN: 'badge-secondary',
  FAILED: 'badge-danger',
};

export default function EnrollmentList() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [deleteModal, setDeleteModal] = useState({ open: false, enrollment: null });
  const [deleting, setDeleting] = useState(false);
  const [gradeModal, setGradeModal] = useState({ open: false, enrollment: null });
  const [grades, setGrades] = useState({ midtermGrade: '', finalGrade: '', assignmentGrade: '', remarks: '' });
  const [savingGrades, setSavingGrades] = useState(false);
  
  const { hasRole } = useAuth();

  useEffect(() => {
    loadEnrollments();
  }, [page]);

  const loadEnrollments = async () => {
    setLoading(true);
    try {
      const response = await enrollmentService.getAll({ page, size: 10 });
      setEnrollments(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      toast.error('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.enrollment) return;
    
    setDeleting(true);
    try {
      await enrollmentService.delete(deleteModal.enrollment.id);
      toast.success('Enrollment deleted successfully');
      setDeleteModal({ open: false, enrollment: null });
      loadEnrollments();
    } catch (error) {
      toast.error('Failed to delete enrollment');
    } finally {
      setDeleting(false);
    }
  };

  const openGradeModal = (enrollment) => {
    setGrades({
      midtermGrade: enrollment.midtermGrade || '',
      finalGrade: enrollment.finalGrade || '',
      assignmentGrade: enrollment.assignmentGrade || '',
      remarks: enrollment.remarks || '',
    });
    setGradeModal({ open: true, enrollment });
  };

  const handleSaveGrades = async () => {
    if (!gradeModal.enrollment) return;
    
    setSavingGrades(true);
    try {
      const gradeData = {
        midtermGrade: grades.midtermGrade ? parseFloat(grades.midtermGrade) : null,
        finalGrade: grades.finalGrade ? parseFloat(grades.finalGrade) : null,
        assignmentGrade: grades.assignmentGrade ? parseFloat(grades.assignmentGrade) : null,
        remarks: grades.remarks || null,
      };
      
      await enrollmentService.updateGrades(gradeModal.enrollment.id, gradeData);
      toast.success('Grades updated successfully');
      setGradeModal({ open: false, enrollment: null });
      loadEnrollments();
    } catch (error) {
      toast.error('Failed to update grades');
    } finally {
      setSavingGrades(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-900">Enrollments</h1>
          <p className="text-secondary-500 mt-1">Manage course enrollments and grades</p>
        </div>
        {hasRole('ADMIN', 'TEACHER') && (
          <Link to="/enrollments/new" className="btn btn-primary gap-2">
            <FiPlus className="w-4 h-4" />
            New Enrollment
          </Link>
        )}
      </div>
      
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-secondary-500">No enrollments found</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Enrollment Date</th>
                    <th>Status</th>
                    <th>Grades</th>
                    <th>Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((enrollment) => (
                    <tr key={enrollment.id}>
                      <td>
                        <div>
                          <Link 
                            to={`/students/${enrollment.studentId}`}
                            className="font-medium text-primary-600 hover:text-primary-700"
                          >
                            {enrollment.studentName}
                          </Link>
                          <p className="text-sm text-secondary-500 font-mono">{enrollment.studentRollNumber}</p>
                        </div>
                      </td>
                      <td>
                        <div>
                          <Link 
                            to={`/courses/${enrollment.courseId}`}
                            className="font-medium text-primary-600 hover:text-primary-700"
                          >
                            {enrollment.courseName}
                          </Link>
                          <p className="text-sm text-secondary-500 font-mono">{enrollment.courseCode}</p>
                        </div>
                      </td>
                      <td>
                        {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                      </td>
                      <td>
                        <span className={`badge ${statusColors[enrollment.status] || 'badge-secondary'}`}>
                          {enrollment.status}
                        </span>
                      </td>
                      <td>
                        <div className="text-sm space-y-1">
                          <p>Mid: <span className="font-mono">{enrollment.midtermGrade?.toFixed(1) || '-'}</span></p>
                          <p>Final: <span className="font-mono">{enrollment.finalGrade?.toFixed(1) || '-'}</span></p>
                          <p>Assign: <span className="font-mono">{enrollment.assignmentGrade?.toFixed(1) || '-'}</span></p>
                        </div>
                      </td>
                      <td>
                        <div className="text-center">
                          <span className="text-xl font-bold text-secondary-900">
                            {enrollment.letterGrade || '-'}
                          </span>
                          {enrollment.totalGrade && (
                            <p className="text-sm text-secondary-500">
                              {enrollment.totalGrade.toFixed(1)}%
                            </p>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          {hasRole('ADMIN', 'TEACHER') && (
                            <>
                              <button
                                onClick={() => openGradeModal(enrollment)}
                                className="p-2 text-secondary-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                title="Update Grades"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteModal({ open: true, enrollment })}
                                className="p-2 text-secondary-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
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
        onClose={() => setDeleteModal({ open: false, enrollment: null })}
        onConfirm={handleDelete}
        title="Delete Enrollment"
        message="Are you sure you want to remove this enrollment? This action cannot be undone."
        loading={deleting}
      />
      
      {/* Grade Modal */}
      {gradeModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setGradeModal({ open: false, enrollment: null })} />
          <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full animate-scale-in">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">Update Grades</h3>
              <p className="text-sm text-secondary-500 mb-6">
                {gradeModal.enrollment?.studentName} - {gradeModal.enrollment?.courseName}
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="label">Midterm Grade (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={grades.midtermGrade}
                    onChange={(e) => setGrades(prev => ({ ...prev, midtermGrade: e.target.value }))}
                    className="input"
                    placeholder="Enter midterm grade"
                  />
                </div>
                
                <div>
                  <label className="label">Final Grade (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={grades.finalGrade}
                    onChange={(e) => setGrades(prev => ({ ...prev, finalGrade: e.target.value }))}
                    className="input"
                    placeholder="Enter final grade"
                  />
                </div>
                
                <div>
                  <label className="label">Assignment Grade (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={grades.assignmentGrade}
                    onChange={(e) => setGrades(prev => ({ ...prev, assignmentGrade: e.target.value }))}
                    className="input"
                    placeholder="Enter assignment grade"
                  />
                </div>
                
                <div>
                  <label className="label">Remarks</label>
                  <textarea
                    value={grades.remarks}
                    onChange={(e) => setGrades(prev => ({ ...prev, remarks: e.target.value }))}
                    rows={2}
                    className="input"
                    placeholder="Optional remarks"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setGradeModal({ open: false, enrollment: null })} 
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveGrades} 
                  disabled={savingGrades}
                  className="btn btn-primary flex-1"
                >
                  {savingGrades ? 'Saving...' : 'Save Grades'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
