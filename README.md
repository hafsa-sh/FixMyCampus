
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
- Ensure secure access to application resources.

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
- Update complaint status.
- Record maintenance staff information and remarks.
- Verify maintenance responses.
- View and search registered students.
- Register authorized students.
- Manage student account status.
- View student details and complaint history.
- View administrator profile and permissions.
- Logout securely.

These roles describe the intended application functionality. The implementation status of individual modules is listed below.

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
| Supabase | Backend services |
| PostgreSQL | Relational database management |
| Supabase Auth | Secure user authentication |
| Row Level Security | Database-level authorization |
| Supabase Realtime | Profile synchronization |
| AsyncStorage | Mobile session persistence |
| Environment Variables | Backend configuration |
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
├── screenshots/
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
│   ├── data/
│   │   ├── complaints.js
│   │   ├── students.js
│   │   └── users.js
│   └── lib/
│       └── supabase.js
├── supabase/
│   └── schema.sql
├── .env.example
├── .gitignore
├── app.json
├── package.json
├── package-lock.json
└── README.md
```

The local data files are retained temporarily for modules that have not yet been connected to the backend. Authentication no longer uses predefined dummy accounts.

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Supabase account
- Expo Go or an Android emulator
- Web browser for web testing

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

### 4. Configure Supabase

Create a Supabase project and enable the Data API.

Configure email-based authentication and disable public user registration because FixMyCampus is intended for authorized campus users only.

### 5. Configure the database

Open the SQL Editor in the Supabase dashboard.

Copy the contents of:

```text
supabase/schema.sql
```

Execute the SQL script in a fresh Supabase project.

The script contains:

- Database table definitions.
- Primary and foreign key constraints.
- Unique and check constraints.
- Database indexes.
- Row Level Security configuration.
- Table-level and column-level permissions.
- Security helper functions.
- Complaint status update function.
- Realtime publication configuration.

The schema has been compared against the existing development database.

Do not execute the complete schema script again on an already configured database because the database objects may already exist.

### 6. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template.

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the project URL and publishable key available in the Supabase dashboard.

The `.env` file is excluded from version control using `.gitignore`.

Only the Supabase publishable key should be used in the client application. Secret keys and service role keys must never be included in client-side code or committed to GitHub.

Environment variables prefixed with `EXPO_PUBLIC_` are accessible in the client application and must not contain private secrets.

### 7. Create authorized user accounts

Create the initial administrator and student accounts through Supabase Authentication.

Confirm their email addresses and create corresponding records in the `public.profiles` table.

Each profile must use the UUID of its associated Supabase Authentication user.

Example profile information:

| Field | Administrator | Student |
|---|---|---|
| name | Administrator | Student |
| email | admin@campus.edu | student@campus.edu |
| role | admin | student |
| roll_no | NULL | BSEF24M022 |
| department | NULL | Software Engineering |
| semester | NULL | 5 |
| status | Active | Active |

Passwords must be configured securely through Supabase Authentication.

Public registration is disabled. Administrator-controlled student registration through the application will be implemented in a later development phase.

### 8. Start the application

```bash
npx expo start
```

Scan the generated QR code using Expo Go on a compatible mobile device, or run the application using an Android emulator.

### 9. Run the web version

```bash
npx expo start --web
```

## Authentication and Authorization

FixMyCampus uses Supabase Authentication for email and password-based login.

The authentication module provides:

- Secure email and password authentication.
- Required field validation.
- Email format validation.
- Invalid credential handling.
- Dynamic user profile retrieval.
- Student and administrator role identification.
- Role-based navigation.
- Protected application routes.
- Persistent authentication sessions.
- Active and inactive account validation.
- Logout confirmation.
- Authentication loading states.
- Web and mobile compatibility.

Authentication state is managed centrally through the React Context API in `AuthContext.js`.

Student and administrator routes are protected through their respective layout files.

Database-level authorization is enforced independently through PostgreSQL permissions and Row Level Security policies.

## Session Management

Authentication sessions are maintained across application restarts.

The application uses:

- AsyncStorage for mobile session persistence.
- Browser storage for web session persistence.
- Supabase authentication state monitoring.
- Automatic authentication token refresh.
- Session restoration during application startup.
- Profile validation before granting access.

Users with inactive accounts cannot access protected application screens.

## Database Design

The PostgreSQL database contains five main tables.

| Table | Purpose |
|---|---|
| profiles | Stores authorized user profiles, roles, academic information, and account status |
| complaints | Stores campus maintenance complaints |
| feedback | Stores feedback submitted for resolved complaints |
| similar_reports | Stores similar issue reports submitted by students |
| status_history | Stores complaint status changes and maintenance verification information |

The database uses UUID-based identifiers, relational constraints, timestamps, and indexes.

Complaint numbers are generated automatically using a database identity column.

## Database Security

Row Level Security is enabled on all five application tables.

The database security configuration includes:

- 13 Row Level Security policies.
- Restricted table-level permissions.
- Restricted column-level permissions.
- Role-based access control.
- Active account verification.
- Ownership-based access restrictions.
- Protection against unauthorized role modification.
- Protection against direct complaint status modification.
- Restricted access to feedback and complaint history.
- Prevention of duplicate feedback submissions.
- Prevention of duplicate similar reports.

Anonymous users are not granted direct access to the application tables.

Database permissions and RLS policies work together to enforce authorization independently of client-side route protection.

## Database Functions

### is_admin()

Verifies whether the authenticated user has an active administrator profile.

### is_student()

Verifies whether the authenticated user has an active student profile.

### update_complaint_status()

Provides a controlled database operation for updating complaint status.

The function:

- Verifies administrator authorization.
- Checks whether the complaint exists.
- Validates the requested status.
- Prevents modification of resolved complaints.
- Prevents redundant status updates.
- Requires maintenance staff information.
- Requires maintenance remarks.
- Requires maintenance verification before resolution.
- Updates the complaint timestamp.
- Records the status change in the status history table.

The function uses a database transaction context to keep complaint updates and status history records consistent.

The database function is implemented. Its integration with the administrator interface is pending.

## Realtime Profile Synchronization

Supabase Realtime is enabled on the `profiles` table.

The authentication context monitors profile updates and retrieves the latest profile information.

Additional profile verification occurs:

- When the application returns to the foreground.
- At regular 30-second intervals.

This allows the application to synchronize updated profile information and revoke application access when an account becomes inactive.

Realtime complaint synchronization will be configured during complaint management integration.

## Complaint Status Workflow

```text
Pending → In Progress → Resolved
```

- **Pending:** The complaint has been reported and is awaiting administrative action.
- **In Progress:** The complaint is being addressed.
- **Resolved:** The reported issue has been resolved.

A pending complaint may also be marked directly as resolved when the required maintenance verification has been completed.

Resolved complaints cannot be reopened through the current database status update function.

The administrator must provide maintenance staff information and remarks before updating a complaint.

Maintenance verification is required before marking a complaint as resolved.

## Key Implementation Features

- File-based navigation using Expo Router.
- Separate student and administrator interfaces.
- Real Supabase authentication.
- Role-based client-side route protection.
- Database-level authorization.
- Persistent authentication sessions.
- Dynamic user profiles.
- Realtime profile synchronization.
- Automatic access revocation for inactive accounts.
- Reusable UI components.
- Centralized color theme.
- Dynamic route parameters.
- Search and status-based filtering.
- Form validation.
- Conditional rendering.
- Authentication state management using Context API.
- Safe area and keyboard handling.
- Environment-based backend configuration.

## Development Progress

### Deliverable 1 — UI Implementation and Navigation

Status: Completed

All 17 planned application screens have been implemented.

The initial deliverable includes:

- Application interface design.
- Student and administrator navigation.
- Reusable UI components.
- Local demonstration data.
- Search and filtering.
- Form validation.
- Complaint management workflow previews.
- Student registration workflow previews.

### Deliverable 2 — Backend Integration and Functionality

Status: In Progress

#### Completed

- [x] Supabase project configuration.
- [x] Supabase client integration.
- [x] Environment variable configuration.
- [x] Database schema implementation.
- [x] Database constraints and indexes.
- [x] Row Level Security policies.
- [x] Table-level and column-level permissions.
- [x] Security helper functions.
- [x] Complaint status update database function.
- [x] Secure email and password authentication.
- [x] Student and administrator login.
- [x] Role-based route protection.
- [x] Session persistence.
- [x] Dynamic student profile.
- [x] Dynamic administrator profile.
- [x] Active and inactive account validation.
- [x] Realtime profile synchronization.
- [x] Automatic logout for inactive accounts.
- [x] Authentication testing on web and mobile.
- [x] Database schema documentation.

#### Pending

- [ ] Dynamic student dashboard.
- [ ] Persistent complaint submission.
- [ ] Dynamic existing complaint listings.
- [ ] Dynamic personal complaint tracking.
- [ ] Dynamic complaint details.
- [ ] Camera and image picker integration.
- [ ] Secure complaint photo storage.
- [ ] Persistent similar issue reporting.
- [ ] Persistent feedback submission.
- [ ] Dynamic administrator dashboard.
- [ ] Dynamic administrator complaint management.
- [ ] Complaint status update interface integration.
- [ ] Maintenance verification workflow integration.
- [ ] Dynamic student management.
- [ ] Secure administrator-controlled student registration.
- [ ] Student account activation and deactivation interface.
- [ ] Realtime complaint synchronization.
- [ ] Remaining module security and functional testing.
- [ ] Fresh database schema execution testing.
- [ ] Final UI and UX refinements.
- [ ] Android APK generation.
- [ ] Final project documentation.

## Testing and Verification

### Authentication Testing

Manual authentication testing has been performed on both the web version and mobile application.

| Test | Result |
|---|---|
| Student login | Passed |
| Administrator login | Passed |
| Invalid credentials | Passed |
| Empty field validation | Passed |
| Invalid email validation | Passed |
| Inactive account login restriction | Passed |
| Unauthorized route access restriction on web | Passed |
| Cross-role route access restriction on web | Passed |
| Dynamic student profile | Passed |
| Dynamic administrator profile | Passed |
| Session persistence | Passed |
| Logout confirmation | Passed |
| Session removal after logout | Passed |
| Automatic logout after account deactivation | Passed |
| Profile information synchronization on web | Passed |

### Database Verification

| Database Component | Verified Count |
|---|---|
| Tables | 5 |
| Column definitions | 40 |
| Constraints | 31 |
| Indexes | 15 |
| RLS policies | 13 |
| Client table-level permissions | 5 |
| Client column-level write permissions | 18 |
| SQL functions | 3 |
| RLS-enabled tables | 5 |
| Realtime-enabled application tables | 1 |

Database verification includes comparison of the documented schema with the existing development database.

Profile authorization has also been tested using simulated database roles.

Complete end-to-end testing of complaint management, feedback, student registration, and photo storage will be performed after their respective integrations.

## Application Screenshots

Screenshots of all 17 implemented screens are available in the [screenshots](./screenshots) folder.

These screenshots represent the initial UI implementation and navigation deliverable.

## Developer Information

**Name:** Hafsa Shahbaz

**Roll Number:** BSEF24M022

**Degree:** BS Software Engineering

**University:** University of the Punjab

**Course:** Mobile Application Development

## Project Status

Deliverable 1 — UI Implementation and Navigation: Completed.

Deliverable 2 — Backend Integration and Functionality: In Progress.

The database foundation, authentication module, authorization configuration, session management, and dynamic user profiles have been implemented.

The remaining application modules are being progressively integrated with Supabase.

---

Developed as an academic mobile application project.
