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
public class TeacherService {
    
    @Autowired
    private TeacherRepository teacherRepository;
    
    @Transactional(readOnly = true)
    public PagedResponse<TeacherDTO> getAllTeachers(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Page<Teacher> teacherPage = teacherRepository.findAll(PageRequest.of(page, size, sort));
        List<TeacherDTO> teachers = teacherPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(teachers, teacherPage.getNumber(), teacherPage.getSize(), teacherPage.getTotalElements(), teacherPage.getTotalPages(), teacherPage.isLast(), teacherPage.isFirst(), teacherPage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public TeacherDTO getTeacherById(Long id) {
        Teacher teacher = teacherRepository.findByIdWithCourses(id).orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", id));
        return convertToDTOWithCourses(teacher);
    }
    
    public TeacherDTO createTeacher(TeacherDTO dto) {
        if (teacherRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Teacher", "email", dto.getEmail());
        }
        if (dto.getEmployeeId() != null && teacherRepository.existsByEmployeeId(dto.getEmployeeId())) {
            throw new DuplicateResourceException("Teacher", "employeeId", dto.getEmployeeId());
        }
        
        Teacher teacher = new Teacher();
        teacher.setFirstName(dto.getFirstName());
        teacher.setLastName(dto.getLastName());
        teacher.setEmail(dto.getEmail());
        teacher.setEmployeeId(dto.getEmployeeId() != null ? dto.getEmployeeId() : generateEmployeeId());
        teacher.setPhoneNumber(dto.getPhoneNumber());
        teacher.setDepartment(dto.getDepartment());
        teacher.setSpecialization(dto.getSpecialization());
        teacher.setQualification(dto.getQualification());
        teacher.setHireDate(dto.getHireDate() != null ? dto.getHireDate() : LocalDate.now());
        teacher.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        
        return convertToDTO(teacherRepository.save(teacher));
    }
    
    public TeacherDTO updateTeacher(Long id, TeacherDTO dto) {
        Teacher teacher = teacherRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", id));
        if (!teacher.getEmail().equals(dto.getEmail()) && teacherRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Teacher", "email", dto.getEmail());
        }
        teacher.setFirstName(dto.getFirstName());
        teacher.setLastName(dto.getLastName());
        teacher.setEmail(dto.getEmail());
        teacher.setPhoneNumber(dto.getPhoneNumber());
        teacher.setDepartment(dto.getDepartment());
        teacher.setSpecialization(dto.getSpecialization());
        teacher.setQualification(dto.getQualification());
        if (dto.getIsActive() != null) teacher.setIsActive(dto.getIsActive());
        return convertToDTO(teacherRepository.save(teacher));
    }
    
    public void deleteTeacher(Long id) {
        Teacher teacher = teacherRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", id));
        teacherRepository.delete(teacher);
    }
    
    @Transactional(readOnly = true)
    public PagedResponse<TeacherDTO> searchTeachers(String keyword, int page, int size) {
        Page<Teacher> teacherPage = teacherRepository.searchTeachers(keyword, PageRequest.of(page, size));
        List<TeacherDTO> teachers = teacherPage.getContent().stream().map(this::convertToDTO).collect(Collectors.toList());
        return new PagedResponse<>(teachers, teacherPage.getNumber(), teacherPage.getSize(), teacherPage.getTotalElements(), teacherPage.getTotalPages(), teacherPage.isLast(), teacherPage.isFirst(), teacherPage.isEmpty());
    }
    
    @Transactional(readOnly = true)
    public List<TeacherDTO> getTeachersByDepartment(String department) {
        return teacherRepository.findByDepartment(department).stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    private String generateEmployeeId() {
        long count = teacherRepository.count() + 1;
        return String.format("TCH%d%04d", LocalDate.now().getYear(), count);
    }
    
    private TeacherDTO convertToDTO(Teacher teacher) {
        TeacherDTO dto = new TeacherDTO();
        dto.setId(teacher.getId());
        dto.setFirstName(teacher.getFirstName());
        dto.setLastName(teacher.getLastName());
        dto.setEmail(teacher.getEmail());
        dto.setEmployeeId(teacher.getEmployeeId());
        dto.setPhoneNumber(teacher.getPhoneNumber());
        dto.setDepartment(teacher.getDepartment());
        dto.setSpecialization(teacher.getSpecialization());
        dto.setQualification(teacher.getQualification());
        dto.setHireDate(teacher.getHireDate());
        dto.setIsActive(teacher.getIsActive());
        dto.setCreatedAt(teacher.getCreatedAt());
        dto.setUpdatedAt(teacher.getUpdatedAt());
        dto.setFullName(teacher.getFullName());
        return dto;
    }
    
    private TeacherDTO convertToDTOWithCourses(Teacher teacher) {
        TeacherDTO dto = convertToDTO(teacher);
        List<CourseSummaryDTO> courses = teacher.getCourses().stream().map(c -> {
            CourseSummaryDTO cs = new CourseSummaryDTO();
            cs.setCourseId(c.getId());
            cs.setCourseCode(c.getCourseCode());
            cs.setCourseName(c.getCourseName());
            cs.setCredits(c.getCredits());
            cs.setEnrolledStudents(c.getCurrentEnrollmentCount());
            return cs;
        }).collect(Collectors.toList());
        dto.setCourses(courses);
        dto.setTotalCoursesAssigned(courses.size());
        return dto;
    }
}
