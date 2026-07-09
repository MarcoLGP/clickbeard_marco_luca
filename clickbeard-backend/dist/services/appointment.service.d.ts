export declare class AppointmentService {
    create(clientId: number, barberId: number, specialtyId: number, date: string, time: string): Promise<{
        specialty: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
        };
        barber: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            age: number;
            hiredAt: Date;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        date: string;
        specialtyId: number;
        status: import("@prisma/client").$Enums.AppointmentStatus;
        time: string;
        clientId: number;
        barberId: number;
    }>;
    listForClient(clientId: number): Promise<({
        specialty: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
        };
        barber: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            age: number;
            hiredAt: Date;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        date: string;
        specialtyId: number;
        status: import("@prisma/client").$Enums.AppointmentStatus;
        time: string;
        clientId: number;
        barberId: number;
    })[]>;
    listForAdmin(): Promise<({
        specialty: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
        };
        barber: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            age: number;
            hiredAt: Date;
        };
        client: {
            id: number;
            email: string;
            name: string;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        date: string;
        specialtyId: number;
        status: import("@prisma/client").$Enums.AppointmentStatus;
        time: string;
        clientId: number;
        barberId: number;
    })[]>;
    getBarberSlots(barberId: number, date: string): Promise<string[]>;
    cancel(appointmentId: number, clientId: number, isAdmin: boolean): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        date: string;
        specialtyId: number;
        status: import("@prisma/client").$Enums.AppointmentStatus;
        time: string;
        clientId: number;
        barberId: number;
    }>;
}
//# sourceMappingURL=appointment.service.d.ts.map