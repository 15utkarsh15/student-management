-- Student Management System Database Setup
-- Run this script to create the database

-- Create database
CREATE DATABASE IF NOT EXISTS student_management_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE student_management_db;

-- Grant privileges (adjust username and password as needed)
-- CREATE USER IF NOT EXISTS 'sms_user'@'localhost' IDENTIFIED BY 'sms_password_123';
-- GRANT ALL PRIVILEGES ON student_management_db.* TO 'sms_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Note: The tables will be automatically created by Spring Boot JPA
-- when you run the application with spring.jpa.hibernate.ddl-auto=update

-- To verify the database is created:
-- SHOW DATABASES;
-- USE student_management_db;
-- SHOW TABLES;
