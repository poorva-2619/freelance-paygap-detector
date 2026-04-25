CREATE DATABASE IF NOT EXISTS freelance_paygap_db;
USE freelance_paygap_db;

-- Users table
CREATE TABLE users (
  user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  gender ENUM('MALE', 'FEMALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY') DEFAULT 'PREFER_NOT_TO_SAY',
  specialization VARCHAR(100),
  experience_level ENUM('JUNIOR', 'MID', 'SENIOR') DEFAULT 'MID',
  expected_hourly_rate DECIMAL(10,2) DEFAULT 0.00,
  country VARCHAR(100) DEFAULT 'India',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Clients table
CREATE TABLE clients (
  client_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  client_name VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  industry VARCHAR(100),
  country VARCHAR(100),
  trust_score DECIMAL(5,2) DEFAULT 100.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Projects table
CREATE TABLE projects (
  project_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  client_id BIGINT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  project_type ENUM('HOURLY', 'FIXED') NOT NULL,
  agreed_amount DECIMAL(12,2) NOT NULL,
  agreed_hours INT DEFAULT 0,
  revision_limit INT DEFAULT 3,
  deadline DATE,
  start_date DATE,
  completion_date DATE,
  status ENUM('ONGOING', 'COMPLETED', 'ON_HOLD', 'CANCELLED') DEFAULT 'ONGOING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES clients(client_id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE payments (
  payment_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NOT NULL,
  amount_received DECIMAL(12,2) NOT NULL,
  payment_date DATE NOT NULL,
  due_date DATE,
  payment_status ENUM('PAID', 'PARTIAL', 'PENDING', 'OVERDUE') DEFAULT 'PENDING',
  notes VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- Work logs table
CREATE TABLE work_logs (
  log_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NOT NULL,
  work_date DATE NOT NULL,
  hours_worked DECIMAL(5,2) NOT NULL,
  revisions_done INT DEFAULT 0,
  tasks_completed VARCHAR(500),
  notes VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- Risk assessments table
CREATE TABLE risk_assessments (
  risk_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  project_id BIGINT NOT NULL UNIQUE,
  delay_score DECIMAL(5,2) DEFAULT 0,
  underpayment_score DECIMAL(5,2) DEFAULT 0,
  revision_score DECIMAL(5,2) DEFAULT 0,
  unpaid_hours_score DECIMAL(5,2) DEFAULT 0,
  total_risk_score DECIMAL(5,2) DEFAULT 0,
  risk_level ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'LOW',
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- Market rates table (for pay gap comparison)
CREATE TABLE market_rates (
  rate_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  specialization VARCHAR(100) NOT NULL,
  experience_level ENUM('JUNIOR', 'MID', 'SENIOR') NOT NULL,
  avg_hourly_rate DECIMAL(10,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  region VARCHAR(100) DEFAULT 'India',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default market rates
INSERT INTO market_rates (specialization, experience_level, avg_hourly_rate) VALUES
('Web Development', 'JUNIOR', 400),
('Web Development', 'MID', 900),
('Web Development', 'SENIOR', 1800),
('Graphic Design', 'JUNIOR', 300),
('Graphic Design', 'MID', 700),
('Graphic Design', 'SENIOR', 1400),
('Content Writing', 'JUNIOR', 200),
('Content Writing', 'MID', 500),
('Content Writing', 'SENIOR', 1000),
('UI/UX Design', 'JUNIOR', 350),
('UI/UX Design', 'MID', 800),
('UI/UX Design', 'SENIOR', 1600),
('Video Editing', 'JUNIOR', 300),
('Video Editing', 'MID', 700),
('Video Editing', 'SENIOR', 1300),
('Mobile Development', 'JUNIOR', 500),
('Mobile Development', 'MID', 1100),
('Mobile Development', 'SENIOR', 2000);
