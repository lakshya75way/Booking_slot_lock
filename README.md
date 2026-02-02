# Booking Slot Lock System

This project is a backend system for managing booking slots with a temporary locking mechanism. It ensures that two users cannot book the same slot simultaneously and handles lock expiration automatically.

## How it works

The system uses a state machine to manage slots. A slot can be in one of three states: Available, Locked, or Booked.

1.  **Locking**: When a user wants a slot, they first lock it. This lock is valid for 30 seconds.
2.  **Concurrency**: We use atomic database updates to ensure that if two people try to lock the same slot at the exact same millisecond, only one will succeed.
3.  **Expiration**: If the user doesn't confirm the booking within 30 seconds, the lock expires and the slot becomes available for others to lock again.
4.  **Confirming**: Only the user who holds the active lock can confirm the booking.

## Project Structure

The code is organized into clear layers:

- **Services**: Contains the core logic for managing slot states and business rules.
- **Store**: Handles direct database operations using Prisma, focusing on atomic updates.
- **Controllers**: Manages incoming requests and validates input data using Zod.
- **Routes**: Defines the API endpoints.
- **Domain**: Contains type definitions and pure rules for slot transitions.

## Setup Instructions

### 1. Install dependencies

Run this command in your terminal:

```bash
npm install
```

### 2. Configure environment

Create a .env file with your database connection string:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/booking_system"
PORT=3000
LOCK_DURATION_SECONDS=30
```

### 3. Initialize the database

Set up the tables and seed some initial data:

```bash
npx prisma migrate dev
npx prisma db seed
```

### 4. Start the server

```bash
npm run dev
```

## API Endpoints

### Get all slots

`GET /slots`  
Returns a list of all slots with their current status.

### Get slot state

`GET /slots/:slotId`  
Returns the status and lock details for a specific slot.

### Lock a slot

`POST /slots/:slotId/lock`  
Body: `{ "userId": "string" }`

### Confirm booking

`POST /slots/:slotId/confirm`  
Body: `{ "userId": "string" }`

### Release a lock

`POST /slots/:slotId/release`  
Body: `{ "userId": "string" }`

## Testing

You can use the provided Postman collection or simple cURL commands to test the flow. The system is designed to be idempotent, meaning repeated requests for the same operation won't cause unexpected side effects.
