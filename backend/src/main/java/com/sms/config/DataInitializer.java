package com.sms.config;

import com.sms.entity.*;
import com.sms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired private UserRepository userRepository;
    @Autowired private TeacherRepository teacherRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private CourseRepository courseRepository;
    @Autowired private EnrollmentRepository enrollmentRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    
    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            System.out.println("Data already exists, skipping initialization");
            return;
        }
        
        System.out.println("Initializing sample data...");
        
        User adminUser = new User("admin", passwordEncoder.encode("admin123"), "admin@sms.com", "System Administrator", UserRole.ADMIN);
        userRepository.save(adminUser);
        
        User teacherUser1 = new User("jsmith", passwordEncoder.encode("teacher123"), "john.smith@sms.com", "John Smith", UserRole.TEACHER);
        userRepository.save(teacherUser1);
        
        Teacher teacher1 = new Teacher();
        teacher1.setFirstName("John");
        teacher1.setLastName("Smith");
        teacher1.setEmail("john.smith@sms.com");
        teacher1.setEmployeeId("TCH20240001");
        teacher1.setPhoneNumber("+1-555-0101");
        teacher1.setDepartment("Computer Science");
        teacher1.setSpecialization("Database Systems");
        teacher1.setQualification("Ph.D. Computer Science");
        teacher1.setHireDate(LocalDate.of(2020, 1, 15));
        teacher1.setIsActive(true);
        teacher1.setUser(teacherUser1);
        teacherRepository.save(teacher1);
        
        Teacher teacher2 = new Teacher();
        teacher2.setFirstName("Sarah");
        teacher2.setLastName("Johnson");
        teacher2.setEmail("sarah.johnson@sms.com");
        teacher2.setEmployeeId("TCH20240002");
        teacher2.setPhoneNumber("+1-555-0102");
        teacher2.setDepartment("Mathematics");
        teacher2.setSpecialization("Linear Algebra");
        teacher2.setQualification("Ph.D. Mathematics");
        teacher2.setHireDate(LocalDate.of(2019, 8, 20));
        teacher2.setIsActive(true);
        teacherRepository.save(teacher2);
        
        Course course1 = new Course();
        course1.setCourseCode("CS101");
        course1.setCourseName("Introduction to Programming");
        course1.setDescription("Learn the fundamentals of programming using Python");
        course1.setCredits(3);
        course1.setMaxCapacity(30);
        course1.setTeacher(teacher1);
        course1.setDepartment("Computer Science");
        course1.setSemester("Fall");
        course1.setAcademicYear("2024-2025");
        course1.setIsActive(true);
        courseRepository.save(course1);
        
        Course course2 = new Course();
        course2.setCourseCode("CS201");
        course2.setCourseName("Data Structures");
        course2.setDescription("Study of data organization and algorithms");
        course2.setCredits(4);
        course2.setMaxCapacity(25);
        course2.setTeacher(teacher1);
        course2.setDepartment("Computer Science");
        course2.setSemester("Fall");
        course2.setAcademicYear("2024-2025");
        course2.setIsActive(true);
        courseRepository.save(course2);
        
        Course course3 = new Course();
        course3.setCourseCode("MATH101");
        course3.setCourseName("Calculus I");
        course3.setDescription("Introduction to differential and integral calculus");
        course3.setCredits(4);
        course3.setMaxCapacity(35);
        course3.setTeacher(teacher2);
        course3.setDepartment("Mathematics");
        course3.setSemester("Fall");
        course3.setAcademicYear("2024-2025");
        course3.setIsActive(true);
        courseRepository.save(course3);
        
        Course course4 = new Course();
        course4.setCourseCode("MATH201");
        course4.setCourseName("Linear Algebra");
        course4.setDescription("Study of vectors, matrices, and linear transformations");
        course4.setCredits(3);
        course4.setMaxCapacity(30);
        course4.setTeacher(teacher2);
        course4.setDepartment("Mathematics");
        course4.setSemester("Fall");
        course4.setAcademicYear("2024-2025");
        course4.setIsActive(true);
        courseRepository.save(course4);
        
        User studentUser1 = new User("alice", passwordEncoder.encode("student123"), "alice.williams@sms.com", "Alice Williams", UserRole.STUDENT);
        userRepository.save(studentUser1);
        
        Student student1 = new Student();
        student1.setFirstName("Alice");
        student1.setLastName("Williams");
        student1.setEmail("alice.williams@sms.com");
        student1.setRollNumber("STU20240001");
        student1.setPhoneNumber("+1-555-1001");
        student1.setDateOfBirth(LocalDate.of(2002, 5, 15));
        student1.setGender("Female");
        student1.setAddress("123 Main St, Springfield");
        student1.setGuardianName("Robert Williams");
        student1.setGuardianPhone("+1-555-1002");
        student1.setAdmissionDate(LocalDate.of(2024, 8, 1));
        student1.setStatus(StudentStatus.ACTIVE);
        student1.setUser(studentUser1);
        studentRepository.save(student1);
        
        Student student2 = new Student();
        student2.setFirstName("Bob");
        student2.setLastName("Brown");
        student2.setEmail("bob.brown@sms.com");
        student2.setRollNumber("STU20240002");
        student2.setPhoneNumber("+1-555-1003");
        student2.setDateOfBirth(LocalDate.of(2001, 8, 22));
        student2.setGender("Male");
        student2.setAddress("456 Oak Ave, Springfield");
        student2.setAdmissionDate(LocalDate.of(2024, 8, 1));
        student2.setStatus(StudentStatus.ACTIVE);
        studentRepository.save(student2);
        
        Student student3 = new Student();
        student3.setFirstName("Charlie");
        student3.setLastName("Davis");
        student3.setEmail("charlie.davis@sms.com");
        student3.setRollNumber("STU20240003");
        student3.setPhoneNumber("+1-555-1005");
        student3.setDateOfBirth(LocalDate.of(2002, 3, 10));
        student3.setGender("Male");
        student3.setAddress("789 Pine Rd, Springfield");
        student3.setAdmissionDate(LocalDate.of(2024, 8, 1));
        student3.setStatus(StudentStatus.ACTIVE);
        studentRepository.save(student3);
        
        createEnrollment(student1, course1, 85, 88, 82);
        createEnrollment(student1, course2, 78, 81, 85);
        createEnrollment(student1, course3, 92, 90, 88);
        createEnrollment(student2, course1, 70, 75, 72);
        createEnrollment(student2, course2, 88, 85, 90);
        createEnrollment(student2, course4, 95, 92, 94);
        createEnrollment(student3, course1, 65, 68, 70);
        createEnrollment(student3, course3, 80, 82, 78);
        createEnrollment(student3, course4, 72, 75, 70);
        
        System.out.println("Sample data initialization completed!");
        System.out.println("Demo credentials:");
        System.out.println("  Admin: admin / admin123");
        System.out.println("  Teacher: jsmith / teacher123");
        System.out.println("  Student: alice / student123");
    }
    
    private void createEnrollment(Student student, Course course, double midterm, double finalGrade, double assignment) {
        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrollmentDate(LocalDate.of(2024, 8, 15));
        enrollment.setStatus(EnrollmentStatus.ENROLLED);
        enrollment.setMidtermGrade(midterm);
        enrollment.setFinalGrade(finalGrade);
        enrollment.setAssignmentGrade(assignment);
        enrollment.calculateTotalGrade();
        enrollmentRepository.save(enrollment);
    }
}
