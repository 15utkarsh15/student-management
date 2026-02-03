package com.sms.service;

import com.sms.dto.*;
import com.sms.entity.*;
import com.sms.exception.*;
import com.sms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CourseService {
    
    @Autowired
    private CourseRepository courseRepository;
    @Autowired
    private TeacherRepository teacherRepository;
    @Autowired
    private EnrollmentRepository enrollmentRepository;
    
    @Transactional(readOnly = true)
    public PagedResponse<CourseDTO> getAllCourses(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Page<Course> coursePage = courseRepository.findAll(PageRequest.of(page, size, sort));
        List<CourseDTO> courses = coursePage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(courses, coursePage.getNumber(), coursePage.getSize(), coursePage.getTotalElements(), coursePage.getTotalPages(), coursePage.isLast(), coursePage.isFirst(), coursePage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public CourseDTO getCourseById(Long id) {
        Course course = courseRepository.findByIdWithTeacher(id).orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        CourseDTO dto = convertToDTO(course);
        Double avgGrade = enrollmentRepository.getAverageGradeByCourse(id);
        dto.setAverageGrade(avgGrade != null ? Math.round(avgGrade * 100.0) / 100.0 : null);
        return dto;
    }
    
    @Transactional(readOnly = true)
    public CourseDTO getCourseByCourseCode(String courseCode) {
        Course course = courseRepository.findByCourseCode(courseCode).orElseThrow(() -> new ResourceNotFoundException("Course", "courseCode", courseCode));
        return convertToDTO(course);
    }
    
    public CourseDTO createCourse(CourseDTO dto) {
        if (courseRepository.existsByCourseCode(dto.getCourseCode())) {
            throw new DuplicateResourceException("Course", "courseCode", dto.getCourseCode());
        }
        
        Course course = new Course();
        course.setCourseCode(dto.getCourseCode());
        course.setCourseName(dto.getCourseName());
        course.setDescription(dto.getDescription());
        course.setCredits(dto.getCredits());
        course.setMaxCapacity(dto.getMaxCapacity() != null ? dto.getMaxCapacity() : 50);
        course.setDepartment(dto.getDepartment());
        course.setSemester(dto.getSemester());
        course.setAcademicYear(dto.getAcademicYear());
        course.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        
        if (dto.getTeacherId() != null) {
            Teacher teacher = teacherRepository.findById(dto.getTeacherId()).orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", dto.getTeacherId()));
            course.setTeacher(teacher);
        }
        
        return convertToDTO(courseRepository.save(course));
    }
    
    public CourseDTO updateCourse(Long id, CourseDTO dto) {
        Course course = courseRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        if (!course.getCourseCode().equals(dto.getCourseCode()) && courseRepository.existsByCourseCode(dto.getCourseCode())) {
            throw new DuplicateResourceException("Course", "courseCode", dto.getCourseCode());
        }
        
        course.setCourseCode(dto.getCourseCode());
        course.setCourseName(dto.getCourseName());
        course.setDescription(dto.getDescription());
        course.setCredits(dto.getCredits());
        if (dto.getMaxCapacity() != null) course.setMaxCapacity(dto.getMaxCapacity());
        course.setDepartment(dto.getDepartment());
        course.setSemester(dto.getSemester());
        course.setAcademicYear(dto.getAcademicYear());
        if (dto.getIsActive() != null) course.setIsActive(dto.getIsActive());
        
        if (dto.getTeacherId() != null) {
            Teacher teacher = teacherRepository.findById(dto.getTeacherId()).orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", dto.getTeacherId()));
            course.setTeacher(teacher);
        } else {
            course.setTeacher(null);
        }
        
        return convertToDTO(courseRepository.save(course));
    }
    
    public void deleteCourse(Long id) {
        Course course = courseRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        courseRepository.delete(course);
    }
    
    @Transactional(readOnly = true)
    public PagedResponse<CourseDTO> searchCourses(String keyword, int page, int size) {
        Page<Course> coursePage = courseRepository.searchCourses(keyword, PageRequest.of(page, size));
        List<CourseDTO> courses = coursePage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(courses, coursePage.getNumber(), coursePage.getSize(), coursePage.getTotalElements(), coursePage.getTotalPages(), coursePage.isLast(), coursePage.isFirst(), coursePage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public PagedResponse<CourseDTO> getActiveCourses(int page, int size) {
        Page<Course> coursePage = courseRepository.findByIsActiveTrue(PageRequest.of(page, size));
        List<CourseDTO> courses = coursePage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(courses, coursePage.getNumber(), coursePage.getSize(), coursePage.getTotalElements(), coursePage.getTotalPages(), coursePage.isLast(), coursePage.isFirst(), coursePage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public List<CourseDTO> getCoursesByDepartment(String department) {
        return courseRepository.findByDepartment(department).stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<CourseDTO> getCoursesByTeacher(Long teacherId) {
        return courseRepository.findByTeacherId(teacherId).stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<String> getAllDepartments() {
        return courseRepository.findAllDepartments();
    }
    
    private CourseDTO convertToDTO(Course course) {
        CourseDTO dto = new CourseDTO();
        dto.setId(course.getId());
        dto.setCourseCode(course.getCourseCode());
        dto.setCourseName(course.getCourseName());
        dto.setDescription(course.getDescription());
        dto.setCredits(course.getCredits());
        dto.setMaxCapacity(course.getMaxCapacity());
        dto.setTeacherId(course.getTeacher() != null ? course.getTeacher().getId() : null);
        dto.setTeacherName(course.getTeacher() != null ? course.getTeacher().getFullName() : null);
        dto.setDepartment(course.getDepartment());
        dto.setSemester(course.getSemester());
        dto.setAcademicYear(course.getAcademicYear());
        dto.setIsActive(course.getIsActive());
        dto.setCreatedAt(course.getCreatedAt());
        dto.setUpdatedAt(course.getUpdatedAt());
        dto.setCurrentEnrollmentCount(course.getCurrentEnrollmentCount());
        dto.setAvailableSlots(course.getMaxCapacity() != null ? course.getMaxCapacity() - course.getCurrentEnrollmentCount() : -1);
        return dto;
    }
}
