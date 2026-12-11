-- Create the database if it does not already exist.
CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Select the database so the table and sample records are created inside it.
USE student_management;

-- Store one row per college student.
CREATE TABLE IF NOT EXISTS students (
  -- Internal numeric key used by the application.
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,

  -- College register number; no two students can share one.
  student_id VARCHAR(30) NOT NULL,

  -- Student's name and contact information.
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(25) NULL,

  -- Optional demographic and address details.
  gender VARCHAR(30) NULL,
  department VARCHAR(100) NOT NULL,

  -- Academic year number, from 1 through 4.
  `year` TINYINT UNSIGNED NOT NULL,

  address TEXT NULL,

  -- Automatically record when the row was first created.
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_students_student_id (student_id),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department_year (department, `year`),

  -- Reject a year value outside the supported undergraduate range.
  CONSTRAINT chk_students_year CHECK (`year` BETWEEN 1 AND 4)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- Add fictional records for initial demonstration. Register numbers and
-- email addresses are examples only and do not represent real students.
INSERT INTO students
  (student_id, full_name, email, phone, gender, department, `year`, address)
VALUES
  ('CS2026001', 'Aarav Sharma', 'aarav.sharma@example.edu', '+91 98765 43210', 'Male', 'Computer Science', 1, '12 Lake View Road, Bengaluru'),
  ('EC2025008', 'Maya Iyer', 'maya.iyer@example.edu', '+91 98765 12345', 'Female', 'Electronics', 2, '48 Green Park, Chennai'),
  ('BA2024012', 'Zoya Khan', 'zoya.khan@example.edu', '+91 91234 56780', 'Prefer not to say', 'Business Administration', 3, '7 Riverside Avenue, Hyderabad'),
  ('MA2025015', 'Dev Patel', 'dev.patel@example.edu', '+91 99887 76655', 'Male', 'Mathematics', 2, '3 College Street, Pune');
