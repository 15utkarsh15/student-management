package com.sms.service;

import com.sms.dto.*;
import com.sms.entity.*;
import com.sms.exception.*;
import com.sms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class EnrollmentService {
    
    @Autowired
    private EnrollmentRepository enrollmentRepository;
    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private CourseRepository courseRepository;
    
    @Transactional(readOnly = true)
    public PagedResponse<EnrollmentDTO> getAllEnrollments(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Page<Enrollment> enrollmentPage = enrollmentRepository.findAll(PageRequest.of(page, size, sort));
        List<EnrollmentDTO> enrollments = enrollmentPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(enrollments, enrollmentPage.getNumber(), enrollmentPage.getSize(), enrollmentPage.getTotalElements(), enrollmentPage.getTotalPages(), enrollmentPage.isLast(), enrollmentPage.isFirst(), enrollmentPage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public EnrollmentDTO getEnrollmentById(Long id) {
        Enrollment enrollment = enrollmentRepository.findByIdWithStudentAndCourse(id).orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", id));
        return convertToDTO(enrollment);
    }
    
    public EnrollmentDTO createEnrollment(EnrollmentDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId()).orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));
        Course course = courseRepository.findById(dto.getCourseId()).orElseThrow(() -> new ResourceNotFoundException("Course", "id", dto.getCourseId()));
        
        if (enrollmentRepository.existsByStudentIdAndCourseId(dto.getStudentId(), dto.getCourseId())) {
            throw new DuplicateResourceException("Student is already enrolled in this course");
        }
        if (!course.hasAvailableSlots()) {
            throw new BusinessException("Course has reached maximum capacity");
        }
        if (!course.getIsActive()) {
            throw new BusinessException("Cannot enroll in an inactive course");
        }
        
        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrollmentDate(dto.getEnrollmentDate() != null ? dto.getEnrollmentDate() : LocalDate.now());
        enrollment.setStatus(EnrollmentStatus.ENROLLED);
        
        return convertToDTO(enrollmentRepository.save(enrollment));
    }
    
    public EnrollmentDTO updateEnrollmentStatus(Long id, EnrollmentStatus status) {
        Enrollment enrollment = enrollmentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", id));
        enrollment.setStatus(status);
        return convertToDTO(enrollmentRepository.save(enrollment));
    }
    
    public EnrollmentDTO updateGrades(Long id, GradeUpdateDTO gradeUpdate) {
        Enrollment enrollment = enrollmentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", id));
        if (gradeUpdate.getMidtermGrade() != null) enrollment.setMidtermGrade(gradeUpdate.getMidtermGrade());
        if (gradeUpdate.getFinalGrade() != null) enrollment.setFinalGrade(gradeUpdate.getFinalGrade());
        if (gradeUpdate.getAssignmentGrade() != null) enrollment.setAssignmentGrade(gradeUpdate.getAssignmentGrade());
        if (gradeUpdate.getRemarks() != null) enrollment.setRemarks(gradeUpdate.getRemarks());
        enrollment.calculateTotalGrade();
        return convertToDTO(enrollmentRepository.save(enrollment));
    }
    
    public void deleteEnrollment(Long id) {
        Enrollment enrollment = enrollmentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enrollment", "id", id));
        enrollmentRepository.delete(enrollment);
    }
    
    @Transactional(readOnly = true)
    public List<EnrollmentDTO> getEnrollmentsByStudent(Long studentId) {
        return enrollmentRepository.findByStudentIdWithCourse(studentId).stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<EnrollmentDTO> getEnrollmentsByCourse(Long courseId) {
        return enrollmentRepository.findByCourseIdWithStudent(courseId).stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public Double getAverageGradeByCourse(Long courseId) {
        return enrollmentRepository.getAverageGradeByCourse(courseId);
    }
    
    @Transactional(readOnly = true)
    public Double getStudentGPA(Long studentId) {
        return enrollmentRepository.calculateGPAByStudent(studentId);
    }
    
    private EnrollmentDTO convertToDTO(Enrollment enrollment) {
        EnrollmentDTO dto = new EnrollmentDTO();
        dto.setId(enrollment.getId());
        dto.setStudentId(enrollment.getStudent().getId());
        dto.setStudentName(enrollment.getStudent().getFullName());
        dto.setStudentRollNumber(enrollment.getStudent().getRollNumber());
        dto.setCourseId(enrollment.getCourse().getId());
        dto.setCourseCode(enrollment.getCourse().getCourseCode());
        dto.setCourseName(enrollment.getCourse().getCourseName());
        dto.setEnrollmentDate(enrollment.getEnrollmentDate());
        dto.setStatus(enrollment.getStatus());
        dto.setMidtermGrade(enrollment.getMidtermGrade());
        dto.setFinalGrade(enrollment.getFinalGrade());
        dto.setAssignmentGrade(enrollment.getAssignmentGrade());
        dto.setTotalGrade(enrollment.getTotalGrade());
        dto.setLetterGrade(enrollment.getLetterGrade());
        dto.setGradePoints(enrollment.getGradePoints());
        dto.setRemarks(enrollment.getRemarks());
        dto.setCreatedAt(enrollment.getCreatedAt());
        dto.setUpdatedAt(enrollment.getUpdatedAt());
        return dto;
    }
}
