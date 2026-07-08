```mermaid
erDiagram
    User {
        int id PK
        string name
        string email
        string password
        enum role "CLIENT, ADMIN"
        datetime createdAt
        datetime updatedAt
    }

    Barber {
        int id PK
        string name
        int age
        datetime hiredAt
        datetime createdAt
        datetime updatedAt
    }

    Specialty {
        int id PK
        string name
        datetime createdAt
        datetime updatedAt
    }

    BarberSpecialty {
        int barberId FK
        int specialtyId FK
    }

    Appointment {
        int id PK
        int clientId FK
        int barberId FK
        int specialtyId FK
        date date
        string time
        enum status "CONFIRMED, CANCELLED"
        datetime createdAt
        datetime updatedAt
    }

    User ||--o{ Appointment : "makes"
    Barber ||--o{ Appointment : "has"
    Specialty ||--o{ Appointment : "is for"
    Barber ||--o{ BarberSpecialty : "has"
    Specialty ||--o{ BarberSpecialty : "belongs to"
```
