# Student Management System

A full-stack web application for managing student records, courses, enrollments, and grades. Built with Spring Boot backend and React frontend.

## Features

### Core Functionality
- **Student Management**: Create, read, update, and delete student records with detailed profiles
- **Course Management**: Manage courses with instructor assignments and capacity limits
- **Teacher Management**: Track faculty information and course assignments
- **Enrollment System**: Enroll students in courses with conflict prevention
- **Grade Management**: Record midterm, final, and assignment grades with automatic GPA calculation
- **Search & Filter**: Search students, courses, and teachers with pagination

### Security
- JWT-based authentication
- Role-based access control (Admin, Teacher, Student)
- Secure API endpoints with Spring Security

### Reporting
- Dashboard with statistics and visualizations
- Grade distribution charts
- Student status breakdown
- Enrollment analytics

## Tech Stack

### Backend
- **Framework**: Spring Boot 3.2.1
- **Language**: Java 17
- **Database**: MySQL 8
- **ORM**: Spring Data JPA / Hibernate
- **Security**: Spring Security with JWT
- **Documentation**: Swagger/OpenAPI 3.0

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Routing**: React Router DOM
- **Notifications**: React Hot Toast

## Prerequisites

- **Java 17 or higher** - [Download from Oracle](https://www.oracle.com/java/technologies/downloads/#java17) or [Adoptium](https://adoptium.net/)
- **Node.js 18 or higher** - [Download from nodejs.org](https://nodejs.org/)
- **MySQL 8.0 or higher** - [Download from MySQL](https://dev.mysql.com/downloads/mysql/)

### Verify Java Installation
```bash
java -version
```
Should show Java 17 or higher.

## Installation

### Step 1: Database Setup

1. Open MySQL command line or MySQL Workbench
2. Run the following commands:

```sql
CREATE DATABASE student_management_db;
```

### Step 2: Configure Database Connection

Open `backend/src/main/resources/application.properties` and update:

```properties
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### Step 3: Backend Setup

#### On Windows (PowerShell or Command Prompt):

```powershell
cd backend

# Using Maven Wrapper (no Maven installation required)
.\mvnw.cmd clean install -DskipTests

# Run the application
.\mvnw.cmd spring-boot:run
```

#### On Mac/Linux:

```bash
cd backend

# Make mvnw executable
chmod +x mvnw

# Using Maven Wrapper
./mvnw clean install -DskipTests

# Run the application
./mvnw spring-boot:run
```

The backend will start on `http://localhost:8080`

**Note**: On first run, sample data will be automatically created.

### Step 4: Frontend Setup

Open a **new terminal window**:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:3000`

## Running the Application

1. Ensure MySQL is running
2. Start the backend (terminal 1): `.\mvnw.cmd spring-boot:run`
3. Start the frontend (terminal 2): `npm run dev`
4. Open browser: `http://localhost:3000`

## Default Login Credentials

| Role    | Username | Password    |
|---------|----------|-------------|
| Admin   | admin    | admin123    |
| Teacher | jsmith   | teacher123  |
| Student | alice    | student123  |

## API Documentation

Once the backend is running, access Swagger UI at:
`http://localhost:8080/swagger-ui.html`

## Troubleshooting

### "mvn is not recognized" Error
Use the Maven Wrapper instead:
- Windows: `.\mvnw.cmd` instead of `mvn`
- Mac/Linux: `./mvnw` instead of `mvn`

### "JAVA_HOME not set" Error
1. Find your Java installation directory (e.g., `C:\Program Files\Java\jdk-17`)
2. Set JAVA_HOME environment variable:
   - Windows: System Properties > Environment Variables > New System Variable
   - Name: `JAVA_HOME`
   - Value: `C:\Program Files\Java\jdk-17` (your Java path)
3. Restart your terminal

### Database Connection Error
1. Verify MySQL is running
2. Check username/password in `application.properties`
3. Ensure database `student_management_db` exists

### Port Already in Use
- Backend (8080): Change `server.port` in `application.properties`
- Frontend (3000): Change port in `vite.config.js`

## Project Structure

```
student-management-system/
├── backend/
│   ├── src/main/java/com/sms/
│   │   ├── config/           # Configuration classes
│   │   ├── controller/       # REST controllers
│   │   ├── dto/              # Data transfer objects
│   │   ├── entity/           # JPA entities
│   │   ├── exception/        # Exception handling
│   │   ├── repository/       # JPA repositories
│   │   ├── security/         # Security configuration
│   │   └── service/          # Business logic
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── mvnw                  # Maven wrapper (Unix)
│   ├── mvnw.cmd              # Maven wrapper (Windows)
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── context/          # React context
│   │   ├── services/         # API services
│   │   └── styles/           # CSS styles
│   └── package.json
└── database/
    └── setup.sql
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Students
- `GET /api/students` - List all students (paginated)
- `GET /api/students/{id}` - Get student by ID
- `POST /api/students` - Create student
- `PUT /api/students/{id}` - Update student
- `DELETE /api/students/{id}` - Delete student
- `GET /api/students/search?keyword=` - Search students

### Courses
- `GET /api/courses` - List all courses (paginated)
- `GET /api/courses/{id}` - Get course by ID
- `POST /api/courses` - Create course
- `PUT /api/courses/{id}` - Update course
- `DELETE /api/courses/{id}` - Delete course

### Teachers
- `GET /api/teachers` - List all teachers (paginated)
- `GET /api/teachers/{id}` - Get teacher by ID
- `POST /api/teachers` - Create teacher
- `PUT /api/teachers/{id}` - Update teacher
- `DELETE /api/teachers/{id}` - Delete teacher

### Enrollments
- `GET /api/enrollments` - List all enrollments
- `POST /api/enrollments` - Create enrollment
- `PUT /api/enrollments/{id}/grades` - Update grades
- `DELETE /api/enrollments/{id}` - Delete enrollment

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Grade Calculation

Grades are calculated using weighted averages:
- Midterm: 30%
- Final: 40%
- Assignments: 30%

Letter grades and GPA points are automatically calculated:

| Score   | Letter | GPA  |
|---------|--------|------|
| 90-100  | A      | 4.0  |
| 85-89   | A-     | 3.7  |
| 80-84   | B+     | 3.3  |
| 75-79   | B      | 3.0  |
| 70-74   | B-     | 2.7  |
| 65-69   | C+     | 2.3  |
| 60-64   | C      | 2.0  |
| 55-59   | C-     | 1.7  |
| 50-54   | D      | 1.0  |
| < 50    | F      | 0.0  |

## License

MIT License
Utkarsh
