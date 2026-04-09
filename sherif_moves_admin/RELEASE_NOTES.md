# Release Notes — Frontend

- **Version:** Draft / pre-release
- **Date:** 2026-02-25

## Summary
- Frontend is a React + Vite admin panel providing dashboard, CRUD for branches/batches/students/tutors/assessments, video-library management, payments listing, and authentication flow. API integration is centralized through a lightweight Axios wrapper.

## Environment
- **API base:** VITE_API_BASE_URL is configured in `.env`. Current example entries:
  - `VITE_API_BASE_URL = http://localhost:5000/api`
  - `VITE_API_BASE_URL_IMAGE = http://localhost:5000`

## API client
- File: `src/ApiServices/ApiServices.jsx`
  - Axios instance with `baseURL` from `VITE_API_BASE_URL`.
  - Request interceptor:
    - Attaches `Authorization: Bearer <token>` from `localStorage.token`.
    - Removes `Content-Type` header when sending `FormData` so browser sets multipart boundary.
  - Response interceptor:
    - Persists `token` from response (either as string JWT or `response.data.token`) into `localStorage`.
    - On `401`/`403` clears `token`, `userId`, `loggedIn`.
  - Exposed helpers:
    - `GetAPI(url, headers)`
    - `PostAPI({url, data, headers})`
    - `PutAPI({url, data, headers})`
    - `PatchAPI({url, data, headers})`
    - `DeleteAPI({url, data, headers})`

## Integrated backend endpoints (by feature)
- Video Library
  - `GET /admin/video-library` — list videos (used by `src/components/VideoLibraryComp/Videolibrary.jsx`)
  - `POST /admin/video-library` — upload video (multipart) (used by `src/components/VideoLibraryComp/UploadVideo.jsx`)
  - `DELETE /admin/video-library/:id` — delete video
- Dashboard
  - `GET /admin/dashboard/stats` — dashboard widgets (`src/components/DashboardComp/Dashboard.jsx`)
- Tutors
  - `GET /admin/tutors` — tutors list (`src/components/TutuorComp/TutorsList.jsx`)
- Students
  - `GET /admin/students` — students list (`src/components/StudentComp/StudentsList.jsx`)
- Payments
  - `GET /payment/logs` — payment records (`src/components/PaymentComp/Payments.jsx`)
- Branches / Branch Admin
  - `GET /branches` — branch list (`src/components/BranchAdminComp/BranchAdminList.jsx`)
  - `GET /admin/branch-admins/all` — branch admins list
  - `POST /branches/create` — create branch (`src/components/BranchAdminComp/CreateBranch.jsx`)
- Batches
  - `GET /admin/batches` — batches list (`src/components/BatchesComp/Batches.jsx`)
- Master Assessments
  - `GET /admin/assessments` — list assessments (`src/components/MasterAssessmentComp/MasterAssessment.jsx`)
  - `GET /admin/assessments/:id` — fetch assessment (used by view/edit)
  - `GET /admin/assessments/levels` — assessment levels
  - `POST /admin/assessments` — create assessment
  - `PUT /admin/assessments/:id` — update assessment
  - `DELETE /admin/assessments/:id`, `/admin/assessments/questions/:qId`, `/admin/assessments/sections/:sId` — delete operations

## Implemented UI pages / components (high level)
- Layouts
  - `src/Layouts/AdminLayout.jsx`
  - `src/Layouts/AuthLayout.jsx`
- Authentication Flow
  - `src/commonComponents/LoginFlow/Login.jsx`
  - `src/commonComponents/LoginFlow/ForgetPassword.jsx`
  - `src/commonComponents/LoginFlow/OtpVerification.jsx`
  - `src/commonComponents/LoginFlow/NewPassword.jsx`
- Global UI
  - Header: `src/commonComponents/Header/HeaderPart.jsx`
  - Sidebar: `src/commonComponents/SidebarComp/Sidebar.jsx`
  - Popups/Modals: `src/commonComponents/popupmodals`
  - Pagination utilities: `src/commonComponents/PaginationComp`
- Pages / Feature UIs
  - Dashboard: `src/components/DashboardComp/Dashboard.jsx`
  - Video Library: list/upload/edit/view under `src/components/VideoLibraryComp`
  - Branch Admin: list/create under `src/components/BranchAdminComp`
  - Master Assessment: list/create/edit/view under `src/components/MasterAssessmentComp`
  - Students: `src/components/StudentComp/StudentsList.jsx`
  - Tutors: `src/components/TutuorComp/TutorsList.jsx`
  - Payments: `src/components/PaymentComp/Payments.jsx`
  - Profile: `src/components/ProfileComp/Profile.jsx`
  - Batches: `src/components/BatchesComp/Batches.jsx`

## Notable UI behaviours
- Form submissions that upload files use `FormData` and rely on `PostAPI` to send multipart requests (thumbnail upload in UploadVideo).
- Lists use client-side search + pagination components with defaults from `src/config/paginationConfig.js`.
- Toast notifications use `react-toastify` across forms and actions.
- Table styles and shared UI use MUI components and custom styled wrappers.

## Developer notes / assumptions
- Auth token lifecycle is handled automatically via the API service interceptors. Ensure backend sets token in responses consistently.
- Image URLs are expected to be full URLs (or served via `VITE_API_BASE_URL_IMAGE`).
- Multipart endpoints rely on Axios removing content-type when `FormData` is used — implemented in the request interceptor.
- Components commonly expect responses shaped as `{ success: boolean, data: ... }`.
- Some UI routes (view/edit upload video) may be partially commented out or pending completion.

## Suggestions / next steps
- Provide API request/response shapes for the endpoints above so frontend validations and types can be added.
- Add environment variable `VITE_AGORA_APP_ID` if you plan Agora integration.
- Add automated smoke tests for critical flows (login, fetch dashboard, upload video).
- Optional actions I can take next:
  - Install `agora-rtc-sdk-ng` and wire a demo component into the video-library page.
  - Generate a compact OpenAPI-like JSON from detected endpoints.

---
If you want any of the optional actions done now, tell me which one and I'll proceed.
