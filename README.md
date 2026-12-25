# HelpSphere – IT Support & Issue Tracking System

A full-stack MERN application that centralizes IT support requests, manages ticket assignments and helps organizations track and resolve technical issues efficiently.

## 1. Project Overview

HelpSphere solves the problem of managing IT support requests through scattered emails and informal communication.

It provides a centralized platform where employees can raise tickets, administrators can assign technicians, and technicians can resolve issues while maintaining clear communication and ticket history.

### User Roles

| Role | Responsibilities |
|---|---|
| Employee | Create tickets, track progress, add comments, upload attachments and close resolved tickets |
| Admin | Manage technicians, view all tickets, assign/reassign tickets and monitor analytics |
| Technician | View assigned tickets, update status, add comments/internal notes and resolve issues |

## 2. Key Features

- **Authentication:** Registration, login, logout, JWT authentication and password management.
- **Role-Based Access Control:** Separate permissions and dashboards for Admin, Technician and Employee.
- **Ticket Management:** Create, view, assign, update, resolve, close and reopen tickets.
- **Technician Management:** Create technician accounts and reset temporary passwords.
- **Comments:** Public communication and private internal support notes.
- **Attachments:** Upload and retrieve ticket-related documents.
- **Notifications:** In-app notification management.
- **SLA Management:** Deadline monitoring and overdue ticket tracking.
- **Activity Tracking:** Maintain records of important application activities.
- **Dashboards and Analytics:** Role-specific statistics, ticket status and technician workload.

## 3. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Frontend development and build tool |
| JavaScript (ES6+) | Application logic |
| Tailwind CSS / CSS | Responsive styling |
| React Router | Navigation and protected routes |
| Axios | Backend API communication |
| Context API | Shared authentication and application state |
| Formik + Yup | Form management and validation |
| Lucide React | UI icons |

### Backend and Database

| Technology | Purpose |
|---|---|
| Node.js | Backend JavaScript runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database schemas and operations |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Joi | Backend request validation |
| Multer | File upload handling |
| Cloudinary | Attachment storage |
| Nodemailer | Email functionality where configured |

**Development tools:** Git, GitHub, VS Code and Postman.

## 4. Application Architecture

HelpSphere follows a modular client-server architecture.

```text
React Frontend
      |
   Axios
      |
Express REST APIs
      |
   Middleware
(Authentication, Authorization,
 Validation, Error Handling)
      |
   Controllers
      |
    Services
      |
   Mongoose
      |
  MongoDB Atlas
```

### Backend Structure

The backend follows a layered architecture:

- **Routes:** Define API endpoints.
- **Middleware:** Handle authentication, role permissions, validation and file uploads.
- **Controllers:** Process HTTP requests and responses.
- **Services:** Implement business logic and database operations.
- **Models:** Define MongoDB document structures.
- **Utils:** Provide reusable utilities and error-handling functions.

### Project Structure

```text
HelpSphere/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── features/
│       │   ├── employee/
│       │   ├── admin/
│       │   ├── technician/
│       │   └── auth/
│       ├── hooks/
│       ├── layouts/
│       ├── routes/
│       └── services/
│
└── server/
    ├── config/
    ├── models/
    ├── routes/
    ├── controllers/
    ├── services/
    ├── middleware/
    ├── validators/
    ├── utils/
    ├── jobs/
    ├── scripts/
    └── tests/
```

## 5. Database Models

MongoDB collections are managed using Mongoose.

| Model | Purpose |
|---|---|
| User | Stores user details, roles, departments and account information |
| Ticket | Stores issue details, priority, status, assignments and status history |
| Category | Stores ticket categories |
| Comment | Stores public comments and internal notes |
| Attachment | Stores file metadata and Cloudinary references |
| Notification | Stores user notifications |
| SLAPolicy | Stores service-level agreement policies |
| Activity | Records important application activities |

### Important Ticket Fields

- `ticketNumber`
- `title`
- `description`
- `category`
- `priority`
- `status`
- `createdBy`
- `assignedTo`
- `assignedBy`
- `assignedAt`
- `resolutionNotes`
- `statusHistory`

### Ticket Lifecycle

```text
Open → Assigned → In Progress → Resolved → Closed
```

Ticket transitions are controlled through backend business logic and role-based permissions.

## 6. REST API Endpoints

All backend APIs are organized under `/api`.

| Module | Base Endpoint | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Registration, login and authentication |
| Users | `/api/users` | Technician account management |
| Tickets | `/api/tickets` | Ticket management and assignment |
| Categories | `/api/categories` | Category management |
| Comments | `/api/comments` | Comments and internal notes |
| Attachments | `/api/attachments` | File uploads and retrieval |
| Notifications | `/api/notifications` | Notification management |
| Dashboard | `/api/dashboard` | Dashboard statistics |
| SLA | `/api/sla` | SLA policy management |
| Activity | `/api/activity` | Activity tracking |

### Important API Operations

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/categories` | Get categories |
| GET | `/api/tickets/my-tickets` | Get employee tickets |
| GET | `/api/tickets/assigned` | Get technician's assigned tickets |
| GET | `/api/tickets/:ticketId` | Get ticket details |
| PATCH | `/api/tickets/:ticketId/status` | Update ticket status |
| GET | `/api/comments/:ticketId` | Get ticket comments |
| POST | `/api/comments/:ticketId` | Add comment or internal note |
| GET | `/api/attachments/:ticketId` | Get ticket attachments |
| POST | `/api/attachments/:ticketId` | Upload attachment |
| POST | `/api/users/:userId/reset-password` | Reset technician password |

## 7. Authentication, Validation and Error Handling

### Authentication and Authorization

- JWT-based authentication for protected API access.
- Password hashing using bcryptjs.
- Role-based middleware for Admin, Technician and Employee permissions.
- Backend ownership and assignment checks to prevent unauthorized ticket access.
- Forced password change for technicians using temporary passwords.

### Validation

- Formik and Yup for frontend form validation.
- Joi for backend request validation.
- Required field and data format checks.
- Ticket title: 5–150 characters.
- Ticket description: 10–3000 characters.
- Priority restricted to critical, high, medium or low.
- File uploads restricted to supported formats and a maximum size of 5 MB.

### Error Handling

- Centralized Express error-handling middleware.
- Reusable asynchronous request handling.
- Appropriate API error responses.
- Frontend loading, success and error states.
- Toast notifications for user feedback.
- Validation for invalid requests, unauthorized access and file uploads.

## 8. Setup and Installation

### Prerequisites

- Node.js and npm
- MongoDB Atlas
- Cloudinary account
- Git

### Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd HelpSphere
```

### Install Backend Dependencies

```bash
cd server
npm install
```

### Start Backend

Configure the required environment variables and run:

```bash
npm run dev
```

### Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend API URL to point to the backend.

### Start Frontend

```bash
npm run dev
```

Open the local URL provided by Vite, usually `http://localhost:5173`.

## 9. Testing

Major application workflows are tested through frontend interactions and API testing using Postman.

Important scenarios include:

- User registration and login.
- Role-based access restrictions.
- Employee ticket creation and tracking.
- Admin ticket assignment and technician management.
- Technician status updates and resolution.
- Comments and internal notes.
- Attachment upload and retrieval.
- Ticket closure and reopening.
- Invalid input and unauthorized requests.

Backend automated test files are organized under the `server/tests` directory.

## 10. Screenshots and Demonstration

Application screenshots can be found in the `screenshots/` directory.

Recommended screens:
- Login and registration
- Employee dashboard
- Admin dashboard
- Ticket assignment
- Technician dashboard
- Ticket details, comments and attachments

**GitHub Repository:** [Add repository URL]

**Live Demo:** [Add deployed application URL, if available]

## 11. AI-Assisted Development – Code0

Code0 was used during the assessment activities to assist with understanding, reviewing and validating the HelpSphere application.

The following activities are documented based on actual Code0 sessions:

1. **Architecture Analysis:** Reviewed the MERN project structure, component organization and backend request flow.
2. **Backend Security Review:** Analysed authentication, JWT handling, role-based authorization and API validation.
3. **Frontend API Review:** Examined Axios integration, authentication state and API error handling.
4. **Ticket Workflow Review:** Traced ticket status transitions and identified important testing scenarios.

Code0 suggestions were reviewed against the source code, and application behaviour was independently verified.

## 12. Conclusion

HelpSphere demonstrates a practical full-stack MERN application with modular architecture, REST API integration, MongoDB persistence, role-based access control and real-world IT support workflows.

The project showcases frontend development, backend API design, database integration, validation, error handling, debugging and maintainable code organization.

**Project:** HelpSphere – IT Support & Issue Tracking System  
**Stack:** MongoDB, Express.js, React.js and Node.js  
**Project Type:** Full-Stack Web Application