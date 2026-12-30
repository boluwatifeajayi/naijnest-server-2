# NaijaNest AI - Backend Server

NaijaNest AI is the premier AI-powered Nigerian real estate intelligence platform. This is the backend API service (`naijnest-server-2`) that powers the NaijaNest AI client application. It provides a robust, data-driven architecture that combines traditional real estate logic with advanced OpenAI GPT-4o integrations to offer unparalleled market insights for Lagos, Abuja, and beyond.

## 🌟 Overview

The NaijaNest AI backend is built with Node.js, Express, and MongoDB. It acts as the central brain of the application, handling everything from user authentication and property listings to generating deep, context-aware AI insights using live market data benchmarks. 

The application is structured around a service-oriented architecture where raw data from the database is fed into OpenAI services to generate highly accurate, locally-aware analysis.

## ✨ Core Features

### AI Engine (OpenAI Integration)
- **Dynamic Market Context Builder**: Continually aggregates the latest rent averages, fees, and yields from the database into a Nigerian market context string, ensuring the AI never hallucinates prices.
- **Listing Price Insight**: Real-time evaluation of proposed listing prices for landlords/agents, offering verdicts (competitive, overpriced, etc.), market comparisons, and actionable tips.
- **Deep Property Analysis**: Generates comprehensive breakdown for any property, including investment potential, lifestyle match, pricing verdicts, area highlights, and hidden upfront costs (agency, legal, caution, service charge).
- **Smart Natural Language Search**: Allows users to search for properties conversationally (e.g., "I want a 2-bed in Yaba under 3M"), automatically extracting intents and falling back to relaxed constraints if exact matches aren't found.
- **Neighborhood Insights**: Generates localized, brutally honest summaries of neighborhoods (e.g., traffic reality, resident demographics, vibe score).

### Property & Data Management
- **Property Listings**: Full CRUD operations for sales, rentals, and shortlets.
- **Neighborhood Intelligence**: Extensive data models storing average rents across different property types, safety scores, commute times, and yields.

### User System
- **Authentication**: JWT-based secure user authentication (Register, Login).
- **Saved Properties**: Endpoints allowing authenticated users to save and retrieve their favorite listings.

## 🛠️ Tech Stack

- **Runtime Environment:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose (ODM)
- **AI Integration:** OpenAI API SDK (GPT-4o)
- **Security & Validation:** JWT (jsonwebtoken), bcryptjs, express-validator
- **Language:** TypeScript

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Database (Local or MongoDB Atlas)
- OpenAI API Key

### Installation

1. Clone the repository and navigate to the server directory:
   ```bash
   cd naijnest-server-2
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root of the server directory and provide the following variables:
   ```env
   PORT=8001
   NODE_ENV=development
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_REFRESH_SECRET=a_different_secret_key
   JWT_EXPIRES_IN=30d
   OPENAI_API_KEY=your_openai_api_key
   CLIENT_URL=http://localhost:5173
   # Needed for property image uploads
   AWS_ACCESS_KEY_ID=your_aws_access_key_id
   AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=your_bucket_name
   ```

4. Database Seeding (Optional but recommended):
   You can populate your database with initial Lagos Mainland Area Intelligence data and sample properties using the included seed scripts.
   ```bash
   npx ts-node src/seed/seedAreaIntelligence.ts
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The API will now be accessible at `http://localhost:8001/api`.

## 📂 Directory Structure

- `/src/controllers` - Request handlers for routes (e.g., `ai.controller.ts`, `property.controller.ts`)
- `/src/models` - Mongoose database schemas (`Property.ts`, `Neighborhood.ts`, `User.ts`)
- `/src/routes` - API route definitions
- `/src/services` - Core business logic, notably `openai.service.ts`
- `/src/middleware` - Auth protection, rate limiting, and error handling
- `/src/utils` - Helper functions, query builders, and API response formatters

## 🔒 Security & Performance
- Uses Express Rate Limit to prevent abuse, particularly on expensive AI endpoints.
- Error handling middleware ensures consistent, predictable JSON responses.
- Passwords are encrypted utilizing bcryptjs.
