# FixMyCampus — Campus Issue Reporter

FixMyCampus is a mobile application designed to simplify campus maintenance issue reporting and management. It provides a centralized platform where authorized students can report campus issues, view existing complaints, track complaint status, and provide feedback.

The application also provides an administrative interface for managing complaints, registering authorized students, and monitoring campus maintenance activities.

## Project Objectives

- Simplify campus issue reporting.
- Improve communication between students and campus administration.
- Reduce duplicate complaint submissions.
- Provide transparent complaint status tracking.
- Organize student and complaint information.
- Improve campus maintenance management.

## User Roles

### Student

- Login using authorized credentials.
- View personal complaint statistics.
- Report campus maintenance issues.
- View and search existing complaints.
- Flag similar campus issues.
- Track personal complaints.
- View complaint details and status progress.
- Provide feedback on resolved complaints.
- View profile information and logout.

### Administrator

- Access the administrative dashboard.
- View overall complaint statistics.
- Search and filter campus complaints.
- View detailed complaint and reporter information.
- Preview complaint status updates.
- Record maintenance staff information and remarks.
- Verify maintenance responses.
- View and search registered students.
- Access the student registration form.
- View student details and complaint history.
- View administrator profile and permissions.
- Logout securely from the current session.

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Development and testing environment |
| Expo Router | File-based navigation |
| JavaScript | Application logic |
| React Context API | Authentication state management |
| React Hooks | State management and user interaction |
| StyleSheet | UI styling |
| Expo Symbols | Application icons |
| Git & GitHub | Version control |

## Application Screens

### Authentication Module

1. Welcome Screen
2. Login Screen

### Student Module

3. Student Home
4. Report Issue
5. Existing Reports
6. My Complaints
7. Complaint Details
8. Feedback
9. Student Profile

### Administrator Module

10. Admin Dashboard
11. Manage Complaints
12. Complaint Details
13. Update Complaint Status
14. Manage Students
15. Register Student
16. Student Details
17. Admin Profile

## Project Structure

```text
FixMyCampus/
├── assets/
│   └── images/
├── src/
│   ├── app/
│   │   ├── index.js
│   │   ├── _layout.js
│   │   ├── (auth)/
│   │   │   └── login.js
│   │   ├── student/
│   │   │   ├── _layout.js
│   │   │   ├── (tabs)/
│   │   │   │   ├── _layout.js
│   │   │   │   ├── home.js
│   │   │   │   ├── report.js
│   │   │   │   ├── existing.js
│   │   │   │   ├── complaints.js
│   │   │   │   └── profile.js
│   │   │   ├── complaint/
│   │   │   │   └── [id].js
│   │   │   └── feedback.js
│   │   └── admin/
│   │       ├── _layout.js
│   │       ├── (tabs)/
│   │       │   ├── _layout.js
│   │       │   ├── dashboard.js
│   │       │   ├── complaints.js
│   │       │   ├── students.js
│   │       │   └── profile.js
│   │       ├── complaint/
│   │       │   └── [id].js
│   │       ├── student-details/
│   │       │   └── [id].js
│   │       ├── register-student.js
│   │       └── update-status.js
│   ├── components/
│   │   ├── ComplaintCard.js
│   │   ├── CustomButton.js
│   │   ├── CustomInput.js
│   │   ├── StatsCard.js
│   │   ├── StatusBadge.js
│   │   └── StudentCard.js
│   ├── constants/
│   │   └── colors.js
│   ├── context/
│   │   └── AuthContext.js
│   └── data/
│       ├── complaints.js
│       ├── students.js
│       └── users.js
├── app.json
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Expo Go or an Android emulator

### 1. Clone the repository

```bash
git clone https://github.com/hafsa-sh/FixMyCampus.git
```

### 2. Navigate to the project directory

```bash
cd FixMyCampus
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the application

```bash
npx expo start
```

Scan the generated QR code using Expo Go on a compatible mobile device, or run the application using an Android emulator.

## Demo Login Credentials

The current version uses predefined dummy accounts for demonstration purposes.

| Role | Email | Password |
|---|---|---|
| Student | student@campus.edu | student123 |
| Administrator | admin@campus.edu | admin123 |

## Complaint Status Workflow

```text
Pending → In Progress → Resolved
```

- **Pending:** The complaint has been reported and is awaiting administrative action.
- **In Progress:** The complaint is being addressed.
- **Resolved:** The reported issue has been resolved.

The administrator can review maintenance information and preview status updates. Verification is required in the status update form before marking a complaint as resolved.

## Key Implementation Features

- File-based navigation using Expo Router.
- Separate student and administrator interfaces.
- Role-based client-side route protection.
- Reusable UI components.
- Centralized color theme.
- Dynamic route parameters.
- Search and status-based filtering.
- Form validation.
- Conditional rendering.
- Authentication state management using Context API.
- Safe area and keyboard handling.
- Organized dummy data.

## Current Deliverable

### Deliverable 1 — UI Implementation and Navigation

The current deliverable focuses on application design, screen implementation, navigation, and basic user interactions.

All 17 planned screens have been implemented using local dummy data. Authentication, navigation, search, filtering, and form validation are available for demonstration.

Complaint submission, student registration, feedback submission, and complaint status updates currently demonstrate their respective workflows without permanent database storage.

## Future Enhancements

- Backend and database integration.
- Secure user authentication.
- Persistent student registration.
- Dynamic complaint submission and tracking.
- Automatic generation of unique complaint IDs.
- Camera integration and photo uploads.
- Persistent duplicate complaint flagging.
- Permanent complaint status updates.
- Feedback storage.
- Improved server-side authorization and security.

## Application Screenshots

Screenshots of all 17 implemented screens are available in the [screenshots](./screenshots) folder.

## Developer Information

**Name:** Hafsa Shahbaz

**Roll Number:** BSEF24M022

**Degree:** BS Software Engineering

**University:** University of the Punjab

**Course:** Mobile Application Development

## Project Status

Deliverable 1 — UI Implementation and Navigation Completed.

Backend integration and persistent data management are planned for the next development phase.

---

Developed as an academic mobile application project.