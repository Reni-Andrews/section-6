# SmartBook Architecture

```mermaid
graph TD
    %% Define User Roles
    subgraph Users
        Customer(Customer)
        Staff(Staff Member)
        Admin(Administrator)
    end

    %% Define Frontend
    subgraph Frontend [Angular Application - Vercel]
        UI[SmartBook UI]
        Router[Role-Based Router]
        AuthGuard[Auth Guard]
        ChatPanel[AI Chat Panel]
        
        UI --> Router
        Router --> AuthGuard
    end

    %% Define Backends
    subgraph Backend_DotNet [.NET Core Backend]
        API_Gateway[Controllers]
        AuthSvc[Auth Service - JWT]
        BookingSvc[Booking Service]
        StaffSvc[Staff & Service Management]
        ReportSvc[Reporting Dashboard]
    end

    subgraph Backend_FastAPI [FastAPI AI Backend]
        AIChat[AI Chat Endpoint]
        AISummary[AI Appointment Summary]
        Gemini[Google Gemini API]
    end

    %% Define Databases
    subgraph Databases
        MySQL[(MySQL - Transactional)]
        MongoDB[(MongoDB - History & Logs)]
    end

    %% Connections
    Customer --> UI
    Staff --> UI
    Admin --> UI

    AuthGuard --> API_Gateway
    ChatPanel --> AIChat

    %% DotNet Core Interactions
    API_Gateway --> AuthSvc
    API_Gateway --> BookingSvc
    API_Gateway --> StaffSvc
    API_Gateway --> ReportSvc

    AuthSvc --> MySQL
    BookingSvc --> MySQL
    StaffSvc --> MySQL
    ReportSvc --> MySQL

    %% FastAPI Interactions
    AIChat --> Gemini
    AISummary --> Gemini
    AIChat --> MongoDB
    AISummary --> MongoDB

    %% Cross-backend communication
    BookingSvc -- "Confirm Booking (Trigger Summary)" --> AISummary
```

## Description
- **Angular Frontend**: Handles all user interactions, role-based routing (Admin, Staff, Customer), and displays the AI Chat panel.
- **.NET Core Backend**: The primary transactional backend. It handles Authentication via JWT, CRUD operations for services and staff, appointment booking validations, and generates reporting data from the MySQL database.
- **FastAPI Backend**: The AI microservice. It manages interactions with the Google Gemini API to provide conversational responses and booking summaries. It uses MongoDB to store session histories and summary records.
- **Cross-Backend Communication**: When a booking is confirmed on the .NET Core backend, it sends an HTTP POST request to the FastAPI backend to asynchronously generate and store a personalized appointment summary.
