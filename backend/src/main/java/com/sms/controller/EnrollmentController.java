package com.sms.controller;

import com.sms.dto.EnrollmentDTO;
import com.sms.dto.GradeUpdateDTO;
import com.sms.dto.PagedResponse;
import com.sms.entity.EnrollmentStatus;
import com.sms.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {
    
    @Autowired
    private EnrollmentService enrollmentService;
    
    @GetMapping
    public ResponseEntity<PagedResponse<EnrollmentDTO>> getAllEnrollments(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size, @RequestParam(defaultValue = "id") String sortBy, @RequestParam(defaultValue = "asc") String sortDir) {
        return ResponseEntity.ok(enrollmentService.getAllEnrollments(page, size, sortBy, sortDir));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<EnrollmentDTO> getEnrollmentById(@PathVariable Long id) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentById(id));
    }
    
    @PostMapping
    public ResponseEntity<EnrollmentDTO> createEnrollment(@RequestBody EnrollmentDTO enrollmentDTO) {
        return new ResponseEntity<>(enrollmentService.createEnrollment(enrollmentDTO), HttpStatus.CREATED);
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<EnrollmentDTO> updateEnrollmentStatus(@PathVariable Long id, @RequestParam EnrollmentStatus status) {
        return ResponseEntity.ok(enrollmentService.updateEnrollmentStatus(id, status));
    }
    
    @PutMapping("/{id}/grades")
    public ResponseEntity<EnrollmentDTO> updateGrades(@PathVariable Long id, @RequestBody GradeUpdateDTO gradeUpdate) {
        return ResponseEntity.ok(enrollmentService.updateGrades(id, gradeUpdate));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEnrollment(@PathVariable Long id) {
        enrollmentService.deleteEnrollment(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<EnrollmentDTO>> getEnrollmentsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByStudent(studentId));
    }
    
    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<EnrollmentDTO>> getEnrollmentsByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByCourse(courseId));
    }
    
    @GetMapping("/student/{studentId}/gpa")
    public ResponseEntity<Double> getStudentGPA(@PathVariable Long studentId) {
        Double gpa = enrollmentService.getStudentGPA(studentId);
        return ResponseEntity.ok(gpa != null ? Math.round(gpa * 100.0) / 100.0 : null);
    }
    
    @GetMapping("/course/{courseId}/average")
    public ResponseEntity<Double> getCourseAverage(@PathVariable Long courseId) {
        Double avg = enrollmentService.getAverageGradeByCourse(courseId);
        return ResponseEntity.ok(avg != null ? Math.round(avg * 100.0) / 100.0 : null);
    }
}
