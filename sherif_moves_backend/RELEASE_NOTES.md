# Backend Release Notes - Comprehensive API Suite

**Release Date:** February 25, 2026  
**Version:** 1.0.0  
**Status:** Initial Release

---

## Overview

This release introduces a comprehensive suite of **Backend APIs** across three distinct families:

1. **Admin APIs** - System administrators manage global configurations, batches, assessments, and branch resources
2. **Branch Admin APIs** - Branch administrators manage their own branch-specific resources
3. **Website/Public APIs** - Public endpoints for student registration and batch listings

All protected endpoints use JWT authentication and role-based access control.

### API Families

#### 🔧 Admin APIs (Role ID: 1)
- ✅ Full Batch Management (CRUD across all branches)
- ✅ Assessment Management (Create, edit, delete assessments)
- ✅ Video Library Management (Global content)
- ✅ User & Profile Management
- ✅ Dashboard Analytics
- ✅ Session Management

#### 🏢 Branch Admin APIs (Role ID: 4)
- ✅ Branch-Scoped Batch Management (CRUD - own branch only)
- ✅ Student Management (Create & List - own branch)
- ✅ Session Management (Create & List - own branch)
- ✅ Tutor Management (Create & List - own branch)
- ✅ Video Library Management (CRUD - own branch + view global)
- ✅ Assessment Library (Read-only access to admin assessments)
- ✅ Payment Processing (Razorpay integration)
- ✅ Profile Management (Get & Update own profile)
- ✅ Dashboard Metrics (Branch-specific KPIs)

#### 🌐 Website/Public APIs
- ✅ Public Batch Listing
- ✅ Student Self-Registration
- ✅ Batch Discovery

---

## API Summary

### Endpoint Count by Category

| API Family | Category | Endpoints | Auth |
|-----------|----------|-----------|------|
| **Admin (Role 1)** | Batch Management | 6 | JWT |
| | Assessment Management | 11 | JWT |
| | Video Library | 5 | JWT |
| **Admin Subtotal** | | **22** | **JWT** |
| **Branch Admin (Role 4)** | Authentication & Profile | 3 | JWT/Public |
| | Batch Management | 8 | JWT |
| | Student Management | 5 | JWT |
| | Video Library | 5 | JWT |
| | Assessment Library | 2 (read-only) | JWT |
| | Payments | 5 | JWT |
| | Session Management | 5 | JWT |
| | Tutor Management | 5 | JWT |
| | Dashboard | 1 | JWT |
| **Branch Admin Subtotal** | | **39** | **JWT** |
| **Website/Public** | Batch Listing | 2 | Public |
| | Student Registration | 2 | Public |
| **Website Subtotal** | | **4** | **Public** |
| **Total** | | **65** | |

---



---

## 🔧 Admin APIs (Role ID: 1)

### 📚 Admin Batch Management

#### Create Batch
```
POST /api/admin/batches
```
- **Summary:** Create a new batch (global, for any branch)
- **Auth:** Bearer Token (Admin - Role 1)
- **Payload:**
  ```json
  {
    "branch_id": 1,
    "batch_name": "Morning Bharatanatyam",
    "level": "Beginner",
    "frequency": "Weekly",
    "mode": "offline",
    "start_date": "2026-03-01",
    "end_date": "2026-05-31",
    "start_time": "09:00:00",
    "end_time": "10:30:00",
    "tutor_id": 5,
    "duration": "60 mins",
    "total_sessions": 24,
    "class_limit": 15,
    "fees": 5000.00,
    "description": "Basic steps and theory"
  }
  ```
- **Response:** 201 Created

#### List All Batches
```
GET /api/admin/batches
```
- **Summary:** Get all batches across all branches
- **Auth:** Bearer Token (Admin)
- **Response:** Array of batch objects

#### Get Batch by ID
```
GET /api/admin/batches/{id}
```
- **Summary:** Retrieve a specific batch
- **Auth:** Bearer Token (Admin)
- **Response:** Single batch object

#### Update Batch
```
PUT /api/admin/batches/{id}
```
- **Summary:** Update batch details
- **Auth:** Bearer Token (Admin)
- **Payload:** Partial batch update
- **Response:** 200 OK

#### Delete Batch
```
DELETE /api/admin/batches/{id}
```
- **Summary:** Soft-delete a batch
- **Auth:** Bearer Token (Admin)
- **Response:** 200 OK

#### Get Batch Dropdown List
```
GET /api/admin/batches/list
```
- **Summary:** Get minimal batch list (ID, name, level)
- **Auth:** Bearer Token (Admin)
- **Response:** Array of lightweight batch objects

---

### 📋 Admin Assessment Management

#### Get All Assessments
```
GET /api/admin/assessments
```
- **Summary:** Get all active assessments with sections and questions
- **Auth:** Bearer Token (Admin)
- **Response:** Array of nested assessment objects

#### Create Assessment
```
POST /api/admin/assessments
```
- **Summary:** Create a new assessment
- **Auth:** Bearer Token (Admin)
- **Content-Type:** multipart/form-data
- **Payload:**
  ```json
  {
    "title": "Classical Dance Theory",
    "description": "Final assessment",
    "no_of_questions": 20,
    "level": "Beginner",
    "sections": "[{\"section_name\":\"Posture\",\"is_active\":1,\"questions\":[{\"question_text\":\"What is ideal posture?\",\"is_active\":1}]}]",
    "section_image": "<binary files>"
  }
  ```
- **Response:** 201 Created

#### Get Assessment by ID
```
GET /api/admin/assessments/{id}
```
- **Summary:** Retrieve a specific assessment
- **Auth:** Bearer Token (Admin)
- **Response:** Single assessment object with full structure

#### Update Assessment
```
PUT /api/admin/assessments/{id}
```
- **Summary:** Update assessment details
- **Auth:** Bearer Token (Admin)
- **Content-Type:** multipart/form-data
- **Response:** 200 OK

#### Delete Assessment
```
DELETE /api/admin/assessments/{id}
```
- **Summary:** Delete an assessment
- **Auth:** Bearer Token (Admin)
- **Response:** 200 OK

#### Get Assessment Titles
```
GET /api/admin/assessments/titles
```
- **Summary:** Get distinct assessment titles
- **Auth:** Bearer Token (Admin)
- **Response:** Array of title strings

#### Get Assessment Levels
```
GET /api/admin/assessments/levels
```
- **Summary:** Get distinct assessment levels
- **Auth:** Bearer Token (Admin)
- **Response:** Array of level strings

#### Update Assessment Section
```
PUT /api/admin/assessments/sections/{id}
```
- **Summary:** Update a specific section
- **Auth:** Bearer Token (Admin)
- **Content-Type:** multipart/form-data
- **Response:** 200 OK

#### Delete Assessment Section
```
DELETE /api/admin/assessments/sections/{id}
```
- **Summary:** Delete a section
- **Auth:** Bearer Token (Admin)
- **Response:** 200 OK

#### Update Assessment Question
```
PUT /api/admin/assessments/questions/{id}
```
- **Summary:** Update a specific question
- **Auth:** Bearer Token (Admin)
- **Response:** 200 OK

#### Delete Assessment Question
```
DELETE /api/admin/assessments/questions/{id}
```
- **Summary:** Delete a question
- **Auth:** Bearer Token (Admin)
- **Response:** 200 OK

---

### 🎥 Admin Video Library

#### List All Videos
```
GET /api/admin/video-library
```
- **Summary:** Get all active global videos
- **Auth:** Bearer Token (Admin)
- **Response:** Array of video objects

#### Get Video by ID
```
GET /api/admin/video-library/{id}
```
- **Summary:** Retrieve a specific video
- **Auth:** Bearer Token (Admin)
- **Response:** Single video object

#### Upload Video
```
POST /api/admin/video-library
```
- **Summary:** Upload a global video
- **Auth:** Bearer Token (Admin)
- **Content-Type:** multipart/form-data
- **Payload:**
  ```json
  {
    "video_title": "Introduction to Bharatanatyam",
    "video_url": "https://youtube.com/watch?v=xxxx",
    "description": "Basic steps explanation",
    "duration": "05:30",
    "thumbnail": "<binary file>"
  }
  ```
- **Response:** 201 Created

#### Update Video
```
PUT /api/admin/video-library/{id}
```
- **Summary:** Update video details
- **Auth:** Bearer Token (Admin)
- **Content-Type:** multipart/form-data
- **Response:** 200 OK

#### Delete Video
```
DELETE /api/admin/video-library/{id}
```
- **Summary:** Delete a video
- **Auth:** Bearer Token (Admin)
- **Response:** 200 OK

---

## 🏢 Branch Admin APIs (Role ID: 4)

### 🔐 Authentication & Profile

#### Branch Admin Login
```
POST /api/branches/login
```
- **Summary:** Branch admin login endpoint
- **Auth:** None (public)
- **Payload:**
  ```json
  {
    "email": "admin@branch.com",
    "password": "password123"
  }
  ```
- **Response:** JWT token + branch admin details

#### Get Own Profile
```
GET /api/branches/profile
```
- **Summary:** Retrieve own branch admin profile
- **Auth:** Bearer Token (Branch Admin)
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "id": 1,
      "full_name": "Admin Name",
      "email": "admin@branch.com",
      "branch_id": 5,
      "branch_name": "Downtown Branch",
      "profile_image": "filename.jpg",
      "created_at": "2026-01-15T10:30:00Z"
    }
  }
  ```

#### Update Own Profile
```
PUT /api/branches/profile
```
- **Summary:** Update own profile (name, email, profile image)
- **Auth:** Bearer Token (Branch Admin)
- **Content-Type:** multipart/form-data
- **Payload:**
  ```json
  {
    "full_name": "Updated Name",
    "email": "newemail@branch.com",
    "profile_image": "<binary file>"
  }
  ```
- **Response:** 200 OK - Profile updated successfully

---

### 📚 Batch Management

#### Create Batch
```
POST /api/branches/batches
```
- **Summary:** Create a new batch for the branch
- **Auth:** Bearer Token (Branch Admin)
- **Payload:**
  ```json
  {
    "batch_name": "Batch A1",
    "level": "Beginner",
    "frequency": "Weekly",
    "mode": "Online",
    "start_date": "2026-03-01",
    "end_date": "2026-05-31",
    "start_time": "10:00",
    "end_time": "11:00",
    "tutor_id": 5,
    "duration": 60,
    "total_sessions": 12,
    "class_limit": 30,
    "fees": 5000,
    "description": "Batch description"
  }
  ```
- **Response:** 201 Created - `{ "id": batch_id }`

#### List All Batches
```
GET /api/branches/batches
```
- **Summary:** Get all batches for the branch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of batch objects with branch details

#### Get Batch by ID
```
GET /api/branches/batches/{id}
```
- **Summary:** Retrieve a specific batch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Single batch object with details

#### Update Batch
```
PUT /api/branches/batches/{id}
```
- **Summary:** Update batch details
- **Auth:** Bearer Token (Branch Admin)
- **Payload:** Partial batch update (all fields optional)
- **Response:** 200 OK

#### Delete Batch
```
DELETE /api/branches/batches/{id}
```
- **Summary:** Soft-delete a batch (sets is_active=0)
- **Auth:** Bearer Token (Branch Admin)
- **Response:** 200 OK

#### List Students in Batch
```
GET /api/branches/batches/{id}/students
```
- **Summary:** Get all students enrolled in a batch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of student objects

#### Get Batch Dropdown
```
GET /api/branches/batches/dropdown
```
- **Summary:** Get lightweight batch list for dropdowns
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of `{ id, branch_id, batch_name, level }`

#### Get Available Students for Batch
```
GET /api/branches/batches/available-students?excludeBatchId={batchId}
```
- **Summary:** Get students available for enrollment (not in specified batch)
- **Auth:** Bearer Token (Branch Admin)
- **Query Params:** `excludeBatchId` (optional)
- **Response:** Array of student objects from the branch

---

### 👥 Student Management

#### Create Student
```
POST /api/branches/students
```
- **Summary:** Create a new student in the branch
- **Auth:** Bearer Token (Branch Admin)
- **Payload:**
  ```json
  {
    "student_name": "John Doe",
    "gender": "M",
    "mobile_no": "9876543210",
    "email": "john@example.com",
    "batch_id": 5,
    "payment_status": "pending",
    "parental_number": "9876543211",
    "address": "123 Main St",
    "date_of_birth": "2005-01-15",
    "how_did_you_find_us": "Website"
  }
  ```
- **Response:** 201 Created - Student created with auto-generated credentials sent to email

#### List Students
```
GET /api/branches/students
```
- **Summary:** Get all students in the branch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of student objects with batch & branch details

#### Get Student by ID
```
GET /api/branches/students/{id}
```
- **Summary:** Retrieve a specific student
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Single student object

#### Update Student
```
PUT /api/branches/students/{id}
```
- **Summary:** Update student details
- **Auth:** Bearer Token (Branch Admin)
- **Payload:** Partial update
- **Response:** 200 OK

#### Delete Student
```
DELETE /api/branches/students/{id}
```
- **Summary:** Soft-delete a student
- **Auth:** Bearer Token (Branch Admin)
- **Response:** 200 OK

---

### 🎥 Video Library

#### List All Videos (Branch)
```
GET /api/branches/video-library
```
- **Summary:** Get all videos in the branch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of video objects

#### Get Admin Video Library (Global)
```
GET /api/branches/video-library/admin
```
- **Summary:** Get videos uploaded by system admin (master_upload_videos)
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of global admin videos

#### Get Video by ID
```
GET /api/branches/video-library/{id}
```
- **Summary:** Retrieve a specific video
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Single video object

#### Upload Video
```
POST /api/branches/video-library
```
- **Summary:** Upload a new video for the branch
- **Auth:** Bearer Token (Branch Admin)
- **Content-Type:** multipart/form-data
- **Payload:**
  ```json
  {
    "video_title": "Introduction to Module 1",
    "video_url": "https://example.com/video.mp4",
    "description": "Introductory concepts",
    "duration": 1800,
    "thumbnail": "<binary file>"
  }
  ```
- **Response:** 201 Created - `{ "id": video_id }`

#### Update Video
```
PUT /api/branches/video-library/{id}
```
- **Summary:** Update video details or thumbnail
- **Auth:** Bearer Token (Branch Admin)
- **Content-Type:** multipart/form-data
- **Payload:** Partial update
- **Response:** 200 OK

#### Delete Video
```
DELETE /api/branches/video-library/{id}
```
- **Summary:** Soft-delete a video
- **Auth:** Bearer Token (Branch Admin)
- **Response:** 200 OK

---

### 📋 Assessment Library (Read-Only)

#### List All Admin Assessments
```
GET /api/branches/assessments
```
- **Summary:** Get assessments created by system admin
- **Auth:** Bearer Token (Branch Admin)
- **Description:** Returns nested structure with sections and questions
- **Response:** 
  ```json
  {
    "success": true,
    "data": [
      {
        "assessment_id": 1,
        "title": "Module 1 Assessment",
        "level": "Beginner",
        "description": "Assessment description",
        "no_of_questions": 20,
        "is_active": 1,
        "sections": [
          {
            "section_id": 1,
            "section_name": "Section 1",
            "section_image": null,
            "section_active": 1,
            "questions": [
              {
                "question_id": 1,
                "question_text": "What is...",
                "question_active": 1
              }
            ]
          }
        ]
      }
    ]
  }
  ```

#### Get Assessment by ID
```
GET /api/branches/assessments/{id}
```
- **Summary:** Retrieve a specific assessment with full details
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Single assessment object (nested structure)

---

### 💳 Payments & Transactions

#### Create Payment Order
```
POST /api/branches/payments/create-order
```
- **Summary:** Create Razorpay payment order for student enrollment
- **Auth:** Bearer Token (Branch Admin)
- **Payload:**
  ```json
  {
    "student_id": 10,
    "batch_id": 5
  }
  ```
- **Response:** 
  ```json
  {
    "success": true,
    "order": { /* Razorpay order object */ },
    "price": 5000
  }
  ```
- **Note:** Student and batch must belong to the branch

#### Verify Payment
```
POST /api/branches/payments/verify-payment
```
- **Summary:** Verify Razorpay payment signature
- **Auth:** Bearer Token (Branch Admin)
- **Payload:**
  ```json
  {
    "razorpay_order_id": "order_xxx",
    "razorpay_payment_id": "pay_xxx",
    "razorpay_signature": "sig_xxx",
    "razorpay_response": { /* response object */ }
  }
  ```
- **Response:** 200 OK if signature matches

#### List Payment Logs
```
GET /api/branches/payments
```
- **Summary:** Get all payment logs for branch students
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of payment log objects (student, batch, amount, status)

#### Get Payment by ID
```
GET /api/branches/payments/{id}
```
- **Summary:** Retrieve a specific payment log
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Single payment log object

#### Get Student Payment History
```
GET /api/branches/payments/student/{studentId}
```
- **Summary:** Get all payments for a specific student
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of payment logs for the student

---

### 🎓 Session Management

#### Create Session
```
POST /api/branches/sessions
```
- **Summary:** Create a class session
- **Auth:** Bearer Token (Branch Admin)
- **Payload:**
  ```json
  {
    "batch_id": 5,
    "session_date": "2026-03-10",
    "day_of_week": "Monday",
    "start_time": "10:00",
    "end_time": "11:00",
    "chapter": "Chapter 1",
    "mode": "Online",
    "tutor_id": 3,
    "video_id": 2
  }
  ```
- **Response:** 201 Created

#### List Sessions
```
GET /api/branches/sessions
```
- **Summary:** Get all sessions for the branch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of session objects

#### Get Session by ID
```
GET /api/branches/sessions/{id}
```
- **Response:** Single session object

#### Update Session
```
PUT /api/branches/sessions/{id}
```
- **Response:** 200 OK

#### Delete Session
```
DELETE /api/branches/sessions/{id}
```
- **Response:** 200 OK

---

### 👨‍🏫 Tutor Management

#### Create Tutor
```
POST /api/branches/tutors
```
- **Summary:** Create a tutor for the branch
- **Auth:** Bearer Token (Branch Admin)
- **Payload:**
  ```json
  {
    "tutor_name": "Jane Smith",
    "email": "jane@example.com",
    "contact_number": "9876543210"
  }
  ```
- **Response:** 201 Created - Auto-generated credentials sent to email

#### List Tutors
```
GET /api/branches/tutors
```
- **Summary:** Get all tutors in the branch
- **Auth:** Bearer Token (Branch Admin)
- **Response:** Array of tutor objects

#### Get Tutor by ID
```
GET /api/branches/tutors/{id}
```
- **Response:** Single tutor object

#### Update Tutor
```
PUT /api/branches/tutors/{id}
```
- **Response:** 200 OK

#### Delete Tutor
```
DELETE /api/branches/tutors/{id}
```
- **Response:** 200 OK

---

### 📊 Dashboard & Analytics

#### Get Dashboard Stats
```
GET /api/branches/dashboard/stats
```
- **Summary:** Get KPI metrics for the branch
- **Auth:** Bearer Token (Branch Admin)
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "total_students": 150,
      "total_batches": 5,
      "total_tutors": 8,
      "active_sessions": 3,
      "monthly_revenue": 75000,
      "enrollment_rate": 85
    }
  }
  ```

---

## 🌐 Website/Public APIs

These endpoints are public-facing and allow potential students to discover and register for batches. No authentication required.

### 🎓 Website Batch Listing

#### Get All Batches
```
GET /api/website/batches
```
- **Summary:** Get all active batches publicly
- **Auth:** None (public)
- **Query Parameters:**
  - `mode` (optional): Filter by mode - `online` or `offline`
- **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "batch_name": "Morning Bharatanatyam",
        "level": "Beginner",
        "mode": "offline",
        "start_date": "2026-03-01",
        "end_date": "2026-05-31",
        "fees": 5000,
        "branch_name": "Downtown Branch",
        "class_limit": 15
      }
    ]
  }
  ```

#### Get Batch by ID
```
GET /api/website/batches/{id}
```
- **Summary:** Get detailed batch information
- **Auth:** None (public)
- **Response:** Single batch object with full details

---

### 👤 Website Student Registration

#### Register Student
```
POST /api/website/students
```
- **Summary:** Self-register as a student via website
- **Auth:** None (public)
- **Payload:**
  ```json
  {
    "student_name": "John Doe",
    "gender": "Male",
    "mobile_no": "9876543210",
    "email": "john@example.com",
    "batch_id": 1,
    "branch_id": 1,
    "payment_status": "Pending",
    "parental_number": "9876543211",
    "address": "123 Main Street",
    "how_did_you_find_us": "Google Search/Maps",
    "date_of_birth": "2005-01-15"
  }
  ```
- **Response:** 201 Created - Confirmation email sent

#### Get Student by ID
```
GET /api/website/students/{id}
```
- **Summary:** Retrieve student registration details
- **Auth:** None (public)
- **Response:** Single student object

---

---

## Security & Authorization

### Authentication

#### Admin APIs (Role ID: 1)
- All protected endpoints require JWT Bearer token via `/api/auth/login`
- Token in `Authorization` header: `Bearer <token>`

#### Branch Admin APIs (Role ID: 4)
- All protected endpoints require JWT Bearer token via `/api/branches/login`
- Token in `Authorization` header: `Bearer <token>`

#### Website/Public APIs
- Most endpoints are public (no token required)
- Some future endpoints may require token for enrolled students

### Authorization & Role Hierarchy

| Role | ID | Permissions | Endpoints |
|------|----|-----------  |-----------|
| Super Admin | 1 | Manage all resources globally | `/api/admin/*` |
| Branch Admin | 4 | Manage own branch only | `/api/branches/*` |
| Public | None | View batches, register students | `/api/website/*` |

### Branch Scope Enforcement

- **Admin (Role 1):** Can access any branch's resources
- **Branch Admin (Role 4):** Automatic filtering by their assigned branch
  - Students visible only from their branch
  - Batches visible only from their branch
  - Sessions visible only from their branch
  - Tutors visible only from their branch
  - Payments visible only for their branch's students
  - Automatic branch_id enforcement on creation

### Data Isolation

---

## Response Format

All backend APIs follow a consistent response format across all three API families.

### Success (2xx)

### Success (2xx)
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

### Error (4xx, 5xx)
```json
{
  "success": false,
  "data": null,
  "message": "Error description"
}
```

### Common Status Codes
- `200 OK` - Successful GET/PUT/DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Missing/invalid fields
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## File Upload Specifications

### Video Thumbnail Upload
- **Field:** `thumbnail` (multipart/form-data)
- **Max Size:** No explicit limit (configurable via multer)
- **Formats:** Any image format supported by the browser
- **Storage:** `/uploads/` directory

### Profile Image Upload
- **Field:** `profile_image` (multipart/form-data)
- **Max Size:** No explicit limit
- **Formats:** Any image format
- **Storage:** `/uploads/` directory

---

## Database Tables (Key)

| Table Name | Purpose | Scope |
|-----------|---------|-------|
| `users` | Super admin users | Global |
| `branch_admins` | Branch admin accounts | Per-Branch |
| `roles` | Role definitions (Admin=1, Branch Admin=4) | Global |
| `master_branches` | Branch information | Global |
| `master_batches` | Batch definitions | Per-Branch |
| `master_students` | Student records | Per-Branch |
| `master_sessions` | Class sessions | Per-Branch |
| `master_tutors` | Tutor information | Per-Branch |
| `master_video_library` | Branch-specific videos | Per-Branch |
| `master_upload_videos` | Global admin videos | Global |
| `assessments` | Assessment definitions | Global |
| `assessment_sections` | Assessment sections | Global |
| `assessment_questions` | Assessment questions | Global |
| `payment_logs` | Payment transaction logs | Per-Branch |

---

## Key Implementation Details

### Admin API Features
- **Global Scope:** Admins can manage resources across all branches
- **Full Control:** Create, update, delete assessments, batches, and videos
- **Centralized Content:** Upload global videos and assessments for all branch admins to use
- **System Admin:** Dashboard showing aggregate metrics across all branches

### Branch Admin API Features
- **Isolated Scope:** Branch admins only see/manage their assigned branch
- **CRUD Operations:** Full control over their branch resources (batches, students, tutors, sessions)
- **Read-Only Content:** Can view admin-created assessments and global videos but cannot modify
- **Payment Integration:** Process student payments via Razorpay
- **Branch Metrics:** Dashboard showing KPIs only for their branch

### Website/Public API Features
- **No Authentication:** Public endpoints for student discovery
- **Batch Discovery:** Filter batches by mode (online/offline)
- **Self-Registration:** Students can register directly without admin
- **Email Notifications:** Confirmation emails sent upon registration
- **Lead Generation:** Captures potential student information

### Video Library Architecture
- **Two-Table System:** 
  - `master_upload_videos` - Global admin content (all admins upload here)
  - `master_video_library` - Branch-specific content (branch admins upload here)
- **Access Control:**
  - Branch admins can view both tables
  - Can upload only to their branch table
  - Helps organize global training content vs local requirements

### Assessment System
- **Admin Creates → Branch Admin Consumes:**
  - Admins create assessments with sections and questions
  - Branch admins get read-only access to all admin-created assessments
  - Full nesting: Assessment → Sections → Questions
  - Prevents duplicate assessment creation across branches

### Batch-Student Relationships
- Each batch belongs to exactly one branch
- Students can only be assigned to batches in their branch
- Available students endpoint filters out already-enrolled students
- Prevents cross-branch student assignment

---

## Future Enhancements

### Admin Features
- [ ] Branch-level analytics dashboard
- [ ] User management (create/edit/delete branch admins)
- [ ] Role customization and permissions
- [ ] Bulk batch import via CSV
- [ ] Assessment template library
- [ ] Auto-backup and disaster recovery

### Branch Admin Features
- [ ] Attendance tracking per session
- [ ] Student assignment to multiple batches
- [ ] Tutor workload visualization
- [ ] Batch completion reports
- [ ] Automated reminder emails
- [ ] Refund management
- [ ] Advance booking analytics

### Website/Public Features
- [ ] Batch rating and reviews
- [ ] Online payment integration on website
- [ ] Waitlist management
- [ ] Email verification for registrations
- [ ] Multi-language support
- [ ] Mobile app endpoints

### System-Wide Features
- [ ] Webhook support for async operations
- [ ] Real-time notifications (WebSockets)
- [ ] Analytics export (PDF/Excel)
- [ ] API rate limiting
- [ ] Advanced search and filtering
- [ ] Audit logging for compliance
- [ ] Role-based feature flags

---

## Support & Documentation

- **API Docs:** http://localhost:5000/api-docs (Swagger UI)
- **Base URL:** http://localhost:5000/api
- **Authentication:** JWT Bearer tokens
- **Rate Limiting:** To be implemented
- **Issues:** Track via git issues
- **Development:** Node.js + Express.js
- **Database:** MySQL
- **Payment Gateway:** Razorpay

---

## Migration Guide

### From Previous Version
This is the initial release. Setup instructions:

1. **Database Setup**
   ```sql
   -- Run migrations from db/sherif_moves.sql
   ```

2. **Environment Configuration**
   ```
   RAZORPAY_TESTKEY_ID=your_test_key_id
   RAZORPAY_TESTKEY_SECRET=your_test_key_secret
   JWT_SECRET=your_secret_key
   ```

3. **Start Server**
   ```bash
   npm start
   ```

4. **Access Swagger**
   - Navigate to http://localhost:5000/api-docs

---

## Testing

### Admin API Test Cases
- [ ] Create/read/update/delete batches across branches
- [ ] Create assessments with sections and questions
- [ ] Upload and manage global videos
- [ ] View system-wide dashboard

### Branch Admin API Test Cases
- [ ] Can only see own branch data
- [ ] Cannot create batches for other branches
- [ ] Can create students in own branch
- [ ] Cannot access other branch student data
- [ ] Can process payments for own students
- [ ] Cannot modify assessments

### Website API Test Cases
- [ ] Public batch listing works
- [ ] Batch filtering by mode works
- [ ] Student registration without auth
- [ ] Email confirmation sent
- [ ] Duplicate student prevention

---

## Deployment Notes

- **Environment:** Production-ready
- **Database:** Requires MySQL 5.7+
- **Node.js:** v14+ required
- **Dependencies:** See package.json
- **File Uploads:** Configure `/uploads` directory with proper permissions
- **Email:** Requires SMTP configuration
- **Payment:** Razorpay test/live keys required

---

**Last Updated:** February 25, 2026  
**API Version:** v1.0  
**Backend Stack:** Node.js + Express + MySQL  
**Maintained By:** Development Team
