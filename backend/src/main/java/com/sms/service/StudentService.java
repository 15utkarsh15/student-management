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
public class StudentService {
    
    @Autowired
    private StudentRepository studentRepository;
    
    @Autowired
    private EnrollmentRepository enrollmentRepository;
    
    @Transactional(readOnly = true)
    public PagedResponse<StudentDTO> getAllStudents(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Page<Student> studentPage = studentRepository.findAll(PageRequest.of(page, size, sort));
        List<StudentDTO> students = studentPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(students, studentPage.getNumber(), studentPage.getSize(), studentPage.getTotalElements(), studentPage.getTotalPages(), studentPage.isLast(), studentPage.isFirst(), studentPage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public StudentDTO getStudentById(Long id) {
        Student student = studentRepository.findByIdWithEnrollments(id).orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        return convertToDTOWithDetails(student);
    }
    
    @Transactional(readOnly = true)
    public StudentDTO getStudentByRollNumber(String rollNumber) {
        Student student = studentRepository.findByRollNumber(rollNumber).orElseThrow(() -> new ResourceNotFoundException("Student", "rollNumber", rollNumber));
        return convertToDTO(student);
    }
    
    public StudentDTO createStudent(StudentDTO dto) {
        if (studentRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Student", "email", dto.getEmail());
        }
        if (dto.getRollNumber() != null && studentRepository.existsByRollNumber(dto.getRollNumber())) {
            throw new DuplicateResourceException("Student", "rollNumber", dto.getRollNumber());
        }
        
        Student student = new Student();
        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setEmail(dto.getEmail());
        student.setRollNumber(dto.getRollNumber() != null ? dto.getRollNumber() : generateRollNumber());
        student.setPhoneNumber(dto.getPhoneNumber());
        student.setDateOfBirth(dto.getDateOfBirth());
        student.setGender(dto.getGender());
        student.setAddress(dto.getAddress());
        student.setGuardianName(dto.getGuardianName());
        student.setGuardianPhone(dto.getGuardianPhone());
        student.setAdmissionDate(dto.getAdmissionDate() != null ? dto.getAdmissionDate() : LocalDate.now());
        student.setStatus(dto.getStatus() != null ? dto.getStatus() : StudentStatus.ACTIVE);
        
        return convertToDTO(studentRepository.save(student));
    }
    
    public StudentDTO updateStudent(Long id, StudentDTO dto) {
        Student student = studentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        
        if (!student.getEmail().equals(dto.getEmail()) && studentRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Student", "email", dto.getEmail());
        }
        
        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setEmail(dto.getEmail());
        student.setPhoneNumber(dto.getPhoneNumber());
        student.setDateOfBirth(dto.getDateOfBirth());
        student.setGender(dto.getGender());
        student.setAddress(dto.getAddress());
        student.setGuardianName(dto.getGuardianName());
        student.setGuardianPhone(dto.getGuardianPhone());
        if (dto.getStatus() != null) student.setStatus(dto.getStatus());
        
        return convertToDTO(studentRepository.save(student));
    }
    
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        studentRepository.delete(student);
    }
    
    @Transactional(readOnly = true)
    public PagedResponse<StudentDTO> searchStudents(String keyword, int page, int size) {
        Page<Student> studentPage = studentRepository.searchStudents(keyword, PageRequest.of(page, size));
        List<StudentDTO> students = studentPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(students, studentPage.getNumber(), studentPage.getSize(), studentPage.getTotalElements(), studentPage.getTotalPages(), studentPage.isLast(), studentPage.isFirst(), studentPage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public PagedResponse<StudentDTO> getStudentsByStatus(StudentStatus status, int page, int size) {
        Page<Student> studentPage = studentRepository.findByStatus(status, PageRequest.of(page, size));
        List<StudentDTO> students = studentPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(students, studentPage.getNumber(), studentPage.getSize(), studentPage.getTotalElements(), studentPage.getTotalPages(), studentPage.isLast(), studentPage.isFirst(), studentPage.isEmpty());
    }
    
    private String generateRollNumber() {
        long count = studentRepository.count() + 1;
        return String.format("STU%d%05d", LocalDate.now().getYear(), count);
    }
    
    private StudentDTO convertToDTO(Student student) {
        StudentDTO dto = new StudentDTO();
        dto.setId(student.getId());
        dto.setFirstName(student.getFirstName());
        dto.setLastName(student.getLastName());
        dto.setEmail(student.getEmail());
        dto.setRollNumber(student.getRollNumber());
        dto.setPhoneNumber(student.getPhoneNumber());
        dto.setDateOfBirth(student.getDateOfBirth());
        dto.setGender(student.getGender());
        dto.setAddress(student.getAddress());
        dto.setGuardianName(student.getGuardianName());
        dto.setGuardianPhone(student.getGuardianPhone());
        dto.setAdmissionDate(student.getAdmissionDate());
        dto.setStatus(student.getStatus());
        dto.setCreatedAt(student.getCreatedAt());
        dto.setUpdatedAt(student.getUpdatedAt());
        dto.setFullName(student.getFullName());
        return dto;
    }
    
    private StudentDTO convertToDTOWithDetails(Student student) {
        StudentDTO dto = convertToDTO(student);
        Double gpa = enrollmentRepository.calculateGPAByStudent(student.getId());
        dto.setGpa(gpa != null ? Math.round(gpa * 100.0) / 100.0 : null);
        
        List<EnrollmentSummaryDTO> enrollments = student.getEnrollments().stream().map(e -> {
            EnrollmentSummaryDTO es = new EnrollmentSummaryDTO();
            es.setEnrollmentId(e.getId());
            es.setCourseId(e.getCourse().getId());
            es.setCourseCode(e.getCourse().getCourseCode());
            es.setCourseName(e.getCourse().getCourseName());
            es.setCredits(e.getCourse().getCredits());
            es.setStatus(e.getStatus());
            es.setTotalGrade(e.getTotalGrade());
            es.setLetterGrade(e.getLetterGrade());
            es.setGradePoints(e.getGradePoints());
            return es;
        }).collect(Collectors.toList());
        
        dto.setEnrollments(enrollments);
        dto.setTotalCoursesEnrolled(enrollments.size());
        return dto;
    }
}
