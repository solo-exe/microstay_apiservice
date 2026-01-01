# MicroStay-API-Service

## 1. Introduction

MicroStayAPIService is the backend API server for the MicroStay platform. It is a robust, scalable, and maintainable server-side application built with the [NestJS](https://nestjs.com/) framework. This service handles the core business logic, data management, and third-party integrations for the MicroStay application, which appears to be a platform for accommodation or hospitality services.

This document provides a technical overview of the project, its architecture, features, and deployment process.

## 2. Core Functionality & Features

Based on your request and common patterns for such applications, the API likely provides the following core functionalities. _Note: This is an inference as the controller source code was not available for a detailed analysis._

- **User Management & Authentication**: Secure user registration, login, and profile management.
- **Payment Processing**: Integration with a payment gateway to handle transactions.
- **Email Notifications**: Sending transactional emails for events like booking confirmations, password resets, etc.
- **Booking/Reservation System**: Endpoints for creating, viewing, updating, and canceling bookings.
- **Property/Listing Management**: Functionality for hosts to manage their property listings.
- **Search & Discovery**: APIs to allow users to search for and filter available stays.

## 3. Technology Stack

The project leverages a modern technology stack to ensure performance and developer productivity.

- **Backend Framework**: [NestJS](https://nestjs.com/) (a progressive Node.js framework for building efficient, reliable and scalable server-side applications).
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Runtime**: [Node.js](https://nodejs.org/) (v18)
- **Database**: The use of a migration script (`npm run migration:run:dist`) implies an SQL or NoSQL database is in use, likely with an ORM/ODM like TypeORM or Mongoose.
- **Process Manager**: PM2 is used in production to manage and keep the application online.

## 4. Key Integrations & Libraries

To deliver its features, the application integrates with several tools and services.

- **Authentication**: Implements a token-based authentication strategy, likely using Passport.js with JWTs (JSON Web Tokens).
- **Payment Integration**: _(Please specify the payment provider, e.g., Stripe, PayPal, Braintree)_.
- **Email Functionality**: _(Please specify the email service, e.g., Nodemailer, SendGrid, Mailgun)_.
- **API Documentation**: _(Please specify the documentation tool, e.g., Swagger/OpenAPI via `@nestjs/swagger`)_.

## 5. Project Structure

The project follows the standard NestJS modular architecture. Code is organized into modules, each responsible for a specific feature domain (e.g., `AuthModule`, `UsersModule`, `BookingsModule`).

```
/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   └── auth.service.ts
│   ├── users/
│   └── ... (other feature modules)
├── dist/  (Compiled JavaScript files)
└── ... (Configuration files, etc.)
```

## 6. Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm
- A running instance of the database used by the project.

### Installation & Setup

1.  **Clone the repository:**

    ```bash
    git clone <repository-url>
    cd MicroStayAPIService
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    Create a `.env` file in the root of the project. You can copy `.env.example` if it exists. Populate it with the necessary configuration for the database, JWT secrets, payment gateway keys, etc.

4.  **Run Database Migrations:**

    ```bash
    npm run migration:run
    ```

5.  **Run the application:**

    ```bash
    # Development mode with watch
    npm run start:dev

    # Production mode
    npm run start:prod
    ```

The server will be running on the port specified in your environment configuration.

## 7. Deployment (CI/CD)

The project is configured for Continuous Deployment to an AWS EC2 instance using GitHub Actions, as defined in `.github/workflows/deploy-staging.yml`.

- **Trigger**: The deployment workflow is triggered on every `push` to the `staging` branch.
- **Workflow Steps**:
  1.  **Checkout & Setup**: The runner checks out the source code and sets up the Node.js v18 environment.
  2.  **Build**: It installs all dependencies (`npm install`) and compiles the TypeScript code into JavaScript (`npm run build`), creating the `dist` directory.
  3.  **Connect & Prepare Server**: It establishes an SSH connection to the EC2 instance. It then ensures the deployment directory (`/var/www/api-service`) exists and has the correct permissions.
  4.  **Deploy Files**: The built application files (excluding `node_modules`, `.git`, etc.) are securely copied to the deployment directory on the EC2 server.
  5.  **Run on Server**: A final SSH command is executed on the server to:
      - Navigate to the deployment directory.
      - Install production-only dependencies (`npm ci --production`).
      - Run database migrations to apply any new schema changes (`npm run migration:run:dist`).
      - Reload the application using PM2 to ensure zero-downtime updates (`pm2 reload`). If the application is not already running, it starts it.

This automated process ensures that the staging environment is always up-to-date with the latest changes from the `staging` branch.
