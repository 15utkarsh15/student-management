package com.sms.dto;

public class GradeUpdateDTO {
    private Double midtermGrade;
    private Double finalGrade;
    private Double assignmentGrade;
    private String remarks;

    public GradeUpdateDTO() {}

    public Double getMidtermGrade() { return midtermGrade; }
    public void setMidtermGrade(Double midtermGrade) { this.midtermGrade = midtermGrade; }
    public Double getFinalGrade() { return finalGrade; }
    public void setFinalGrade(Double finalGrade) { this.finalGrade = finalGrade; }
    public Double getAssignmentGrade() { return assignmentGrade; }
    public void setAssignmentGrade(Double assignmentGrade) { this.assignmentGrade = assignmentGrade; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
