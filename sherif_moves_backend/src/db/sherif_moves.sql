-- ============================================
-- User Roles
-- ============================================
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `id` INT NOT NULL,
  `role_name` VARCHAR(200) DEFAULT NULL,
  `role_description` TEXT,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

INSERT INTO `user_roles` (`id`, `role_name`, `role_description`, `is_active`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'Admin', 'Admin', 1, 1, CURRENT_TIMESTAMP, NULL, CURRENT_TIMESTAMP),
(2, 'Tutor', 'Tutor', 1, 1, CURRENT_TIMESTAMP, NULL, CURRENT_TIMESTAMP),
(3, 'Student', 'Student', 1, 1, CURRENT_TIMESTAMP, NULL, CURRENT_TIMESTAMP);


-- ============================================
-- Tutors
-- ============================================
DROP TABLE IF EXISTS `master_tutors`;
CREATE TABLE `master_tutors` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `tutor_name` VARCHAR(255) NOT NULL,
  `contact_number` VARCHAR(20) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `is_mobile_verified` TINYINT(1) DEFAULT 0,
  `is_email_verified` TINYINT(1) DEFAULT 0,
  `specialization` VARCHAR(255) NOT NULL,
  `availability_start_date` DATE NOT NULL,
  `availability_end_date` DATE NOT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE master_tutors
DROP COLUMN is_mobile_verified,
DROP COLUMN is_email_verified,
DROP COLUMN specialization,
DROP COLUMN availability_start_date,
DROP COLUMN availability_end_date,
DROP COLUMN updated_by;

ALTER TABLE master_tutors ADD COLUMN password VARCHAR(255) NOT NULL AFTER email;

-- ============================================
-- Batches
-- ============================================
DROP TABLE IF EXISTS `master_batches`;
CREATE TABLE `master_batches` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `batch_name` VARCHAR(255) NOT NULL,
  `level` ENUM('Beginner','Intermediate','Advanced') NOT NULL,
  `frequency` ENUM('Daily','Weekend','Weekly') NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `duration` TIME NOT NULL,
  `total_sessions` INT(11) DEFAULT 0,
  `class_limit` INT(11) DEFAULT 0,
  `fees` DECIMAL(10,2) DEFAULT 0.00,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


ALTER TABLE master_batches
MODIFY level ENUM(
  'Beginner',
  'Stepper',
  'Mover',
  'Spinner',
  'Rocker',
  'Performer',
  'Shuffler',
  'Dancer',
  'Master',
  'Creator'
) NOT NULL;
ALTER TABLE master_batches
MODIFY frequency ENUM(
  'Daily',
  'Weekly 2 classes',
  'Weekly 3 classes',
  'Weekends'
) NOT NULL;

-- ============================================
-- Students
-- ============================================
DROP TABLE IF EXISTS `master_students`;
CREATE TABLE `master_students` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `student_name` VARCHAR(255) NOT NULL,
  `gender` ENUM('Male','Female','Prefer not to say') NOT NULL,
  `mobile_no` VARCHAR(20) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `batch_id` INT(11) NOT NULL,
  `payment_status` ENUM('Paid','Pending') DEFAULT 'Pending',
  `mobile_otp` VARCHAR(10) DEFAULT NULL,
  `mobile_otp_expiry` DATETIME DEFAULT NULL,
  `email_otp` VARCHAR(10) DEFAULT NULL,
  `email_otp_expiry` DATETIME DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_student_batch` FOREIGN KEY (`batch_id`) REFERENCES `master_batches` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `master_students` ADD `password` VARCHAR(255) NULL AFTER `email`; 

ALTER TABLE master_students
ADD COLUMN parental_number VARCHAR(15) AFTER mobile_no,
ADD COLUMN address TEXT AFTER parental_number,
ADD COLUMN how_did_you_find_us ENUM(
    'Google Search/Maps',
    'Instagram',
    'Whatsapp',
    'Facebook',
    'Our Website/Blog'
) AFTER address,
ADD COLUMN date_of_birth DATE AFTER how_did_you_find_us;

ALTER TABLE master_students
ADD COLUMN original_password VARCHAR(255) DEFAULT NULL
AFTER password;

ALTER TABLE master_students ADD COLUMN age INT AFTER date_of_birth, ADD COLUMN experience ENUM('Beginner', 'Intermediate', 'Advanced') AFTER age;

-- ============================================

-- ============================================
-- Videos
-- ============================================
DROP TABLE IF EXISTS `master_upload_videos`;
CREATE TABLE `master_upload_videos` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `video_title` VARCHAR(255) NOT NULL,
  `video_url` TEXT NOT NULL,
  `thumbnail_url` TEXT DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `duration` TIME NOT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Sessions
-- ============================================
DROP TABLE IF EXISTS `master_sessions`;
CREATE TABLE `master_sessions` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `batch_id` INT(11) NOT NULL,
  `day_of_week` ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
  `is_enabled` TINYINT(1) DEFAULT 0,
  `start_time` TIME DEFAULT NULL,
  `end_time` TIME DEFAULT NULL,
  `mode` ENUM('Pre-recorded','Online Live','Physical') DEFAULT NULL,
  `tutor_id` INT(11) DEFAULT NULL,
  `video_id` INT(11) DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_batch_day` (`batch_id`, `day_of_week`),
  CONSTRAINT `fk_session_batch` FOREIGN KEY (`batch_id`) REFERENCES `master_batches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_session_tutor` FOREIGN KEY (`tutor_id`) REFERENCES `master_tutors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_session_video` FOREIGN KEY (`video_id`) REFERENCES `master_upload_videos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Payment Logs
-- ============================================
DROP TABLE IF EXISTS `payment_logs`;
CREATE TABLE `payment_logs` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `student_id` INT(11) NOT NULL,
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `payment_status` ENUM('pending','paid','failed') DEFAULT 'pending',
  `razorpay_order_id` VARCHAR(100) DEFAULT NULL,
  `razorpay_payment_id` VARCHAR(100) DEFAULT NULL,
  `razorpay_signature` TEXT DEFAULT NULL,
  `razorpay_payload` LONGTEXT,
  `razorpay_response` LONGTEXT,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) NOT NULL,
  `updated_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_student_id` (`student_id`),
  CONSTRAINT `fk_payment_student` FOREIGN KEY (`student_id`) REFERENCES `master_students`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


ALTER TABLE `payment_logs`
ADD COLUMN `batch_id` INT NOT NULL AFTER `student_id`,
ADD CONSTRAINT `fk_payment_batch`
    FOREIGN KEY (`batch_id`) REFERENCES `master_batches`(`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE;


-- ============================================
-- User Notifications
-- ============================================
DROP TABLE IF EXISTS `user_notifications`;
CREATE TABLE `user_notifications` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `share_with` ENUM('Students','Tutors','Both') NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `message` LONGTEXT NOT NULL,
  `image_url` TEXT DEFAULT NULL,
  `send_via` ENUM('InApp','Whatsapp') NOT NULL,
  `send_to` ENUM('All','Specific') NOT NULL DEFAULT 'All',
  `is_sent` TINYINT(1) DEFAULT 0,
  `sent_at` DATETIME DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Notification Recipients
-- ============================================
DROP TABLE IF EXISTS `user_notification_recipients`;
CREATE TABLE `user_notification_recipients` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `notification_id` INT(11) NOT NULL,
  `user_type` ENUM('Student','Tutor') NOT NULL,
  `user_id` INT(11) NOT NULL,
  `delivery_status` ENUM('pending','sent','failed') DEFAULT 'pending',
  `delivered_at` DATETIME DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notification` (`notification_id`),
  CONSTRAINT `fk_notification_recipient` FOREIGN KEY (`notification_id`) REFERENCES `user_notifications`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Batch Sessions Attendance
-- ============================================
DROP TABLE IF EXISTS `batch_sessions_attendance`;
CREATE TABLE `batch_sessions_attendance` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `batch_id` INT(11) NOT NULL,
  `session_id` INT(11) NOT NULL,
  `attendance_date` DATE NOT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_session_date` (`session_id`,`attendance_date`),
  CONSTRAINT `fk_att_batch` FOREIGN KEY (`batch_id`) REFERENCES `master_batches`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_att_session` FOREIGN KEY (`session_id`) REFERENCES `master_sessions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Student Attendance
-- ============================================
DROP TABLE IF EXISTS `student_attendance`;
CREATE TABLE `student_attendance` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `attendance_id` INT(11) NOT NULL,
  `student_id` INT(11) NOT NULL,
  `status` ENUM('Present','Absent','Late') NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_by` INT(11) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` INT(11) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_attendance_student` (`attendance_id`,`student_id`),
  CONSTRAINT `fk_attendance_header` FOREIGN KEY (`attendance_id`) REFERENCES `batch_sessions_attendance`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_att_student` FOREIGN KEY (`student_id`) REFERENCES `master_students`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  ref_id INT DEFAULT NULL COMMENT 'Tutor ID or Student ID',
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES user_roles(id)
);



DROP TABLE IF EXISTS `assessments`;
CREATE TABLE `assessments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(500) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `no_of_questions` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- -------------------------------
-- Table: assessment_sections
-- -------------------------------
DROP TABLE IF EXISTS `assessment_sections`;
CREATE TABLE `assessment_sections` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `assessment_id` int(11) DEFAULT NULL,
  `section_name` varchar(500) DEFAULT NULL,
  `section_image` varchar(500) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
   `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `assessment_id` (`assessment_id`),
  CONSTRAINT `fk_sections_assessment` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- -------------------------------
-- Table: assessment_questions
-- -------------------------------
DROP TABLE IF EXISTS `assessment_questions`;
CREATE TABLE `assessment_questions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section_id` int(11) NOT NULL,
  `question_text` varchar(1000) DEFAULT NULL,
    `rating` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_assessment_section` FOREIGN KEY (`section_id`) REFERENCES `assessment_sections`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE master_branches (
  branch_id INT AUTO_INCREMENT PRIMARY KEY,
  branch_name VARCHAR(100) NOT NULL,
  location VARCHAR(150) NOT NULL,
  contact_number VARCHAR(15) NOT NULL,
  event_mode ENUM('offline', 'online', 'both') NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE master_branches
ADD COLUMN created_by INT NOT NULL AFTER is_active,
ADD COLUMN updated_by INT DEFAULT NULL AFTER created_by,
ADD COLUMN updated_at TIMESTAMP
  DEFAULT CURRENT_TIMESTAMP
  ON UPDATE CURRENT_TIMESTAMP
  AFTER created_at;


ALTER TABLE master_batches
ADD COLUMN branch_id INT NULL AFTER id;

CREATE TABLE branch_admin_master (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  branch_id INT NOT NULL,
  role VARCHAR(50) DEFAULT 'Branch Admin',
  phone VARCHAR(15),
  is_active TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE branch_admin_master
ADD CONSTRAINT fk_branch_admin_branch
FOREIGN KEY (branch_id)
REFERENCES master_branches(branch_id)
ON DELETE RESTRICT
ON UPDATE CASCADE;

UPDATE `branch_admin_master` SET `role` = '0' WHERE `role` = 'Branch Admin';

ALTER TABLE `branch_admin_master` MODIFY `role` INT(11) DEFAULT 0;

CREATE TABLE tutor_availability (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tutor_id INT NOT NULL,
  mode ENUM('Online','Offline','Hybrid'),
  availability_start_date DATE,
  availability_end_date DATE,
  day_name ENUM(
    'Monday','Tuesday','Wednesday',
    'Thursday','Friday','Saturday','Sunday'
  ),
  start_time TIME,
  end_time TIME,
  is_enabled TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tutor_id) REFERENCES master_tutors(id) ON DELETE CASCADE
);
ALTER TABLE master_sessions ADD COLUMN session_date DATE AFTER batch_id;
ALTER TABLE master_sessions ADD COLUMN chapter VARCHAR(255) AFTER end_time;
ALTER TABLE master_sessions ADD COLUMN status VARCHAR(50) DEFAULT 'scheduled' AFTER video_id;


ALTER TABLE master_sessions ADD INDEX idx_batch_id (batch_id);

ALTER TABLE master_sessions DROP INDEX uniq_batch_day;

ALTER TABLE master_sessions 
ADD UNIQUE KEY uniq_batch_datetime 
(batch_id, session_date, start_time, end_time);

-- ============================================
-- Add branch_id to master_students
-- ============================================
ALTER TABLE master_students
ADD COLUMN branch_id INT NOT NULL,
ADD CONSTRAINT fk_student_branch
FOREIGN KEY (branch_id)
REFERENCES master_branches(branch_id)
ON DELETE RESTRICT;

-- ============================================
-- Add branch_id to master_tutors
-- ============================================
ALTER TABLE master_tutors
ADD COLUMN branch_id INT NOT NULL,
ADD CONSTRAINT fk_tutor_branch
FOREIGN KEY (branch_id)
REFERENCES master_branches(branch_id)
ON DELETE RESTRICT;

-- ============================================
-- Add branch_id to master_sessions
-- ============================================
ALTER TABLE master_sessions
ADD COLUMN branch_id INT NULL AFTER batch_id,
ADD CONSTRAINT fk_session_branch
FOREIGN KEY (branch_id)
REFERENCES master_branches(branch_id)
ON DELETE SET NULL;


ALTER TABLE master_students
ADD COLUMN branch_id INT NULL AFTER batch_id;

UPDATE master_students
SET branch_id = 1;

ALTER TABLE master_students
MODIFY branch_id INT NOT NULL;

ALTER TABLE master_students
ADD CONSTRAINT fk_student_branch
FOREIGN KEY (branch_id)
REFERENCES master_branches(branch_id)
ON DELETE RESTRICT;

ALTER TABLE branch_admin_master
ADD CONSTRAINT fk_branch_admin_branch
FOREIGN KEY (branch_id)
REFERENCES master_branches(branch_id)
ON DELETE RESTRICT
ON UPDATE CASCADE;


CREATE TABLE otp_verifications (
    id INT PRIMARY KEY AUTO_INCREMENT,

    user_id INT NOT NULL,
    user_type ENUM('student', 'tutor') NOT NULL,

    email_verified TINYINT(1) DEFAULT 0,
    mobile_verified TINYINT(1) DEFAULT 0,

    email_verified_at DATETIME NULL,
    mobile_verified_at DATETIME NULL,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP 
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_user (user_id, user_type)
);

ALTER TABLE `master_students`
ADD COLUMN `razorpay_customer_id` VARCHAR(100) NULL AFTER `is_active`;


ALTER TABLE `payment_logs`
ADD COLUMN `subscription_plan` ENUM('monthly','quarterly','annual') NULL AFTER `batch_id`,
ADD COLUMN `razorpay_subscription_id` VARCHAR(100) NULL AFTER `razorpay_order_id`,
ADD COLUMN `razorpay_customer_id` VARCHAR(100) NULL AFTER `razorpay_subscription_id`,
ADD COLUMN `next_billing_at` DATETIME NULL AFTER `payment_status`;
 
ALTER TABLE `payment_logs`
MODIFY COLUMN `payment_status`
ENUM('pending','paid','failed','cancelled')
DEFAULT 'pending';
 
ALTER TABLE `payment_logs`
ADD UNIQUE KEY `unique_subscription` (`razorpay_subscription_id`);
 
-- Add branch_id column
ALTER TABLE `payment_logs`
ADD COLUMN `branch_id` INT NULL AFTER `batch_id`;
 
-- Add foreign key
ALTER TABLE `payment_logs`
ADD CONSTRAINT `fk_payment_branch`
FOREIGN KEY (`branch_id`)
REFERENCES `master_branches`(`branch_id`)
ON DELETE RESTRICT
ON UPDATE CASCADE;
 
-- Add index (recommended for performance)
ALTER TABLE `payment_logs`
ADD INDEX `idx_branch_id` (`branch_id`);
 
-- ============================================
-- Subscription History
-- ============================================
DROP TABLE IF EXISTS `subscription_history`;
CREATE TABLE `subscription_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` INT NOT NULL,
  `batch_id` INT NOT NULL,
  `razorpay_subscription_id` VARCHAR(100) NOT NULL,
  `razorpay_payment_id` VARCHAR(100) NULL,
  `amount` DECIMAL(10,2) NOT NULL,
  `status` ENUM('charged','failed','cancelled') DEFAULT 'charged',
  `billing_date` DATETIME,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `master_students`(id),
  FOREIGN KEY (`batch_id`) REFERENCES `master_batches`(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 
ALTER TABLE `subscription_history`
ADD UNIQUE KEY `unique_payment_combo`
(`razorpay_subscription_id`, `razorpay_payment_id`);
 
ALTER TABLE `subscription_history`
ADD COLUMN `branch_id` INT NULL AFTER `batch_id`;
 
ALTER TABLE `subscription_history`
ADD CONSTRAINT `fk_history_branch`
FOREIGN KEY (`branch_id`)
REFERENCES `master_branches`(`branch_id`)
ON DELETE RESTRICT
ON UPDATE CASCADE;
 
ALTER TABLE `subscription_history`
ADD INDEX `idx_history_branch` (`branch_id`);
 
-- ============================================
-- Online Session Rooms
-- ============================================
DROP TABLE IF EXISTS `online_session_rooms`;
CREATE TABLE `online_session_rooms` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` INT NOT NULL,
  `channel_name` VARCHAR(255) NOT NULL,
  `tutor_id` INT NOT NULL,
  `status` ENUM('Scheduled','Live','Paused','Ended') DEFAULT 'Scheduled',
  `started_at` DATETIME DEFAULT NULL,
  `ended_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`session_id`) REFERENCES `master_sessions`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tutor_id`) REFERENCES `master_tutors`(`id`) ON DELETE CASCADE
);
 
ALTER TABLE `online_session_rooms`
ADD UNIQUE KEY `uniq_session_live` (`session_id`, `status`);


ALTER TABLE users
  ADD COLUMN full_name VARCHAR(100) DEFAULT NULL,
  ADD COLUMN profile_image VARCHAR(255) DEFAULT NULL;

ALTER TABLE master_batches 
ADD COLUMN selected_days JSON NULL AFTER frequency;

ALTER TABLE master_sessions
MODIFY COLUMN mode ENUM('online','offline','pre_record') 
DEFAULT 'online';

ALTER TABLE master_batches
MODIFY COLUMN mode ENUM('online','offline','pre_record') 
DEFAULT 'online';

ALTER TABLE master_batches
ADD UNIQUE KEY uniq_branch_batch (branch_id, batch_name);

ALTER TABLE master_sessions
ADD UNIQUE KEY uniq_session_time 
(batch_id, session_date, start_time, tutor_id);

ALTER TABLE master_sessions
ADD UNIQUE KEY uniq_tutor_slot
(tutor_id, session_date, start_time);

ALTER TABLE master_sessions
ADD UNIQUE KEY uniq_session 
(batch_id, session_date); 

ALTER TABLE payment_logs 
ADD COLUMN payment_mode VARCHAR(50) NULL;

ALTER TABLE master_batches 
ADD COLUMN is_schedule_active TINYINT DEFAULT 1,
ADD COLUMN schedule_stopped_at DATE NULL,
ADD COLUMN generated_until DATE NULL;

-- ============================================
-- Online Session Logs
-- ============================================
DROP TABLE IF EXISTS `online_session_logs`;
CREATE TABLE `online_session_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` INT NOT NULL,
  `room_id` INT NOT NULL,
  `student_id` INT NULL,
  `tutor_id` INT NULL,
  `join_time` DATETIME DEFAULT NULL,
  `leave_time` DATETIME DEFAULT NULL,
  `duration_seconds` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`session_id`) REFERENCES master_sessions(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`room_id`) REFERENCES online_session_rooms(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`student_id`) REFERENCES master_students(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tutor_id`) REFERENCES master_tutors(`id`) ON DELETE CASCADE
);

ALTER TABLE batch_sessions_attendance 
ADD COLUMN is_finalized TINYINT(1) DEFAULT 0,
ADD COLUMN finalized_by INT NULL,
ADD COLUMN finalized_at DATETIME NULL;


CREATE TABLE contact_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    email VARCHAR(150) NOT NULL,
    location VARCHAR(150) NOT NULL,
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE master_students ADD COLUMN age INT AFTER date_of_birth, ADD COLUMN experience ENUM('Beginner', 'Intermediate', 'Advanced') AFTER age;

CREATE TABLE master_frequency (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100)       -- display value
);

INSERT INTO master_frequency (name) VALUES
('Daily'),
('Weekly 2 classes'),
('Weekly 3 classes'),
('Weekends');

ALTER TABLE master_batches
ADD CONSTRAINT fk_frequency_name
FOREIGN KEY (frequency)
REFERENCES master_frequency(name)
ON DELETE RESTRICT
ON UPDATE CASCADE;

CREATE TABLE master_level (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE
);

ALTER TABLE master_batches 
MODIFY level VARCHAR(100);

INSERT INTO master_level (name) VALUES
('Beginner'),
('Stepper'),
('Mover'),
('Spinner'),
('Rocker'),
('Performer'),
('Shuffler'),
('Dancer'),
('Master'),
('Creator');

ALTER TABLE master_batches
ADD CONSTRAINT fk_level_name
FOREIGN KEY (level)
REFERENCES master_level(name)
ON DELETE RESTRICT
ON UPDATE CASCADE;

ALTER TABLE master_level ENGINE=InnoDB;
ALTER TABLE master_batches ENGINE=InnoDB;
ALTER TABLE online_session_logs 
ADD COLUMN rejoin_count INT DEFAULT 0;

-- Convert engine (required)
ALTER TABLE online_session_logs ENGINE = InnoDB;

-- Indexes
CREATE INDEX idx_logs_session_student 
ON online_session_logs(session_id, student_id);

CREATE INDEX idx_logs_active 
ON online_session_logs(session_id, leave_time);

CREATE INDEX idx_room_session 
ON online_session_rooms(session_id);

ALTER TABLE online_session_rooms
ADD INDEX idx_session_status (session_id, status);

ALTER TABLE `master_students` 
ADD COLUMN `level` INT NULL AFTER `experience`;

ALTER TABLE `master_students`
ADD CONSTRAINT `fk_students_level` 
FOREIGN KEY (`level`) 
REFERENCES `master_level`(`id`) 
ON DELETE SET NULL 
ON UPDATE CASCADE;


CREATE TABLE assessment_ratings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  batch_id INT NOT NULL,
  assessment_id INT NOT NULL,
  section_id INT NOT NULL,
  question_id INT NOT NULL,
  rating DECIMAL(3,1) NOT NULL,
  rated_by INT NOT NULL,           -- tutor id who gave the rating
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES master_students(id) ON DELETE CASCADE,
  FOREIGN KEY (batch_id) REFERENCES master_batches (id) ON DELETE CASCADE,
  FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
  FOREIGN KEY (section_id) REFERENCES assessment_sections(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES assessment_questions(id) ON DELETE CASCADE,
  FOREIGN KEY (rated_by) REFERENCES master_tutors(id) ON DELETE CASCADE
);


ALTER TABLE online_session_rooms
ADD COLUMN resource_id VARCHAR(255),
ADD COLUMN recording_sid VARCHAR(255),
ADD COLUMN recording_status ENUM('none', 'started', 'stopped', 'completed') NOT NULL DEFAULT 'none',
ADD COLUMN recording_uid VARCHAR(50);

ALTER TABLE master_sessions
ADD COLUMN recording_url VARCHAR(1000) DEFAULT NULL
COMMENT 'Final MP4 URL — populated by Agora webhook after upload completes';

ALTER TABLE online_session_rooms
ADD COLUMN recording_url VARCHAR(1000) DEFAULT NULL
COMMENT 'Final MP4 URL — populated by Agora webhook after upload completes';

CREATE TABLE `webhook_logs` (
  `id`           INT AUTO_INCREMENT PRIMARY KEY,
  `source`       ENUM('agora','razorpay') NOT NULL,
  `event_type`   VARCHAR(100)  NOT NULL,          -- e.g. "31", "subscription.charged"
  `channel_name` VARCHAR(255)  DEFAULT NULL,       -- agora cname / null for razorpay
  `reference_id` VARCHAR(255)  DEFAULT NULL,       -- razorpay subscription_id / agora sid
  `payload`      JSON          NOT NULL,           -- full raw body stored as JSON
  `status`       ENUM('received','processed','failed') NOT NULL DEFAULT 'received',
  `error_message`TEXT          DEFAULT NULL,
  `ip_address`   VARCHAR(45)   DEFAULT NULL,
  `created_at`   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_source_event`     (`source`, `event_type`),
  INDEX `idx_channel_name`     (`channel_name`),
  INDEX `idx_reference_id`     (`reference_id`),
  INDEX `idx_created_at`       (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;   

CREATE TABLE student_feedback_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  tutor_id INT NOT NULL,
  batch_id INT NOT NULL,
  rating INT NOT NULL,
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (student_id) REFERENCES master_students(id),
  FOREIGN KEY (tutor_id) REFERENCES master_tutors(id),
  FOREIGN KEY (batch_id) REFERENCES master_batches(id)
) ENGINE=InnoDB;


-- Add the attempt number column
ALTER TABLE assessment_ratings ADD COLUMN attempt_no INT DEFAULT 1;

-- 1. Individual Assessment Summary (Average of questions)

CREATE TABLE `student_assessment_summaries` (

  `id` INT AUTO_INCREMENT PRIMARY KEY,

  `student_id` INT NOT NULL,

  `batch_id` INT NOT NULL,

  `assessment_id` INT NOT NULL,

  `average_rating` DECIMAL(3,2) DEFAULT 0.00, -- e.g., 4.50

  `percentage` DECIMAL(5,2) DEFAULT 0.00,     -- e.g., 90.00%

  `status` ENUM('draft', 'completed') DEFAULT 'draft',

  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY `unique_student_assessment` (`student_id`, `batch_id`, `assessment_id`)

);
 
-- 2. Overall Level Progress (Average of all assessments in a level)

CREATE TABLE `student_level_progress` (

  `id` INT AUTO_INCREMENT PRIMARY KEY,

  `student_id` INT NOT NULL,

  `batch_id` INT NOT NULL,

  `level_name` VARCHAR(100) NOT NULL,

  `total_assessments` INT DEFAULT 0,          -- Total assessments defined for this level

  `completed_assessments` INT DEFAULT 0,      -- How many student has finished

  `pending_assessments` INT DEFAULT 0,        -- How many are left

  `overall_percentage` DECIMAL(5,2) DEFAULT 0.00, -- Average across ALL 10 assessments

  `is_qualified` TINYINT(1) DEFAULT 0,        -- 1 if overall_percentage >= 80%

  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY `unique_student_level` (`student_id`, `batch_id`, `level_name`)

);
 
-- ============================================
-- Student Batch/Level History
-- ============================================
CREATE TABLE `student_batch_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` INT NOT NULL,
  `previous_batch_id` INT DEFAULT NULL,
  `new_batch_id` INT NOT NULL,
  `previous_level` INT DEFAULT NULL,
  `new_level` INT DEFAULT NULL,
  `previous_payment_status` ENUM('Paid','Pending') DEFAULT NULL,
  `new_payment_status` ENUM('Paid','Pending') DEFAULT NULL,
  `change_reason` VARCHAR(255) DEFAULT 'Batch Completion - Level Upgrade',
  `updated_by` INT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_history_student`
    FOREIGN KEY (`student_id`) REFERENCES `master_students`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_history_prev_batch`
    FOREIGN KEY (`previous_batch_id`) REFERENCES `master_batches`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_history_new_batch`
    FOREIGN KEY (`new_batch_id`) REFERENCES `master_batches`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Student Achievements
-- ============================================
CREATE TABLE IF NOT EXISTS `student_achievements` (
  `id`               INT AUTO_INCREMENT PRIMARY KEY,
  `student_id`       INT NOT NULL,
  `batch_id`         INT NOT NULL,
  `achievement_type` ENUM('perfect_attendance') NOT NULL DEFAULT 'perfect_attendance',
  `achieved_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `meta`             JSON DEFAULT NULL COMMENT 'Extra data e.g. { total_sessions: 20, attended: 20 }',
  `is_active`        TINYINT(1) DEFAULT 1,
  `created_at`       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uniq_student_batch_achievement` (`student_id`, `batch_id`, `achievement_type`),
  CONSTRAINT `fk_achievement_student`
    FOREIGN KEY (`student_id`) REFERENCES `master_students`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_achievement_batch`
    FOREIGN KEY (`batch_id`) REFERENCES `master_batches`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE master_level
ADD COLUMN image VARCHAR(500) DEFAULT NULL AFTER name;

-- ============================================
-- batch_releases
-- ============================================
CREATE TABLE IF NOT EXISTS `batch_releases` (
  `id`                  INT AUTO_INCREMENT PRIMARY KEY,
  `student_id`          INT NOT NULL,
  `batch_id`            INT NOT NULL,
  `level_name`          VARCHAR(100) NOT NULL,
  `overall_percentage`  DECIMAL(5,2) DEFAULT 0.00,
  `total_assessments`   INT DEFAULT 0,
  `completed_assessments` INT DEFAULT 0,
  `released_by`         INT NOT NULL               COMMENT 'Tutor ID who triggered the final submission',
  `release_status`      ENUM('released','pending') DEFAULT 'released',
  `released_at`         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `notes`               TEXT DEFAULT NULL,
  UNIQUE KEY `uniq_student_batch_release` (`student_id`, `batch_id`),
  CONSTRAINT `fk_release_student`
    FOREIGN KEY (`student_id`) REFERENCES `master_students`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_release_batch`
    FOREIGN KEY (`batch_id`) REFERENCES `master_batches`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_release_tutor`
    FOREIGN KEY (`released_by`) REFERENCES `master_tutors`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Index for fast lookups
CREATE INDEX idx_release_student   ON batch_releases(student_id);
CREATE INDEX idx_release_batch     ON batch_releases(batch_id);
CREATE INDEX idx_release_level     ON batch_releases(level_name);
CREATE INDEX idx_release_status    ON batch_releases(release_status);