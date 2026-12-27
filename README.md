# FixMyCampus — Campus Issue Reporter

![React Native](https://img.shields.io/badge/React_Native-Mobile_App-61DAFB)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20Web-blue)
![Version](https://img.shields.io/badge/Version-1.0.0-success)
![Build](https://img.shields.io/badge/Android_APK-Built-success)

## Project Overview

FixMyCampus is a mobile application designed to simplify campus maintenance issue reporting and management.

It provides a centralized platform where authorized students can report campus issues, upload photographs, view existing complaints, report similar issues, track complaint progress, and provide feedback after resolution.

The application also provides an administrative interface for managing complaints, registering authorized students, monitoring maintenance activities, and verifying complaint resolution.

FixMyCampus uses React Native and Expo for frontend development and Supabase for authentication, database management, cloud storage, server-side operations, and realtime synchronization.

The application supports Android and web environments. A signed standalone Android APK has been generated using EAS Build and tested on a physical Android device.

## Project Objectives

- Simplify campus maintenance issue reporting.
- Improve communication between students and campus administration.
- Reduce duplicate complaint submissions.
- Provide transparent complaint status tracking.
- Centralize student and complaint information.
- Improve accountability through maintenance verification.
- Collect feedback after complaint resolution.
- Restrict application access to authorized campus users.
- Synchronize application data across connected devices.

## Key Features

| Feature | Description |
|---|---|
| Authentication | Email and password authentication using Supabase Auth |
| Role-Based Access | Separate student and administrator interfaces |
| Complaint Reporting | Submit campus issues with location and description |
| Photo Attachments | Capture or select complaint photographs |
| Existing Reports | Browse and search existing campus complaints |
| Similar Issue Reporting | Flag an existing unresolved complaint |
| Complaint Tracking | Track personal complaints using unique complaint numbers |
| Maintenance Verification | Record maintenance staff information and verification |
| Status History | Maintain a history of complaint status changes |
| Feedback | Submit ratings and comments after complaint resolution |
| Student Management | Register, search, edit, activate, and deactivate students |
| Profile Pictures | Upload, change, and remove personal profile pictures |
| Realtime Synchronization | Refresh application data following database changes |
| Session Persistence | Restore authenticated sessions after application restart |
| Account Access Revocation | Restrict access when a student account becomes inactive |
| Cloud Storage | Store complaint and profile photographs in private buckets |
| Android Deployment | Signed standalone Android APK generated using EAS Build |

## User Roles

### Student

Students can:

- Login using authorized credentials.
- View personal complaint statistics.
- Submit campus maintenance complaints.
- Select a complaint category and campus location.
- Attach photographs using the camera or gallery.
- Browse and search existing complaints.
- Report similar unresolved issues.
- Track personal complaints.
- View complaint details and status history.
- Submit ratings and feedback on resolved complaints.
- View personal profile information.
- Upload, change, or remove their profile picture.
- Logout from the application.

### Administrator

Administrators can:

- Access the administrative dashboard.
- View overall complaint statistics.
- Search and filter campus complaints.
- View complaint details and attached photographs.
- View complaint reporter information.
- Monitor similar issue reports.
- View student feedback.
- Update complaint status.
- Record maintenance staff information and remarks.
- Verify maintenance work before resolving complaints.
- View complaint status history.
- Register authorized students.
- Search and manage registered students.
- Update student academic and profile information.
- Activate or deactivate student accounts.
- View student complaint history.
- Manage their own profile picture.
- Logout from the application.

Public self-registration is disabled. Student accounts are created through the administrator-controlled registration workflow.

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React Native | Cross-platform application development |
| Expo | Application development and build environment |
| Expo Router | File-based navigation |
| JavaScript | Application logic |
| React Context API | Global authentication state management |
| React Hooks | State management and lifecycle handling |
| Custom Hooks | Reusable realtime subscription logic |
| StyleSheet | Application styling |
| Expo Symbols | Application icons |
| Safe Area Context | Safe area handling |
| Expo Image Picker | Camera and gallery integration |
| Expo File System | Native image file processing |
| AsyncStorage | Mobile authentication session persistence |

### Backend

| Technology | Purpose |
|---|---|
| Supabase | Backend-as-a-Service |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication and session management |
| Supabase Storage | Private image storage |
| Supabase Realtime | Database change subscriptions |
| Row Level Security | Database-level authorization |
| PostgreSQL Functions | Controlled database operations |
| Supabase Edge Functions | Administrator-controlled student registration |
| TypeScript | Edge Function implementation |
| Deno | Edge Function runtime |

### Development and Deployment

| Technology | Purpose |
|---|---|
| Visual Studio Code | Source code development |
| Node.js and npm | Development environment and dependencies |
| Git | Version control |
| GitHub | Source code repository |
| EAS CLI | Build configuration and management |
| EAS Build | Cloud-based Android application builds |

## Application Architecture

FixMyCampus follows a modular client-server architecture.

```mermaid
flowchart TD
    A[Student] --> C[React Native Application]
    B[Administrator] --> C

    C --> D[Expo Router]
    C --> E[Authentication Context]
    C --> F[Reusable UI Components]

    D --> G[Application Screens]
    G --> H[Service Layer]
    G --> I[Realtime Hook]

    E --> J[Supabase Client]
    H --> J
    I --> J

    J --> K[Supabase Authentication]
    J --> L[PostgreSQL Database]
    J --> M[Private Cloud Storage]
    J --> N[Supabase Realtime]
    J --> O[Edge Function]

    L --> P[Row Level Security]
    L --> Q[Database Functions]
    O --> K
    O --> L
```

### Presentation Layer

Contains application screens, navigation layouts, reusable UI components, form validation, and styling.

### State Management Layer

Uses React Context API and React Hooks to manage authentication state, user information, loading states, and application interactions.

### Service Layer

Separates backend operations from application screens.

Services handle:

- Complaint operations.
- Administrative complaint management.
- Complaint photo management.
- Similar issue reporting.
- Feedback submission.
- Student management.
- Profile photo management.

### Backend Layer

Supabase provides authentication, persistent data storage, realtime subscriptions, private file storage, and server-side registration functionality.

Database permissions and Row Level Security policies enforce authorization independently of frontend route protection.

## Application Screens

The application contains 17 main screens.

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
├── .vscode/
│   └── settings.json
├── assets/
│   └── images/
│       ├── campus.png
│       ├── icon.png
│       ├── splash-icon.png
│       ├── favicon.png
│       ├── android-icon-background.png
│       ├── android-icon-foreground.png
│       └── android-icon-monochrome.png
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
│   │   ├── ProfileAvatar.js
│   │   ├── StatsCard.js
│   │   ├── StatusBadge.js
│   │   └── StudentCard.js
│   ├── constants/
│   │   └── colors.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── hooks/
│   │   └── useRealtime.js
│   ├── lib/
│   │   └── supabase.js
│   └── services/
│       ├── complaintService.js
│       ├── adminComplaintService.js
│       ├── photoService.js
│       ├── profilePhotoService.js
│       ├── similarReportService.js
│       ├── feedbackService.js
│       └── studentService.js
├── supabase/
│   ├── schema.sql
│   ├── config.toml
│   └── functions/
│       ├── deno.json
│       ├── deno.lock
│       └── register-student/
│           └── index.ts
├── .env.example
├── .gitignore
├── app.json
├── eas.json
├── package.json
├── package-lock.json
└── README.md
```

The initial local mock data files have been removed. Application data is retrieved from Supabase.

## Database Design

The application uses five main PostgreSQL tables.

| Table | Purpose |
|---|---|
| profiles | User roles, personal information, academic details, account status, and profile photo paths |
| complaints | Campus maintenance complaint information |
| similar_reports | Records of students reporting similar issues |
| feedback | Ratings and comments for resolved complaints |
| status_history | Complaint status changes and maintenance verification records |

### Entity Relationship Diagram

```mermaid
erDiagram
    PROFILES ||--o{ COMPLAINTS : submits
    PROFILES ||--o{ SIMILAR_REPORTS : reports
    PROFILES ||--o{ FEEDBACK : provides
    PROFILES ||--o{ STATUS_HISTORY : updates

    COMPLAINTS ||--o{ SIMILAR_REPORTS : receives
    COMPLAINTS ||--o| FEEDBACK : receives
    COMPLAINTS ||--o{ STATUS_HISTORY : maintains

    PROFILES {
        uuid id PK
        text name
        text email
        text role
        text roll_no
        text department
        int semester
        text status
        text avatar_path
        timestamp created_at
    }

    COMPLAINTS {
        uuid id PK
        bigint complaint_no
        uuid student_id FK
        text title
        text category
        text building
        text location
        text description
        text photo_path
        text status
        timestamp created_at
        timestamp updated_at
    }

    SIMILAR_REPORTS {
        uuid id PK
        uuid complaint_id FK
        uuid student_id FK
        timestamp created_at
    }

    FEEDBACK {
        uuid id PK
        uuid complaint_id FK
        uuid student_id FK
        int rating
        text comments
        timestamp created_at
    }

    STATUS_HISTORY {
        uuid id PK
        uuid complaint_id FK
        uuid updated_by FK
        text old_status
        text new_status
        text staff_name
        text remarks
        boolean verified
        timestamp created_at
    }
```

### Database Constraints

The database includes:

- UUID-based primary keys.
- Foreign key relationships.
- Unique email addresses.
- Unique student roll numbers.
- Automatically generated complaint numbers.
- Valid role and account status constraints.
- Valid complaint status constraints.
- Semester validation.
- Feedback rating validation.
- Duplicate feedback prevention.
- Duplicate similar report prevention.
- Maintenance verification constraints.
- Database indexes and timestamps.

## Authentication and Authorization

FixMyCampus uses Supabase Authentication for email and password-based login.

The authentication module supports:

- Required field validation.
- Email format validation.
- Invalid credential handling.
- Password visibility control.
- Authentication loading states.
- Dynamic user profile retrieval.
- Role identification.
- Protected routes.
- Active account validation.
- Session restoration.
- Logout confirmation.

Authentication state is managed centrally through `AuthContext.js`.

Student and administrator routes are protected using their respective Expo Router layout files.

Frontend route protection is supported by database-level authorization, ensuring that hiding a screen is not the only access control mechanism.

## Session Management

Authentication sessions are maintained across application restarts.

The application uses:

- AsyncStorage for native mobile session persistence.
- Browser storage for web session persistence.
- Supabase authentication state monitoring.
- Automatic authentication token refresh.
- Session restoration during application startup.
- Profile validation before granting access.
- Realtime profile change monitoring.
- Periodic profile verification.

When an account becomes inactive, the application revokes access after detecting the account status change.

Profile verification also occurs when the application returns to the foreground and at regular 30-second intervals.

## Database Security

Row Level Security is enabled on all five application tables.

Security mechanisms include:

- Role-based authorization.
- Active account verification.
- Ownership-based access restrictions.
- Restricted table-level permissions.
- Restricted column-level permissions.
- Protection against unauthorized role modification.
- Protection against direct complaint status modification.
- Restricted access to complaint history.
- Restricted access to feedback.
- Prevention of unauthorized student registration.
- Private image storage.
- Server-side validation of sensitive operations.

Anonymous users are not granted direct access to application tables.

Students cannot directly modify complaint status or register other users.

Administrative operations are restricted to authorized active administrators.

### Database Functions

#### is_admin()

Verifies whether the authenticated user has an active administrator profile.

#### is_student()

Verifies whether the authenticated user has an active student profile.

#### update_complaint_status()

Provides a controlled operation for updating complaint status.

The function:

- Verifies administrator authorization.
- Checks complaint existence.
- Validates the requested status.
- Prevents redundant status updates.
- Prevents reopening resolved complaints.
- Requires maintenance staff information.
- Requires maintenance remarks.
- Requires verification before resolution.
- Updates the complaint timestamp.
- Records the status change in the history table.

Complaint updates and history insertion occur within the same database transaction context.

#### update_profile_avatar()

Provides a controlled operation for updating or removing a user's profile picture reference.

The function:

- Verifies authentication.
- Checks account status and role.
- Validates image ownership.
- Checks that the referenced storage object exists.
- Updates the user's profile picture path.
- Supports removal of the profile picture reference.

## Cloud Storage and Photo Management

FixMyCampus uses private Supabase Storage buckets.

### Complaint Photographs

Students can:

- Capture a photograph using the device camera.
- Select a photograph from the gallery.
- Preview the selected photograph.
- Remove the selected photograph before submission.
- Upload a photograph with a complaint.

Authorized users can view complaint photographs according to storage access policies.

### Profile Photographs

Students and administrators can:

- Upload a profile picture.
- Change an existing profile picture.
- Remove their profile picture.
- View initials when no profile picture is available.

### Storage Configuration

| Property | Configuration |
|---|---|
| Bucket visibility | Private |
| Maximum image size | 5 MB |
| Supported formats | JPEG, PNG, WebP |
| Image access | Temporary signed URLs |
| Signed URL validity | 600 seconds |
| Ownership | User-specific storage paths |

Image uploads include file type and size validation.

Removing a profile picture clears its database reference. Automatic cleanup of previously uploaded, unreferenced profile images is not currently implemented.

## Edge Function — Student Registration

Administrator-controlled student registration is implemented using a Supabase Edge Function.

Function name:

```text
register-student
```

Source location:

```text
supabase/functions/register-student/index.ts
```

### Registration Workflow

```mermaid
flowchart TD
    A[Administrator submits registration form] --> B[Frontend validation]
    B --> C[Invoke Edge Function]
    C --> D[Validate authentication token]
    D --> E[Verify active administrator role]
    E --> F[Validate student information]
    F --> G[Check duplicate email and roll number]
    G --> H[Create authentication account]
    H --> I[Create student profile]
    I --> J{Profile creation successful?}
    J -->|Yes| K[Return success response]
    J -->|No| L[Attempt authentication account cleanup]
    L --> M[Return error response]
```

The Edge Function performs:

- Authentication token verification.
- Administrator role verification.
- Active account validation.
- Server-side input validation.
- Duplicate email checking.
- Duplicate roll number checking.
- Password validation.
- Authentication account creation.
- Student profile creation.
- Error handling and cleanup attempts.

Privileged backend credentials are used only within the server-side environment.

The service role key is never included in the client application.

## Realtime Data Synchronization

Supabase Realtime is enabled for the following application tables:

| Table | Synchronization Purpose |
|---|---|
| profiles | Profile changes and account status |
| complaints | Complaint creation and status updates |
| similar_reports | Similar issue reporting |
| feedback | Feedback updates |
| status_history | Complaint progress and history |

The reusable realtime hook is implemented in:

```text
src/hooks/useRealtime.js
```

Relevant screens subscribe to database changes and retrieve updated information when necessary.

The implementation includes:

- Screen-aware subscriptions.
- Subscription cleanup.
- Data refresh after subscription establishment.
- Relevant record filtering.
- Loading and error states.
- Manual refresh and retry mechanisms.

Realtime subscriptions respect database authorization policies.

### Cross-Device Example

1. A student submits a complaint from an Android device.
2. The complaint is stored in Supabase.
3. The administrator interface receives a database change event.
4. The administrator interface retrieves updated complaint data.
5. The administrator updates the complaint status.
6. The student interface receives the corresponding update.
7. The student views the latest complaint progress.

## Complaint Management Workflow

```mermaid
flowchart TD
    A[Student reports campus issue] --> B[Pending]
    B --> C[Administrator reviews complaint]
    C --> D[In Progress]
    D --> E[Maintenance work completed]
    E --> F[Administrator verifies maintenance]
    F --> G[Resolved]
    G --> H[Student submits feedback]

    C -->|Maintenance already verified| G
```

### Complaint Statuses

| Status | Description |
|---|---|
| Pending | Complaint submitted and awaiting administrative action |
| In Progress | Complaint is being addressed |
| Resolved | Maintenance work has been verified and the issue resolved |

A pending complaint may also be resolved directly when the required maintenance verification has been completed.

Resolved complaints cannot be reopened through the current status update workflow.

### Complaint Categories

- Electrical
- Water Supply
- Cleanliness
- Classroom Equipment
- Internet
- Other

### Similar Issue Reporting

Students can report a similar issue against an existing unresolved complaint submitted by another student.

This helps reduce duplicate complaints and provides administrators with information about recurring campus issues.

Duplicate similar reports from the same student for the same complaint are prevented.

### Feedback

Students can submit feedback after their own complaint has been resolved.

Feedback includes:

- Rating from 1 to 5.
- Written comments.

Only one feedback record is permitted per complaint.

## User Interface and Experience

The application includes:

- Separate student and administrator dashboards.
- Consistent application color theme.
- Reusable buttons, inputs, cards, and status badges.
- Tab-based navigation.
- Dynamic complaint statistics.
- Search and filtering.
- Loading indicators.
- Empty states.
- Error messages and retry options.
- Form validation.
- Confirmation dialogs.
- Image previews.
- Safe area handling.
- Keyboard-aware authentication forms.
- Accessibility labels on relevant interactive elements.

The application interface was refined throughout development and manually tested on web and Android.

## Installation and Setup

### Prerequisites

- Node.js compatible with the project's Expo SDK.
- npm.
- Git.
- Supabase account.
- Web browser for web development.
- Compatible Expo Go application or Android emulator for development testing.
- EAS CLI for cloud-based application builds.
- Supabase CLI for Edge Function deployment.

### 1. Clone the Repository

```bash
git clone https://github.com/hafsa-sh/FixMyCampus.git
```

### 2. Navigate to the Project Directory

```bash
cd FixMyCampus
```

### 3. Install Dependencies

```bash
npm ci
```

Use the existing package lock file to install the project's recorded dependency versions.

Avoid upgrading Expo dependencies independently without checking SDK compatibility.

### 4. Configure Supabase

Create a Supabase project.

Configure the following:

- Enable the Data API.
- Enable email-based authentication.
- Disable public user registration.
- Disable anonymous authentication.
- Configure database permissions and security policies.

### 5. Configure the Database

Open the SQL Editor in the Supabase dashboard.

Review the database schema located at:

```text
supabase/schema.sql
```

For a new Supabase project, execute the schema after reviewing its requirements.

The schema contains:

- Database table definitions.
- Primary and foreign key constraints.
- Unique and check constraints.
- Database indexes.
- Row Level Security policies.
- Table-level and column-level permissions.
- Security helper functions.
- Complaint status update function.
- Profile picture update function.
- Storage configuration and policies.
- Realtime publication configuration.

The schema reflects the application's implemented database design.

A complete fresh-project setup has not yet been independently verified.

Do not execute the complete schema again against an already configured database without reviewing existing objects and migration requirements.

### 6. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a template.

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholders with the values from the Supabase dashboard.

The `.env` file is excluded from version control.

Variables prefixed with `EXPO_PUBLIC_` are included in the client application and must not contain private secrets.

Never include service role keys or other privileged credentials in client-side code.

### 7. Configure Cloud Storage

Verify that the private storage buckets for complaint photographs and profile pictures exist.

Ensure that:

- Public access is disabled.
- The maximum file size is 5 MB.
- JPEG, PNG, and WebP images are permitted.
- Storage policies enforce authorized access and ownership.

### 8. Create the Initial Administrator

Create an administrator account through Supabase Authentication.

Confirm the email address and create a corresponding record in the `public.profiles` table.

The profile ID must match the authentication user's UUID.

Example administrator profile:

| Field | Value |
|---|---|
| name | Administrator |
| email | admin@example.com |
| role | admin |
| roll_no | NULL |
| department | NULL |
| semester | NULL |
| status | Active |
| avatar_path | NULL |

Configure the password securely through Supabase Authentication.

The email shown above is an example and is not a provided login credential.

### 9. Deploy the Registration Edge Function

Authenticate the Supabase CLI:

```bash
supabase login
```

Link the local project to your Supabase project:

```bash
supabase link --project-ref YOUR_PROJECT_REFERENCE
```

Deploy the registration function:

```bash
supabase functions deploy register-student
```

The function performs its own authentication token and administrator authorization checks.

The repository includes function configuration and Deno dependency files.

The registration function is operational in the existing development backend. Redeployment of the final local function configuration to a completely new project requires verification.

After successful deployment, authorized administrators can register students through the application.

### 10. Start the Development Server

```bash
npx expo start
```

Use a compatible Expo Go application or an Android emulator for development testing.

### 11. Run the Web Version

```bash
npx expo start --web
```

Open the generated local URL in a web browser.

The web version has been used for development and cross-device testing. Public web hosting is not configured.

### 12. Verify Expo Dependencies

```bash
npx expo-doctor
```

The project passed all 20 Expo Doctor checks before the Android APK build.

## Android Build and Deployment

FixMyCampus uses Expo Application Services (EAS) for Android application builds.

### Application Configuration

| Property | Value |
|---|---|
| Application name | FixMyCampus |
| Application version | 1.0.0 |
| Android package | com.hafsa.fixmycampus |
| Android version code | 1 |
| Expo SDK | 58 |
| Orientation | Portrait |
| Build service | EAS Build |
| Tested build type | Signed APK |
| Distribution | Internal |

The application configuration is maintained in:

```text
app.json
```

Build profiles are maintained in:

```text
eas.json
```

### Build Profiles

| Profile | Purpose |
|---|---|
| development | Development client configuration |
| preview | Internal distribution using an Android APK |
| production | Production distribution using an Android App Bundle |

The preview profile has been successfully used to generate a signed Android APK.

The production profile has been configured and reviewed.

The development profile is retained for future development-client setup and has not been independently built or tested.

### Application Branding

The Android build includes:

- Custom application icon.
- Adaptive Android icon.
- Monochrome Android icon.
- Custom splash screen.
- Application name and version.
- Web favicon.

### Android Permissions

The application configuration includes permissions for:

- Camera access.
- Internet access.

Photo selection uses the image picker and platform-specific permission handling.

Unnecessary microphone and system overlay permissions are blocked in the Expo application configuration.

### EAS Environment Variables

The following client configuration variables are required:

```text
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

These variables have been configured for the preview and production EAS environments.

Both environments currently connect to the same Supabase backend.

### Generate an Android APK

Install EAS CLI:

```bash
npm install -g eas-cli
```

Authenticate with Expo:

```bash
eas login
```

For a new Expo project, configure or link the project using:

```bash
eas init
```

Review the build configuration and configure the required EAS environment variables.

Generate the Android APK:

```bash
eas build --platform android --profile preview
```

EAS Build handles the cloud build process and Android application signing using the configured credentials.

### Existing Android Build

A signed Android APK has been successfully generated.

[View Android APK Build on EAS](https://expo.dev/accounts/hafsa_shahbaz/projects/FixMyCampus/builds/d9703c51-51bc-422e-9bf8-ef5225ee04c2)

Access to the build page may depend on Expo account permissions.

### APK Installation

1. Download the generated APK.
2. Transfer it to an Android device if necessary.
3. Allow installation from the relevant trusted file source.
4. Install FixMyCampus.
5. Open the application from the device's application launcher.
6. Login using an authorized account.

The application runs independently of Expo Go and the local Metro development server.

Internet connectivity is required for backend functionality.

### Application Signing

Android signing credentials were generated and configured through EAS.

Private signing credentials are not included in the GitHub repository.

The existing signing credentials should be preserved for compatible future application updates.

### Production Android App Bundle

The production build profile is configured to generate an Android App Bundle.

The build command is:

```bash
eas build --platform android --profile production
```

Production AAB generation is currently awaiting confirmation of the final academic submission requirements.

### APK vs AAB

| APK | AAB |
|---|---|
| Directly installable on Android devices | Publishing format used by Google Play |
| Suitable for internal testing | Suitable for production store distribution |
| Generated and tested for FixMyCampus | Production configuration prepared |

### Store Deployment

The Google Play Store submission process has been reviewed conceptually, including:

- Production AAB generation.
- Google Play Console configuration.
- Application signing.
- Store listing assets.
- Application testing tracks.
- Policy and privacy requirements.
- Application review and publication.

App Store Connect, TestFlight, OTA updates, crash reporting, and analytics have also been reviewed as deployment concepts.

Actual Google Play Store publication, iOS builds, OTA update integration, and external analytics integration have not been performed.

## Testing and Verification

The application has undergone manual functional testing, database authorization testing, web testing, Android testing, and cross-device synchronization testing.

### Authentication Testing

| Test | Result |
|---|---|
| Student login | Passed |
| Administrator login | Passed |
| Invalid credentials | Passed |
| Empty field validation | Passed |
| Invalid email validation | Passed |
| Inactive account login restriction | Passed |
| Protected route access | Passed |
| Cross-role access restriction | Passed |
| Session persistence | Passed |
| Logout functionality | Passed |
| Automatic access revocation | Passed |

### Student Functionality Testing

| Test | Result |
|---|---|
| Dynamic dashboard statistics | Passed |
| Complaint submission | Passed |
| Complaint submission without photograph | Passed |
| Gallery image selection | Passed |
| Camera image capture | Passed |
| Existing complaint browsing | Passed |
| Similar issue reporting | Passed |
| Personal complaint tracking | Passed |
| Complaint details | Passed |
| Complaint status history | Passed |
| Feedback submission | Passed |
| Profile picture management | Passed |

### Administrator Functionality Testing

| Test | Result |
|---|---|
| Dynamic dashboard statistics | Passed |
| Complaint listing | Passed |
| Complaint filtering | Passed |
| Complaint details | Passed |
| Complaint photograph viewing | Passed |
| Reporter information | Passed |
| Similar report monitoring | Passed |
| Feedback viewing | Passed |
| Complaint status updates | Passed |
| Maintenance verification | Passed |
| Complaint history | Passed |
| Student registration | Passed |
| Student search | Passed |
| Student information updates | Passed |
| Student account deactivation | Passed |
| Student account reactivation | Passed |
| Profile picture management | Passed |

### Database and Security Verification

Database verification included:

- Row Level Security configuration.
- Table and column permission restrictions.
- Active and inactive account authorization.
- Student and administrator role restrictions.
- Duplicate feedback prevention.
- Duplicate similar report prevention.
- Unauthorized complaint status update prevention.
- Maintenance verification requirements.
- Complaint photo ownership validation.
- Profile picture reference ownership validation.
- Unauthorized profile picture reference modification prevention.
- Database relationship and consistency checks.

These checks cover selected authorization scenarios and are not a comprehensive security audit.

### Realtime Testing

The following scenarios were manually tested:

- New complaint synchronization.
- Complaint status synchronization.
- Similar report synchronization.
- Feedback synchronization.
- Profile information synchronization.
- Account deactivation and access revocation.
- Account reactivation.
- Network reconnection and data refresh.

### Standalone Android APK Testing

The signed APK was installed on a physical Android device and tested independently of the development server.

| Test Group | Passed | Total |
|---|---:|---:|
| Student functionality | 14 | 14 |
| Administrator functionality | 16 | 16 |
| Cross-device and realtime | 8 | 8 |
| Final standalone verification | 10 | 10 |
| **Total** | **48** | **48** |

**Standalone manual test pass rate: 100%.**

Final standalone verification included:

- Application name.
- Application icon.
- Splash screen.
- Welcome and login screens.
- Layout and navigation.
- Camera and gallery permissions.
- Network error handling.
- Application restart.
- Independent operation without Expo Go or Metro.
- Unexpected crash observation during testing.

The reported results represent developer-performed manual testing. They do not represent automated test coverage or exhaustive compatibility testing across all Android devices.

### Dependency Verification

The project passed:

```text
20/20 Expo Doctor checks
```

A dependency audit reported moderate transitive dependency advisories. Forced dependency changes that could introduce Expo SDK incompatibility were avoided.

## Known Limitations and Future Enhancements

The core academic project functionality is implemented. The following limitations and potential enhancements remain:

- Internet connectivity is required for backend operations.
- Full offline complaint submission is not implemented.
- Push notifications are not implemented.
- Automated test suites are not included.
- Exhaustive Android device compatibility testing has not been performed.
- A complete fresh Supabase project setup requires verification.
- Some direct Storage API authorization edge cases require further testing.
- Automatic cleanup of unused profile photographs is not implemented.
- Concurrent operation and network failure edge cases require further stress testing.
- Compatible fixes for reported dependency advisories should be reviewed when available.
- Separate staging and production backends are not configured.
- Production AAB generation is awaiting academic requirement confirmation.
- Public Play Store publication has not been performed.
- iOS builds have not been generated.
- EAS Update is not configured.
- External crash reporting and analytics are not integrated.

Potential future enhancements include push notifications, offline synchronization, maintenance staff accounts, advanced reporting, automated testing, and public store deployment.

## Application Screenshots

Application screenshots are available in the repository's screenshots directory:

[View Application Screenshots](./screenshots)

The existing screenshots document the initial interface and navigation deliverable.

Final functional application screenshots and standalone deployment evidence can be added separately.

## Development Deliverables

### Deliverable 1 — UI Implementation and Navigation

**Status: Completed**

- All 17 planned application screens.
- Student and administrator navigation.
- Reusable UI components.
- Initial interface design.
- Local demonstration data.
- Form validation.
- Search and filtering.
- Complaint workflow previews.
- Student management workflow previews.

### Deliverable 2 — Backend Integration and Functionality

**Status: Core implementation completed**

- [x] Supabase project configuration.
- [x] Database schema implementation.
- [x] Authentication and authorization.
- [x] Session persistence.
- [x] Role-based route protection.
- [x] Dynamic student dashboard.
- [x] Persistent complaint submission.
- [x] Complaint photo attachments.
- [x] Existing complaint listings.
- [x] Personal complaint tracking.
- [x] Dynamic complaint details.
- [x] Similar issue reporting.
- [x] Feedback submission.
- [x] Dynamic administrator dashboard.
- [x] Administrator complaint management.
- [x] Complaint status updates.
- [x] Maintenance verification.
- [x] Complaint status history.
- [x] Student registration Edge Function.
- [x] Dynamic student management.
- [x] Student account activation and deactivation.
- [x] Realtime data synchronization.
- [x] Profile picture management.
- [x] Final UI and UX refinements.
- [x] Manual functional testing.
- [x] Database authorization testing.
- [x] Android build configuration.
- [x] Signed Android APK generation.
- [x] Physical Android device installation.
- [x] Standalone Android application testing.
- [x] Project README documentation.
- [ ] Final functional screenshots and deployment evidence.
- [ ] Complete fresh backend setup verification.
- [ ] Production AAB generation, subject to academic requirements.

## Developer Information

| Field | Details |
|---|---|
| Developer | Hafsa Shahbaz |
| Roll Number | BSEF24M022 |
| Degree | BS Software Engineering |
| University | University of the Punjab |
| Faculty | Faculty of Computing and Information Technology |
| Course | Mobile Application Development |
| Project | FixMyCampus |
| Version | 1.0.0 |

GitHub Repository:

https://github.com/hafsa-sh/FixMyCampus

## Final Project Status

FixMyCampus is a functional campus maintenance issue reporting and management application with an integrated Supabase backend.

The student and administrator modules, authentication, complaint management, student registration, photo management, realtime synchronization, and core security mechanisms have been implemented.

A signed standalone Android APK has been successfully generated and installed on a physical Android device.

All 48 final standalone manual test cases were reported as passed.

The application is prepared for academic demonstration, with final submission evidence and any additional deployment requirements subject to completion and instructor confirmation.

---

Developed as an academic project for the Mobile Application Development course at the University of the Punjab.
