package com.sms.dto;

import java.util.Map;

public class DashboardStatsDTO {
    private long totalStudents;
    private long activeStudents;
    private long totalCourses;
    private long activeCourses;
    private long totalTeachers;
    private long activeTeachers;
    private long totalEnrollments;
    private Double overallAverageGrade;
    private Map<String, Long> gradeDistribution;
    private Map<String, Long> studentsByStatus;

    public DashboardStatsDTO() {}

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }
    public long getActiveStudents() { return activeStudents; }
    public void setActiveStudents(long activeStudents) { this.activeStudents = activeStudents; }
    public long getTotalCourses() { return totalCourses; }
    public void setTotalCourses(long totalCourses) { this.totalCourses = totalCourses; }
    public long getActiveCourses() { return activeCourses; }
    public void setActiveCourses(long activeCourses) { this.activeCourses = activeCourses; }
    public long getTotalTeachers() { return totalTeachers; }
    public void setTotalTeachers(long totalTeachers) { this.totalTeachers = totalTeachers; }
    public long getActiveTeachers() { return activeTeachers; }
    public void setActiveTeachers(long activeTeachers) { this.activeTeachers = activeTeachers; }
    public long getTotalEnrollments() { return totalEnrollments; }
    public void setTotalEnrollments(long totalEnrollments) { this.totalEnrollments = totalEnrollments; }
    public Double getOverallAverageGrade() { return overallAverageGrade; }
    public void setOverallAverageGrade(Double overallAverageGrade) { this.overallAverageGrade = overallAverageGrade; }
    public Map<String, Long> getGradeDistribution() { return gradeDistribution; }
    public void setGradeDistribution(Map<String, Long> gradeDistribution) { this.gradeDistribution = gradeDistribution; }
    public Map<String, Long> getStudentsByStatus() { return studentsByStatus; }
    public void setStudentsByStatus(Map<String, Long> studentsByStatus) { this.studentsByStatus = studentsByStatus; }
}
