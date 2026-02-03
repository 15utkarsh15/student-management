package com.sms.dto;

import com.sms.entity.EnrollmentStatus;

public class EnrollmentSummaryDTO {
    private Long enrollmentId;
    private Long courseId;
    private String courseCode;
    private String courseName;
    private Integer credits;
    private EnrollmentStatus status;
    private Double totalGrade;
    private String letterGrade;
    private Double gradePoints;

    public EnrollmentSummaryDTO() {}

    public Long getEnrollmentId() { return enrollmentId; }
    public void setEnrollmentId(Long enrollmentId) { this.enrollmentId = enrollmentId; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public String getCourseCode() { return courseCode; }
    public void setCourseCode(String courseCode) { this.courseCode = courseCode; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public Integer getCredits() { return credits; }
    public void setCredits(Integer credits) { this.credits = credits; }
    public EnrollmentStatus getStatus() { return status; }
    public void setStatus(EnrollmentStatus status) { this.status = status; }
    public Double getTotalGrade() { return totalGrade; }
    public void setTotalGrade(Double totalGrade) { this.totalGrade = totalGrade; }
    public String getLetterGrade() { return letterGrade; }
    public void setLetterGrade(String letterGrade) { this.letterGrade = letterGrade; }
    public Double getGradePoints() { return gradePoints; }
    public void setGradePoints(Double gradePoints) { this.gradePoints = gradePoints; }
}
