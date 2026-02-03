package com.sms.repository;

import com.sms.entity.Enrollment;
import com.sms.entity.EnrollmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudentId(Long studentId);
    List<Enrollment> findByCourseId(Long courseId);
    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    Page<Enrollment> findByStatus(EnrollmentStatus status, Pageable pageable);
    
    @Query("SELECT e FROM Enrollment e JOIN FETCH e.student JOIN FETCH e.course WHERE e.id = :id")
    Optional<Enrollment> findByIdWithStudentAndCourse(@Param("id") Long id);
    
    @Query("SELECT e FROM Enrollment e JOIN FETCH e.course WHERE e.student.id = :studentId")
    List<Enrollment> findByStudentIdWithCourse(@Param("studentId") Long studentId);
    
    @Query("SELECT e FROM Enrollment e JOIN FETCH e.student WHERE e.course.id = :courseId")
    List<Enrollment> findByCourseIdWithStudent(@Param("courseId") Long courseId);
    
    @Query("SELECT AVG(e.totalGrade) FROM Enrollment e WHERE e.course.id = :courseId AND e.totalGrade IS NOT NULL")
    Double getAverageGradeByCourse(@Param("courseId") Long courseId);
    
    @Query("SELECT AVG(e.gradePoints) FROM Enrollment e WHERE e.student.id = :studentId AND e.gradePoints IS NOT NULL")
    Double calculateGPAByStudent(@Param("studentId") Long studentId);
    
    @Query("SELECT e.letterGrade, COUNT(e) FROM Enrollment e WHERE e.course.id = :courseId AND e.letterGrade IS NOT NULL GROUP BY e.letterGrade")
    List<Object[]> getGradeDistributionByCourse(@Param("courseId") Long courseId);
    
    @Query("SELECT AVG(e.totalGrade) FROM Enrollment e WHERE e.totalGrade IS NOT NULL")
    Double getOverallAverageGrade();
    
    @Query("SELECT COUNT(e) FROM Enrollment e")
    long countTotalEnrollments();
}
