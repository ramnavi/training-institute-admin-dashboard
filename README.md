# Training Institute Admin Management System

A full-stack admin dashboard for managing student enquiries, follow-ups, student payment records, and enquiry status.

## Project Overview 

This system helps a training institute manage student enquiries and payment information through a centralized admin dashboard.

The admin can:

- Securely log in using JWT authentication
- View student enquiries
- Search and filter enquiries
- Update enquiry status
- Schedule follow-ups
- Add admin notes
- View enquiry details
- Delete enquiries
- Manage student payments
- Add, edit, and delete payments
- Filter payments by status and payment method
- Track total fees, collected amount, and pending amount
- View dashboard statistics and charts
- Logout securely

## Features

### Admin Authentication

- Admin login
- JWT-based authentication
- Protected API endpoints
- Session expiration handling
- Secure logout

### Enquiry Management

- View all enquiries
- Search by student name, parent name, phone, batch, or experience
- Filter by batch
- Filter by experience
- Filter by enquiry status
- Pagination
- View detailed enquiry information
- Delete enquiries

### Enquiry Status Management

Supported statuses:

- New
- Contacted
- Converted
- Closed

The dashboard automatically updates status statistics and conversion rate.

### Follow-up Management

Admins can:

- Set follow-up date and time
- Add admin notes
- Update existing follow-ups
- View upcoming follow-ups

### Payment Management

Admins can:

- Add payment records
- Edit payment records
- Delete payment records
- Search payments
- Filter by payment status
- Filter by payment method

Payment information includes:

- Total fee
- Amount paid
- Balance
- Payment status
- Payment method
- Payment date
- Notes

### Dashboard Analytics

The dashboard displays:

- Total enquiries
- Morning batch count
- Evening batch count
- Beginner count
- Some Experience count
- Experienced count
- New enquiries
- Contacted enquiries
- Converted enquiries
- Closed enquiries
- Conversion rate
- Total fees
- Total collected amount
- Total pending amount
- Total payment records

Charts are used to visualize batch, experience, and enquiry-status distributions.

## Technology Stack

### Frontend

- HTML5
- CSS3
- JavaScript
- Chart.js

### Backend

- Python
- FastAPI
- REST API
- JWT Authentication

### Database

- MySQL

## API Integration

The frontend communicates with the backend through REST APIs.

Example endpoints:

### Authentication

POST /api/admin/login

### Enquiries

GET    /api/enquiries
PUT    /api/enquiries/{id}/status
PUT    /api/enquiries/{id}/follow-up
DELETE /api/enquiries/{id}

### Payments

GET    /api/payments
POST   /api/payments
PUT    /api/payments/{id}
DELETE /api/payments/{id}
GET    /api/payments/statistics

### Security

JWT authentication
Protected admin routes
Authorization header for API requests
Automatic handling of expired sessions
Admin logout removes the stored authentication token
Validation

### The system validates:

Required enquiry IDs
Payment amounts
Total fee values
Amount paid values
Payment amount cannot exceed total fee
Valid follow-up dates
How to Run
Backend

### Start the FastAPI backend:

uvicorn main:app --reload --port 8000

## The backend runs on:

http://127.0.0.1:8000

## Frontend

Open the frontend using your configured local server.

The admin dashboard communicates with the backend through:

http://127.0.0.1:8000

## Testing

The following functionality was tested successfully:

Admin login
Dashboard loading
Enquiry search
Enquiry filters
Enquiry status updates
Follow-up creation/update
Enquiry deletion
Payment creation
Payment editing
Payment deletion
Payment search
Payment status filtering
Payment method filtering
Dashboard statistics
Logout
Authentication protection

### Project Result

The completed system provides a centralized interface for managing student enquiries, follow-ups, enquiry statuses, and payment information while giving administrators useful dashboard statistics and visual analytics.   

