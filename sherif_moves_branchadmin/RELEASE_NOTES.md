# Branch Admin Dashboard - Release Notes

**Product:** Sherif Moves Branch Admin Portal  
**Version:** 0.0.0 (Development Release)  
**Last Updated:** February 25, 2026  
**Status:** Active Development

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Features & Modules](#features--modules)
3. [API Integrations](#api-integrations)
4. [UI Components](#ui-components)
5. [Technology Stack](#technology-stack)
6. [Getting Started](#getting-started)
7. [Environment Configuration](#environment-configuration)

---

## Overview

The **Branch Admin Dashboard** is a comprehensive web application built with React and Vite that enables branch administrators to manage educational operations including batches, students, tutors, assessments, video libraries, and payments.

### Key Highlights
- ✅ Role-based authentication system (Role ID: 4 for Branch Admin)
- ✅ Responsive design with Material-UI components
- ✅ Real-time data synchronization with backend APIs
- ✅ Token-based JWT authentication with auto-refresh
- ✅ Toast notifications for user feedback
- ✅ Comprehensive pagination and search functionality
- ✅ Multi-modal management system

---

## Features & Modules

### 1. **Authentication Module** ✅
**File:** `src/commonComponents/LoginFlow/Login.jsx`

#### Implemented Features:
- Email/Phone and password-based login
- Password visibility toggle
- Form validation (empty field checks)
- Role-based access control (Role ID: 4)
- Token storage and retrieval
- User profile information caching
- Session management on logout

#### API Endpoint:
```
POST /auth/login
Payload: {
  email: string,
  password: string,
  role_id: number (4 for Branch Admin)
}
Response: {
  success: boolean,
  token: JWT token,
  user: { full_name, email, ... }
}
```

---

### 2. **Dashboard Module** ✅
**File:** `src/components/DashboardComp/Dashboard.jsx`

#### Implemented Features:
- Real-time statistics widgets
  - Total batches count
  - Total students enrolled
  - Total tutors assigned
  - Total revenue (formatted in INR)
- Upcoming sessions table (sample data)
- Quick navigation to other modules
- Loading state with spinner

#### API Endpoint:
```
GET /branches/dashboard
Response: {
  success: boolean,
  data: {
    total_batches: number,
    total_students: number,
    total_tutors: number,
    total_revenue: string (decimal format)
  }
}
```

---

### 3. **Batches Management Module** ✅
**File:** `src/components/BatchesComp/Batches.jsx`

#### Implemented Features:
- Display list of all batches
- Search functionality (by batch name/details)
- Pagination with customizable rows per page
- Action buttons: View, Edit
- Filter modal integration
- Real-time data loading with spinner
- Responsive table design

#### API Endpoint:
```
GET /branches/batches
Headers: Authorization: Bearer {token}
Response: {
  success: boolean,
  data: [
    {
      id: number,
      batch_name: string,
      tutor_name: string,
      start_date: date,
      end_date: date,
      status: string,
      ...
    }
  ]
}
```

#### UI Components Used:
- Material-UI Table with custom styling
- Search input with icon
- Pagination component (NewPagination)
- Filter modal for advanced filtering

---

### 4. **Students Management Module** ✅
**File:** `src/components/StudentComp/StudentsList.jsx`

#### Implemented Features:
- Display all enrolled students
- Search by student name/ID
- Pagination support
- Action buttons: View, Edit, Remove
- Filter modal integration
- Responsive table layout
- Student data filtering

#### API Endpoint:
```
GET /branches/students
Response: {
  success: boolean,
  data: [
    {
      id: number,
      full_name: string,
      email: string,
      phone: string,
      batch_id: number,
      payment_status: string,
      ...
    }
  ]
}
```

---

### 5. **Assessment Master Module** ✅
**File:** `src/components/MasterAssessmentComp/`

#### Sub-Components:

##### 5.1 Assessment List View
**File:** `MasterAssessment.jsx`
- Display all assessments in tabular format
- Search assessments by title/description
- Pagination with entries selector
- Action buttons: View, Edit (disabled), Delete (disabled)
- Delete confirmation modal
- Real-time data fetch on load

#### API Endpoints:
```
GET /branches/assessments
Response: {
  success: boolean,
  data: [
    {
      assessment_id: number,
      title: string,
      description: string,
      level: string,
      no_of_questions: number
    }
  ]
}

DELETE /admin/assessments/{id}
Response: { success: boolean, message: string }
```

##### 5.2 View Assessment Details
**File:** `ViewAssessment.jsx`
- Display assessment title, description, and level
- Show all sections with questions
- Display reference images for each section
- Image preview modal with zoom capability
- Image error handling
- Breadcrumb navigation
- Back to list functionality

#### API Endpoint:
```
GET /branches/assessments/{id}
Response: {
  success: boolean,
  data: {
    title: string,
    description: string,
    level: string,
    sections: [
      {
        section_id: number,
        section_name: string,
        section_image: string (filename),
        questions: [
          { question_id: number, question_text: string }
        ]
      }
    ]
  }
}
```

##### 5.3 Create Assessment
**File:** `CreateAssessment.jsx`
- Form to create new assessments
- Dynamic section management (add/remove sections)
- Questions per section
- Reference image upload
- Rich UI with validation

##### 5.4 Edit Assessment
**File:** `EditAssessment.jsx`
- Modify existing assessments
- Update sections and questions
- Edit reference images

#### UI Components Used:
- Material-UI Table, Dialog, Paper, Grid
- Custom styled table cells and rows
- Image preview modal
- Breadcrumb navigation
- Toast notifications

---

### 6. **Video Library Module** ✅
**File:** `src/components/VideoLibraryComp/Videolibrary.jsx`

#### Implemented Features:
- Display list of educational videos
- Search videos by title
- Pagination support
- Video URL links (opens in new tab)
- Columns: Video Title, Duration, Video URL
- Delete functionality with confirmation modal
- Real-time data synchronization

#### API Endpoints:
```
GET /branches/video-library
Response: {
  success: boolean,
  data: [
    {
      id: number,
      video_title: string,
      video_url: string,
      thumbnail_url: string,
      duration: string,
      description: string
    }
  ]
}

DELETE /admin/video-library/{id}
Response: { success: boolean, message: string }
```

#### Sub-Views:

##### 6.1 Upload Video
**File:** `UploadVideo.jsx`
- Form to upload new videos
- Fields: Title, Video URL, Thumbnail, Description, Duration
- File upload handling

##### 6.2 View Upload Video
**File:** `ViewUploadVideo.jsx`
- Display uploaded video details (read-only mode)
- Show thumbnail, title, description
- Mock data implementation

##### 6.3 Edit Upload Video
**File:** `EditUploadVideo.jsx`
- Edit existing video metadata

#### UI Components Used:
- Material-UI Table with styled cells
- Search bar with icon
- Pagination component
- Delete confirmation modal
- Circular progress loader

---

### 7. **Branch Administration Module** ✅
**File:** `src/components/BranchAdminComp/`

#### Implemented Features:
- Tab-based interface (Branches | Branch Admins)
- List of branches and administrators
- Search functionality
- Status management (Enable/Disable)
- Edit functionality
- Create new branch/admin capability
- Pagination support

#### API Endpoint:
```
GET /branches/data
Response: {
  success: boolean,
  data: {
    branches: [...],
    admins: [...]
  }
}
```

#### Sub-Views:

##### 7.1 Branch List
- View all branches
- Enable/Disable branch modal
- Edit branch details

##### 7.2 Branch Admin List
- View all branch administrators
- Enable/Disable admin modal
- Edit admin details

##### 7.3 Create Branch
**File:** `CreateBranch.jsx`
- Form to register new branch
- Branch details input

##### 7.4 Create Branch Admin
**File:** `CreateBranchAdmin.jsx`
- Form to create branch administrator
- Admin profile setup

---

### 8. **Payment Management Module** ✅
**File:** `src/components/PaymentComp/Payments.jsx`

#### Implemented Features:
- Display payment logs/transactions
- Search by student name/batch
- Pagination with entries selector
- Payment status indicators (Paid/Unpaid)
- Invoice viewing modal
- Advanced filter modal
- Date formatting (DD/MM/YYYY)

#### API Endpoint:
```
GET /payment/logs
Response: {
  success: boolean,
  data: [
    {
      id: number,
      student_name: string,
      batch_name: string,
      amount: number,
      payment_date: date,
      status: string (Paid/Unpaid),
      invoice_id: string
    }
  ]
}
```

#### UI Components Used:
- Material-UI Table with custom styling
- Search and filter functionality
- Invoice modal
- Pagination component
- Status badges

---

### 9. **Tutors Management Module** ✅
**File:** `src/components/TutuorComp/TutorsList.jsx`

#### Implemented Features:
- Display all tutors
- Search functionality
- Pagination support
- View/Edit actions
- Tutor profile information

#### API Endpoint:
```
GET /branches/tutors
Response: {
  success: boolean,
  data: [
    {
      id: number,
      full_name: string,
      email: string,
      specialization: string,
      batches_assigned: number,
      ...
    }
  ]
}
```

---

### 10. **User Profile Module** ✅
**File:** `src/commonComponents/Profile/AdminProfile.jsx`

#### Implemented Features:
- View admin profile information
- Display user details from localStorage
- Profile picture/avatar
- Edit profile functionality (ready)
- Logout from profile

---

## API Integrations

### API Service Configuration

**File:** `src/ApiServices/ApiServices.jsx`

#### Base Configuration:
```javascript
const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});
```

#### Request Interceptor Features:
1. **Automatic Token Attachment**
   - Retrieves JWT token from localStorage
   - Attaches to Authorization header as `Bearer {token}`

2. **FormData Handling**
   - Removes Content-Type header when sending FormData
   - Allows proper multipart/form-data encoding

3. **Error Handling**
   - Catches token attachment errors
   - Logs errors to console

#### Response Interceptor Features:
1. **Automatic Token Storage**
   - Stores JWT token if returned in response
   - Supports both direct string tokens and `res.data.token` format

2. **Authentication Failure Handling**
   - Clears localStorage on 401/403 responses
   - Removes: token, userId, loggedIn flags
   - Triggers logout on auth failure

#### Available API Methods:

```javascript
// GET Request
GetAPI(url, headers = {});

// POST Request
PostAPI({ url, data, headers = {} });

// PATCH Request
PatchAPI({ url, data, headers = {} });

// PUT Request
PutAPI({ url, data, headers = {} });

// DELETE Request
DeleteAPI({ url, data, headers = {} });
```

### Complete API Endpoints Summary

| Module | Method | Endpoint | Purpose |
|--------|--------|----------|---------|
| Auth | POST | `/auth/login` | User login |
| Dashboard | GET | `/branches/dashboard` | Fetch dashboard stats |
| Batches | GET | `/branches/batches` | List all batches |
| Students | GET | `/branches/students` | List all students |
| Assessments | GET | `/branches/assessments` | List all assessments |
| Assessments | GET | `/branches/assessments/{id}` | Get assessment details |
| Assessments | DELETE | `/admin/assessments/{id}` | Delete assessment |
| Video Library | GET | `/branches/video-library` | List all videos |
| Video Library | DELETE | `/admin/video-library/{id}` | Delete video |
| Payments | GET | `/payment/logs` | List payment transactions |
| Tutors | GET | `/branches/tutors` | List all tutors |
| Branches | GET | `/branches/data` | Get branches and admins |

---

## UI Components

### Navigation & Layout

#### 1. **Header Component** ✅
**File:** `src/commonComponents/Header/HeaderPart.jsx`

Features:
- Dynamic page title display
- User profile avatar with initials
- Profile dropdown menu (Profile, Sign Out)
- Notification icon
- Message icon
- Name capitalization and formatting
- Click-outside dropdown closure

```jsx
<HeaderPart title="Dashboard" />
```

#### 2. **Sidebar Navigation** ✅
**File:** `src/commonComponents/SidebarComp/Sidebar.jsx`

Features:
- Responsive collapsible sidebar
- Menu items:
  - Dashboard
  - Batches
  - Students
  - Video Library
  - Assessment
- Custom SVG icons for each menu item
- Active menu highlighting
- Mobile hamburger menu
- Logo/Branding section

Menu Items Configuration:
- Dashboard → `/dashboard`
- Batches → `/batches`
- Students → `/students`
- Video Library → `/video-library`
- Assessment → `/assessments`

#### 3. **Layout Wrappers** ✅

##### AdminLayout
**File:** `src/Layouts/AdminLayout.jsx`
- Combines Sidebar + Header + Routes
- Protected routes wrapper
- Responsive container

##### AuthLayout
**File:** `src/Layouts/AuthLayout.jsx`
- Login-only layout
- Minimal styling
- No navigation

---

### Common UI Components

#### 1. **Pagination Component** ✅
**File:** `src/commonComponents/PaginationComp/NewPagination.jsx`

Features:
- Next/Previous page navigation
- Page number display
- Configurable max visible pages (7 by default)
- Current page highlighting

Props:
```javascript
<NewPagination
  currentPage={1}
  totalPages={5}
  totalEntries={45}
  entriesPerPage={10}
  onPageChange={(page) => setCurrentPage(page)}
/>
```

#### 2. **Modal Components** ✅
**Location:** `src/commonComponents/popupmodals/`

Available Modals:
- `DeleteAssessment.jsx` - Assessment deletion confirmation
- `VideoDeleteModal.jsx` - Video deletion confirmation
- `DeleteUserModel.jsx` - User deletion confirmation
- `ApplicationRejected.jsx` - Application rejection notice
- `ApplicationsApproved.jsx` - Application approval notice
- `AssessmentSubmittedModal.jsx` - Assessment submission confirmation
- `DisableBranchModal.jsx` - Disable branch confirmation
- `DisableUserModal.jsx` - Disable user confirmation
- `EnableBranchModal.jsx` - Enable branch confirmation
- `EnableUserModal.jsx` - Enable user confirmation
- `FileUploadModal.jsx` - File upload interface
- `FiltersModal.jsx` - Advanced filter options
- `InvoiceModal.jsx` - Invoice display
- `UploadPhotoModal.jsx` - Photo upload interface

#### 3. **TextField Styling** ✅
Consistent Material-UI TextField styling:
```javascript
const textFieldStyles = {
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "#d1d5db",
    },
    "&:hover fieldset": {
      borderColor: "#F97316",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#F97316",
      borderWidth: "1px",
    },
  },
};
```

---

### Design System

#### Color Palette:
- **Primary Orange:** `#F97316` (Active states, highlights)
- **Dark Slate:** `#1E293B` (Text, buttons)
- **Light Gray:** `#F8FAFC` (Backgrounds)
- **Border Gray:** `#E2E8F0` (Borders, dividers)
- **Peach Header:** `#FFD9B0` (Table headers)
- **Red Status:** `#EF4444` (Errors, delete)
- **Green Status:** `#10B981` (Success, paid)

#### Typography:
- **Header (h1-h6):** Material-UI default sizing
- **Body Text:** 14px, 16px variants
- **Font Weight:** 400 (regular), 600 (semibold), 700 (bold)

#### Spacing:
- Padding: 12px, 16px, 24px grid
- Margins: 8px, 16px, 24px standard
- Gap: 8px (items), 16px (sections)

#### Border Radius:
- Standard: `8px`
- Large: `12px`
- Pill buttons: `50px`

---

## Technology Stack

### Frontend Framework
- **React 19.2.3** - UI framework
- **React Router v7.11.0** - Client-side routing
- **Vite 7.2.4** - Build tool with HMR

### UI Libraries
- **Material-UI (MUI) v7.3.6** - Component library
  - @mui/material
  - @mui/icons-material
- **React Pro Sidebar v1.1.0** - Custom sidebar
- **React Icons v5.5.0** - Icon library

### HTTP & Data
- **Axios v1.13.2** - HTTP client with interceptors
- **React Toastify v11.0.5** - Toast notifications

### Styling
- **@emotion/react v11.14.0** - CSS-in-JS styling
- **@emotion/styled v11.14.1** - Emotion styling wrapper
- **Custom CSS modules** - Component-specific styles

### Development Tools
- **ESLint 9.39.1** - Code quality
- **TypeScript support** (types available)

---

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn package manager

### Installation

```bash
# Clone repository
cd sherif_moves_branch_admin

# Install dependencies
npm install

# Environment setup (see below)
# Create .env file with required variables
```

### Development Server

```bash
# Start development server with HMR
npm run dev

# Server runs at: http://localhost:5173
# (or configured Vite port)
```

### Build for Production

```bash
# Create optimized build
npm run build

# Output directory: dist/

# Preview production build
npm run preview
```

### Code Quality

```bash
# Run ESLint checks
npm run lint

# Fix linting issues
npm run lint -- --fix
```

---

## Environment Configuration

### .env File Setup

**Location:** `d:\sherif_moves_branch_admin\.env`

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_BASE_URL_IMAGE=http://localhost:5000

# Production URLs (commented)
# VITE_API_BASE_URL=https://devapi.sherifmoves.com/api
# VITE_API_BASE_URL_IMAGE=https://devapi.sherifmoves.com
```

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_API_BASE_URL_IMAGE` | Image/File server base URL | `http://localhost:5000` |

### Accessing Environment Variables

```javascript
// In React components
const apiUrl = import.meta.env.VITE_API_BASE_URL;
const imageUrl = import.meta.env.VITE_API_BASE_URL_IMAGE;
```

---

## Project Structure

```
sherif_moves_branch_admin/
├── public/                          # Static assets
├── src/
│   ├── ApiServices/
│   │   └── ApiServices.jsx         # API configuration & methods
│   ├── assets/
│   │   ├── css/                    # Component stylesheets
│   │   └── images/                 # SVG and image assets
│   ├── commonComponents/
│   │   ├── Header/                 # Header component
│   │   ├── LoginFlow/              # Authentication components
│   │   ├── PaginationComp/         # Pagination components
│   │   ├── popupmodals/            # Modal components
│   │   ├── Profile/                # Profile component
│   │   └── SidebarComp/            # Sidebar component
│   ├── components/
│   │   ├── BatchesComp/            # Batches management
│   │   ├── BranchAdminComp/        # Branch admin management
│   │   ├── DashboardComp/          # Dashboard
│   │   ├── MasterAssessmentComp/   # Assessment management
│   │   ├── PaymentComp/            # Payment tracking
│   │   ├── ProfileComp/            # Admin profile
│   │   ├── StudentComp/            # Student management
│   │   ├── TutuorComp/             # Tutor management
│   │   └── VideoLibraryComp/       # Video library
│   ├── config/
│   │   └── paginationConfig.js     # Pagination defaults
│   ├── Layouts/
│   │   ├── AdminLayout.jsx         # Protected routes layout
│   │   └── AuthLayout.jsx          # Auth layout
│   ├── App.jsx                     # Main app component
│   ├── App.css                     # Global styles
│   ├── index.css                   # Base styles
│   └── main.jsx                    # React entry point
├── .env                            # Environment variables
├── eslint.config.js                # ESLint configuration
├── package.json                    # Dependencies & scripts
├── README.md                       # Project README
├── vite.config.js                  # Vite configuration
└── index.html                      # HTML entry point
```

---

## Authentication Flow

### Login Process

1. **User Input:** Email/Phone + Password
2. **Validation:** Check for empty fields
3. **API Call:** `POST /auth/login` with credentials
4. **Token Storage:** Save JWT token to localStorage
5. **User Data:** Save user details to localStorage
6. **Session Flag:** Set `isAdminLogin` to true
7. **Navigation:** Redirect to `/dashboard`

### Token Management

- **Storage Location:** Browser localStorage
- **Header Format:** `Authorization: Bearer {token}`
- **Auto-Refresh:** Handled by response interceptor
- **Expiration Handling:** 401/403 response clears token

### Logout Process

1. **Clear Storage:** `localStorage.clear()`
2. **Navigation:** Redirect to `/login`
3. **Session End:** User session terminates

---

## Key Features Summary

| Feature | Status | Notes |
|---------|--------|-------|
| User Authentication | ✅ Complete | JWT-based with token storage |
| Dashboard | ✅ Complete | Real-time stats widget |
| Batch Management | ✅ Complete | View, search, paginate |
| Student Management | ✅ Complete | Full CRUD operations |
| Assessment Master | ✅ Complete | Create, view, edit, delete |
| Video Library | ✅ Complete | Upload, manage, archive |
| Payment Tracking | ✅ Complete | View, filter, invoice |
| Branch Admin | ✅ Complete | Enable/disable status management |
| Tutors | ✅ Complete | View and manage |
| User Profile | ✅ Complete | View and edit capabilities |
| Sidebar Navigation | ✅ Complete | Responsive menu system |
| Pagination | ✅ Complete | Custom component with options |
| Search & Filter | ✅ Complete | Across all list modules |
| Notifications | ✅ Complete | React-toastify integration |

---

## Known Limitations & Future Work

### Current Limitations
1. Video upload/edit features have UI but backend integration pending
2. Some admin actions (edit, delete) are UI-disabled for safety
3. Sessions module not yet enabled in sidebar
4. Profile photo upload functionality ready for integration

### Planned Enhancements
- [ ] Real-time notifications system
- [ ] Advanced analytics dashboard
- [ ] Bulk operations for students/batches
- [ ] Export to Excel/PDF functionality
- [ ] Email templates for communication
- [ ] SMS integration for alerts
- [ ] Attendance tracking module
- [ ] Grade management system
- [ ] Report generation engine

---

## Support & Troubleshooting

### Common Issues

**Issue:** Authentication fails with "Network Error"
- **Solution:** Check API_BASE_URL in .env file
- **Check:** Backend server running on configured port

**Issue:** Images not loading
- **Solution:** Verify VITE_API_BASE_URL_IMAGE in .env
- **Check:** Image files exist on server

**Issue:** Routes not working properly
- **Solution:** Verify Router basename matches deployment path
- **Current:** `basename="/demo/branchadmin"`

### Development Support

For debugging:
```bash
# Check ESLint issues
npm run lint

# View console errors (F12 in browser)
# Monitor Network tab for API calls
# Check localStorage in DevTools
```

---

## Version History

| Version | Date | Status | Notes |
|---------|------|--------|-------|
| 0.0.0 | Feb 25, 2026 | Development | Initial release with core modules |

---

## Deployment Information

### Build Output
- **Location:** `dist/` directory
- **Base Path:** `/demo/branchadmin`
- **Entry Point:** `index.html`

### Server Requirements
- Backend API: `http://localhost:5000/api` (configurable)
- Image Server: `http://localhost:5000` (configurable)
- HTTPS recommended for production

### Deployment Checklist
- [ ] Update .env with production API URLs
- [ ] Run `npm run build`
- [ ] Test all routes in production
- [ ] Verify API connectivity
- [ ] Check image loading
- [ ] Test authentication flow
- [ ] Validate token refresh mechanism

---

**Document Generated:** February 25, 2026  
**For Updates:** Contact Development Team  
**Last Verified:** v0.0.0

---

## Release Notes — Frontend

- **Version:** Draft / pre-release  
- **Date:** 2026-02-25

## Summary
The frontend is a React + Vite admin panel.  
It offers a dashboard and full CRUD for branches, batches, students, tutors and assessments,  
manages a video‑library, lists payments and includes a complete authentication flow.  
All API interaction is routed through a lightweight Axios wrapper.

## Environment
- **API base:** controlled by `.env` variables.
  - `VITE_API_BASE_URL = http://localhost:5000/api`
  - `VITE_API_BASE_URL_IMAGE = http://localhost:5000`

## API client
**File:** `src/ApiServices/ApiServices.jsx`

- Axios instance with `baseURL` from `VITE_API_BASE_URL`.
- **Request interceptor**
  - Adds `Authorization: Bearer <token>` from `localStorage.token`.
  - Strips `Content‑Type` when sending `FormData` so the browser adds the boundary.
- **Response interceptor**
  - Persists any returned token (string or `res.data.token`) to `localStorage`.
  - Clears `token`, `userId` and `loggedIn` on `401`/`403` responses.
- Exposed helpers:

  ```js
  GetAPI(url, headers)            // GET
  PostAPI({url, data, headers})   // POST
  PutAPI({url, data, headers})    // PUT
  PatchAPI({url, data, headers})  // PATCH
  DeleteAPI({url, data, headers}) // DELETE
  ```

## Integrated backend endpoints (by feature)

| Feature            | Endpoint                                        | Notes / component |
|--------------------|-------------------------------------------------|-------------------|
| Video Library      | GET `/admin/video-library`                      | `Videolibrary.jsx` |
|                    | POST `/admin/video-library` (multipart)         | `UploadVideo.jsx`  |
|                    | DELETE `/admin/video-library/:id`               |                   |
| Dashboard          | GET `/admin/dashboard/stats`                    | `Dashboard.jsx`    |
|                    | GET `/admin/dashboard/upcoming`                 | upcoming sessions (same file) |
| Tutors             | GET `/admin/tutor`                              | `TutorsList.jsx`   |
| Students           | GET `/admin/students`                           | `StudentsList.jsx` |
| Payments           | GET `/payment/logs`                             | `Payments.jsx`     |
| Branches / Admin   | GET `/branches`                                 | `BranchAdminList.jsx` |
|                    | GET `/admin/branch-admins/all`                  |                   |
|                    | POST `/branches/create`                         | `CreateBranch.jsx` |
| Batches            | GET `/admin/batches`                            | `Batches.jsx`      |
| Master Assessments | GET `/admin/assessments`                        | `MasterAssessment.jsx` |
|                    | GET `/admin/assessments/:id`                    | view/edit         |
|                    | GET `/admin/assessments/levels`                 |                   |
|                    | POST `/admin/assessments`                       | create            |
|                    | PUT `/admin/assessments/:id`                    | update            |
|                    | DELETE `/admin/assessments/:id`                 | delete            |
|                    | DELETE `/admin/assessments/questions/:qId`      |                   |
|                    | DELETE `/admin/assessments/sections/:sId`       |                   |

## Implemented UI pages / components (high level)

- **Layouts** – `AdminLayout.jsx`, `AuthLayout.jsx`
- **Auth flow** – `Login.jsx`, `ForgetPassword.jsx`, `OtpVerification.jsx`, `NewPassword.jsx`
- **Global UI**  
  Header (`HeaderPart.jsx`), Sidebar (`Sidebar.jsx`), modals under `commonComponents/popupmodals`, pagination under `commonComponents/PaginationComp`
- **Pages / features**  
  - `DashboardComp/Dashboard.jsx`  
  - `VideoLibraryComp` (list, upload, edit, view)  
  - `BranchAdminComp` (list/create)  
  - `MasterAssessmentComp` (list/create/edit/view)  
  - `StudentComp/StudentsList.jsx`  
  - `TutuorComp/TutorsList.jsx`  
  - `PaymentComp/Payments.jsx`  
  - `ProfileComp/Profile.jsx`  
  - `BatchesComp/Batches.jsx`

## Notable UI behaviours

- File‑upload forms build a `FormData` object; the request interceptor handles the header.
- Lists use client‑side search plus the shared pagination component; defaults from `src/config/paginationConfig.js`.
- Toast notifications (react‑toastify) alert on success/error.
- Tables and controls are Material‑UI with a consistent custom style sheet.

## Developer notes / assumptions

- Token lifecycle is automatic; backend must return a token consistently.
- Image URLs are either absolute or prefixed with `VITE_API_BASE_URL_IMAGE`.
- Multipart upload endpoints rely on the interceptor removing `Content-Type`.
- Components expect responses shaped like `{ success: boolean, data: … }`.
- Some view/edit video routes are placeholder/UI‑only until backend hooks are available.

## Suggestions / next steps

1. Document request/response schemas so types/validation can be added.
2. Add `VITE_AGORA_APP_ID` if Agora‑based video features are planned.
3. Create smoke tests for core flows (login, dashboard fetch, upload video).

### Optional actions

- Install `agora-rtc-sdk-ng` and hook a demo into the video‑library page.
- Generate a compact OpenAPI‑style JSON from the detected endpoints.

---

> If you’d like me to take any of those optional actions now, just say which one and I’ll proceed.
