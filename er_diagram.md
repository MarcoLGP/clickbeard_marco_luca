```mermaid
erDiagram
    User {
        int id PK
        string name
        string email
        string password
        enum role "CLIENT, ADMIN, BARBER"
        datetime createdAt
        datetime updatedAt
    }

    RefreshToken {
        string id PK
        string token
        int userId FK
        datetime expiresAt
        datetime createdAt
    }

    ResetToken {
        int id PK
        string token
        int userId FK
        datetime expiresAt
        boolean used
        datetime createdAt
    }

    Barber {
        int id PK
        string name
        int age
        datetime hiredAt
        boolean isActive
        int userId FK "nullable, unique"
        datetime createdAt
        datetime updatedAt
    }

    Specialty {
        int id PK
        string name
        boolean isActive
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

    User ||--o{ Appointment : "faz"
    User ||--o{ RefreshToken : "possui"
    User ||--o{ ResetToken : "recupera"
    User |o--|| Barber : "é"
    Barber ||--o{ Appointment : "atende"
    Specialty ||--o{ Appointment : "é para"
    Barber }o--o{ Specialty : "oferece"
```