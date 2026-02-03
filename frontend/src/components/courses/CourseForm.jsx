import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { courseService, teacherService } from '../../services/api';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CourseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [formData, setFormData] = useState({
    courseCode: '',
    courseName: '',
    description: '',
    credits: 3,
    maxCapacity: 30,
    teacherId: '',
    department: '',
    semester: '',
    academicYear: '',
    isActive: true,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadTeachers();
    if (isEdit) {
      loadCourse();
    }
  }, [id]);

  const loadTeachers = async () => {
    try {
      const response = await teacherService.getAll({ size: 100 });
      setTeachers(response.data.content);
    } catch (error) {
      console.error('Failed to load teachers');
    }
  };

  const loadCourse = async () => {
    setLoading(true);
    try {
      const response = await courseService.getById(id);
      const course = response.data;
      setFormData({
        courseCode: course.courseCode || '',
        courseName: course.courseName || '',
        description: course.description || '',
        credits: course.credits || 3,
        maxCapacity: course.maxCapacity || 30,
        teacherId: course.teacherId || '',
        department: course.department || '',
        semester: course.semester || '',
        academicYear: course.academicYear || '',
        isActive: course.isActive ?? true,
      });
    } catch (error) {
      toast.error('Failed to load course');
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.courseCode.trim()) newErrors.courseCode = 'Course code is required';
    if (!formData.courseName.trim()) newErrors.courseName = 'Course name is required';
    if (!formData.credits || formData.credits < 1) newErrors.credits = 'Credits must be at least 1';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setSaving(true);
    try {
      const data = {
        ...formData,
        teacherId: formData.teacherId || null,
        credits: parseInt(formData.credits),
        maxCapacity: parseInt(formData.maxCapacity),
      };
      
      if (isEdit) {
        await courseService.update(id, data);
        toast.success('Course updated successfully');
      } else {
        await courseService.create(data);
        toast.success('Course created successfully');
      }
      navigate('/courses');
    } catch (error) {
      const message = error.response?.data?.message || 'Operation failed';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/courses')}
          className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
        >
          <FiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-900">
            {isEdit ? 'Edit Course' : 'Add New Course'}
          </h1>
          <p className="text-secondary-500 mt-1">
            {isEdit ? 'Update course information' : 'Create a new course offering'}
          </p>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-secondary-900 mb-4">Course Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Course Code *</label>
                <input
                  type="text"
                  name="courseCode"
                  value={formData.courseCode}
                  onChange={handleChange}
                  className={`input ${errors.courseCode ? 'input-error' : ''}`}
                  placeholder="e.g., CS101"
                />
                {errors.courseCode && <p className="text-red-500 text-sm mt-1">{errors.courseCode}</p>}
              </div>
              
              <div>
                <label className="label">Course Name *</label>
                <input
                  type="text"
                  name="courseName"
                  value={formData.courseName}
                  onChange={handleChange}
                  className={`input ${errors.courseName ? 'input-error' : ''}`}
                  placeholder="Introduction to Programming"
                />
                {errors.courseName && <p className="text-red-500 text-sm mt-1">{errors.courseName}</p>}
              </div>
              
              <div>
                <label className="label">Credits *</label>
                <input
                  type="number"
                  name="credits"
                  value={formData.credits}
                  onChange={handleChange}
                  min="1"
                  max="10"
                  className={`input ${errors.credits ? 'input-error' : ''}`}
                />
                {errors.credits && <p className="text-red-500 text-sm mt-1">{errors.credits}</p>}
              </div>
              
              <div>
                <label className="label">Max Capacity</label>
                <input
                  type="number"
                  name="maxCapacity"
                  value={formData.maxCapacity}
                  onChange={handleChange}
                  min="1"
                  className="input"
                />
              </div>
              
              <div>
                <label className="label">Department</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="input"
                  placeholder="Computer Science"
                />
              </div>
              
              <div>
                <label className="label">Instructor</label>
                <select
                  name="teacherId"
                  value={formData.teacherId}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">Select instructor</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName} - {teacher.department}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="label">Semester</label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">Select semester</option>
                  <option value="Fall">Fall</option>
                  <option value="Spring">Spring</option>
                  <option value="Summer">Summer</option>
                  <option value="Winter">Winter</option>
                </select>
              </div>
              
              <div>
                <label className="label">Academic Year</label>
                <input
                  type="text"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  className="input"
                  placeholder="2024-2025"
                />
              </div>
            </div>
          </div>
          
          <div>
            <label className="label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="input"
              placeholder="Enter course description..."
            />
          </div>
          
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isActive"
              id="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-5 h-5 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-secondary-700">
              Course is active and available for enrollment
            </label>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-secondary-100">
            <button
              type="button"
              onClick={() => navigate('/courses')}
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
                  Saving...
                </>
              ) : (
                <>
                  <FiSave className="w-4 h-4" />
                  {isEdit ? 'Update Course' : 'Create Course'}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
