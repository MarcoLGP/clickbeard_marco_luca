export declare class BarberService {
    create(name: string, age: number, hiredAt: string, specialtyIds: number[]): Promise<{
        specialties: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
        }[];
    } & {
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        age: number;
        hiredAt: Date;
    }>;
    list(): Promise<({
        _count: {
            appointments: number;
        };
        specialties: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
        }[];
    } & {
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        age: number;
        hiredAt: Date;
    })[]>;
    update(id: number, data: {
        name?: string;
        age?: number;
        hiredAt?: string;
        specialtyIds?: number[];
    }): Promise<{
        specialties: {
            id: number;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
        }[];
    } & {
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        age: number;
        hiredAt: Date;
    }>;
    delete(id: number): Promise<{
        id: number;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        age: number;
        hiredAt: Date;
    }>;
}
//# sourceMappingURL=barber.service.d.ts.map