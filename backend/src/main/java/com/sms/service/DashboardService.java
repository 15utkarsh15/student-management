package com.sms.service;

import com.sms.dto.DashboardStatsDTO;
import com.sms.entity.StudentStatus;
import com.sms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    
    @Autowired
    private StudentRepository studentRepository;
    @Autowired
    private CourseRepository courseRepository;
    @Autowired
    private TeacherRepository teacherRepository;
    @Autowired
    private EnrollmentRepository enrollmentRepository;
    
    public DashboardStatsDTO getDashboardStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();
        stats.setTotalStudents(studentRepository.count());
        stats.setActiveStudents(studentRepository.countByStatus(StudentStatus.ACTIVE));
        stats.setTotalCourses(courseRepository.count());
        stats.setActiveCourses(courseRepository.countActiveCourses());
        stats.setTotalTeachers(teacherRepository.count());
        stats.setActiveTeachers(teacherRepository.countActiveTeachers());
        stats.setTotalEnrollments(enrollmentRepository.countTotalEnrollments());
        
        Double avgGrade = enrollmentRepository.getOverallAverageGrade();
        stats.setOverallAverageGrade(avgGrade != null ? Math.round(avgGrade * 100.0) / 100.0 : null);
        stats.setStudentsByStatus(getStudentsByStatus());
        stats.setGradeDistribution(getOverallGradeDistribution());
        
        return stats;
    }
    
    private Map<String, Long> getStudentsByStatus() {
        Map<String, Long> statusMap = new LinkedHashMap<>();
        for (StudentStatus status : StudentStatus.values()) {
            statusMap.put(status.name(), studentRepository.countByStatus(status));
        }
        return statusMap;
    }
    
    private Map<String, Long> getOverallGradeDistribution() {
        Map<String, Long> distribution = new LinkedHashMap<>();
        distribution.put("A", 0L);
        distribution.put("A-", 0L);
        distribution.put("B+", 0L);
        distribution.put("B", 0L);
        distribution.put("B-", 0L);
        distribution.put("C+", 0L);
        distribution.put("C", 0L);
        distribution.put("C-", 0L);
        distribution.put("D", 0L);
        distribution.put("F", 0L);
        
        courseRepository.findAll().forEach(course -> {
            List<Object[]> courseDistribution = enrollmentRepository.getGradeDistributionByCourse(course.getId());
            for (Object[] row : courseDistribution) {
                String grade = (String) row[0];
                Long count = (Long) row[1];
                distribution.merge(grade, count, Long::sum);
            }
        });
        return distribution;
    }
}
