-- Base Workzen Internship Management System schema (schema only, no seed user data)
-- Safe and idempotent for fresh PostgreSQL provisioning.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'Intern',
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  phone VARCHAR(20),
  college_name VARCHAR(150),
  intern_id VARCHAR(50),
  intern_role VARCHAR(100),
  internship_duration VARCHAR(100),
  full_name VARCHAR(255),
  department VARCHAR(255),
  skills TEXT
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  priority VARCHAR(20),
  status VARCHAR(20),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  assigned_to INTEGER,
  assigned_by INTEGER
);

CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  attendance_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL,
  hours_worked INTEGER,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  check_in TIME WITHOUT TIME ZONE,
  check_out TIME WITHOUT TIME ZONE,
  assigned_to INTEGER REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  week VARCHAR(20) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  submission_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS feedbacks (
  id SERIAL PRIMARY KEY,
  mentor_id INTEGER,
  intern_id INTEGER,
  title VARCHAR(255),
  message TEXT,
  rating INTEGER,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
