# SmartBook Full-Stack System

This is the SmartBook Capstone Project for the Software Developer Pre-Recruitment Program.

## Overview
SmartBook is a comprehensive booking and appointment management system with an AI assistant. It integrates three major components:
- **Angular Frontend** (`smartbook-ui`): A responsive, role-based UI built with Angular 17.
- **.NET Core Backend** (`SmartBook.Api`): A robust REST API using Entity Framework Core and MySQL to handle all transactional data and JWT authentication.
- **FastAPI AI Backend** (`smartbook-ai`): An AI microservice powered by Google Gemini and MongoDB, responsible for conversational AI, prompt injection detection, and AI-generated appointment summaries.

## Project Status: 100% Complete 🚀
All 6 assignment modules have been fully implemented, integrated, and verified:
- **Module 1 (Auth)**: Complete. JWT authentication, Role Guards (Admin/Staff/Customer).
- **Module 2 (Services/Staff)**: Complete. Full Admin CRUD forms and Staff scheduling UI.
- **Module 3 (Appointments)**: Complete. Dynamic customer booking flow, conflict validation, and status tracking.
- **Module 4 (AI Chat)**: Complete. Streaming Gemini integration with history tracking and prompt-injection safety layer.
- **Module 5 (AI Summaries)**: Complete. `.NET` triggers FastAPI to generate personalized prep-notes displayed in Angular.
- **Module 6 (Admin Reporting)**: Complete. Visual bar charts, metrics, and a dedicated AI panel fed with real `.NET` data (RAG).

## Getting Started

Due to system environment configurations, please run the following steps manually to start the application:

### 1. Database Setup
Ensure MySQL is running (e.g. via XAMPP on port 3306) and MongoDB is running on port 27017.
Create the MySQL database:
```sql
CREATE DATABASE IF NOT EXISTS smartbookdb;
```

### 2. .NET Core Backend
Navigate to the `SmartBook.Api` directory.
Run the EF Core migrations to create the tables:
```bash
cd SmartBook.Api
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```
The .NET backend will be available at `http://localhost:5000` (check `Properties/launchSettings.json` for exact port).

### 3. FastAPI Backend
Navigate to the `smartbook-ai` directory and start the server:
```bash
cd smartbook-ai
venv\Scripts\activate
# Make sure to create a .env file with GOOGLE_API_KEY=your_gemini_api_key
uvicorn main:app --reload --port 8000
```
The FastAPI backend will be available at `http://localhost:8000`.

### 4. Angular Frontend
Navigate to the `smartbook-ui` directory and start the development server:
```bash
cd smartbook-ui
npm install
ng serve
```
Access the application at `http://localhost:4200`.

## Architecture Diagram
Please see `architecture_diagram.md` for a Mermaid-based visualization of the system components and their interactions.
