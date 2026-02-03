import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { enrollmentService, studentService, courseService } from '../../services/api';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function EnrollmentForm() {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    studentId: '',
    courseId: '',
    enrollmentDate: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [studentsRes, coursesRes] = await Promise.all([
        studentService.getAll({ size: 100 }),
        courseService.getAll({ size: 100 }),
      ]);
      
      setStudents(studentsRes.data.content);
      setCourses(coursesRes.data.content.filter(c => c.isActive));
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.studentId) newErrors.studentId = 'Please select a student';
    if (!formData.courseId) newErrors.courseId = 'Please select a course';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setSaving(true);
    try {
      await enrollmentService.create({
        studentId: parseInt(formData.studentId),
        courseId: parseInt(formData.courseId),
        enrollmentDate: formData.enrollmentDate,
      });
      toast.success('Enrollment created successfully');
      navigate('/enrollments');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create enrollment';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const selectedCourse = courses.find(c => c.id === parseInt(formData.courseId));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/enrollments')}
          className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-900">New Enrollment</h1>
          <p className="text-secondary-500 mt-1">Enroll a student in a course</p>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-6">
          <div>
            <label className="label">Select Student *</label>
            <select
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              className={`input ${errors.studentId ? 'input-error' : ''}`}
            >
              <option value="">Choose a student...</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.firstName} {student.lastName} ({student.rollNumber})
                </option>
              ))}
            </select>
            {errors.studentId && <p className="text-red-500 text-sm mt-1">{errors.studentId}</p>}
          </div>
          
          <div>
            <label className="label">Select Course *</label>
            <select
              name="courseId"
              value={formData.courseId}
              onChange={handleChange}
              className={`input ${errors.courseId ? 'input-error' : ''}`}
            >
              <option value="">Choose a course...</option>
              {courses.map(course => (
                <option 
                  key={course.id} 
                  value={course.id}
                  disabled={course.availableSlots === 0}
                >
                  {course.courseCode} - {course.courseName} 
                  ({course.currentEnrollmentCount}/{course.maxCapacity} enrolled)
                </option>
              ))}
            </select>
            {errors.courseId && <p className="text-red-500 text-sm mt-1">{errors.courseId}</p>}
          </div>
          
          {selectedCourse && (
            <div className="p-4 bg-secondary-50 rounded-xl space-y-2">
              <h4 className="font-semibold text-secondary-900">{selectedCourse.courseName}</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-secondary-500">Credits:</span>
                  <span className="ml-2 font-medium">{selectedCourse.credits}</span>
                </div>
                <div>
                  <span className="text-secondary-500">Department:</span>
                  <span className="ml-2 font-medium">{selectedCourse.department || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-secondary-500">Instructor:</span>
                  <span className="ml-2 font-medium">{selectedCourse.teacherName || 'Unassigned'}</span>
                </div>
                <div>
                  <span className="text-secondary-500">Available Slots:</span>
                  <span className="ml-2 font-medium">{selectedCourse.availableSlots}</span>
                </div>
              </div>
            </div>
          )}
          
          <div>
            <label className="label">Enrollment Date</label>
            <input
              type="date"
              name="enrollmentDate"
              value={formData.enrollmentDate}
              onChange={handleChange}
              className="input"
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-secondary-100">
            <button
              type="button"
              onClick={() => navigate('/enrollments')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <FiSave className="w-4 h-4" />
                  Create Enrollment
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
