# Trust Bongo Builders (TBB)

Trust Bongo Builders is a modern, full-stack marketplace platform connecting clients with verified construction professionals and material suppliers in Tanzania. 

## 🚀 Features

*   **Verified Professionals:** Builders and Suppliers must upload a National ID (NIDA) during registration, which is securely reviewed by Admins to prevent fake accounts.
*   **Guest Booking System:** Clients do not need to create an account. They can browse builders, submit a booking request, and receive an email confirmation once the builder accepts.
*   **Admin Control Center:** A secure dashboard for administrators to view uploaded IDs, verify professionals, suspend bad actors, and manage reviews.
*   **Randomized Marketplace:** The homepage dynamically rotates through registered professionals to give everyone fair visibility.
*   **Secure File Serving:** National IDs are stored outside the public directory and are only accessible via a secure API route that verifies the Admin's JWT token.

## 🛠️ Tech Stack

*   **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
*   **Database:** [PostgreSQL](https://www.postgresql.org/) (hosted on Neon)
*   **ORM:** [Prisma 7](https://www.prisma.io/)
*   **Authentication:** JWT (JSON Web Tokens) stored in HTTP-Only cookies, hashed with `bcryptjs`.
*   **Styling:** [Bootstrap 5](https://getbootstrap.com/)
*   **Email:** [Nodemailer](https://nodemailer.com/) (SMTP via Gmail App Passwords)

## 📂 Project Structure

This is a monorepo containing:
*   `web/`: The Next.js frontend and API routes.
*   `packages/db/`: The Prisma database schema and configuration.

## ⚙️ Environment Variables

To run this project, create a `.env` file inside the `web/` directory and add the following:

```env
# Database
DATABASE_URL="postgresql://user:password@host/db_name"

# Auth
JWT_SECRET="your_super_secret_jwt_key"

# Email (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your.email@gmail.com"
SMTP_PASS="your_16_letter_app_password"
EMAIL_FROM="Trust Bongo Builders <your.email@gmail.com>"
