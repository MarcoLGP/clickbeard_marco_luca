export declare class AuthService {
    private generateTokens;
    register(name: string, email: string, password: string, role?: 'CLIENT' | 'ADMIN'): Promise<{
        id: number;
        role: import("@prisma/client").$Enums.Role;
        email: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    login(email: string, password: string): Promise<{
        user: {
            id: number;
            role: import("@prisma/client").$Enums.Role;
            email: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    refresh(token: string): Promise<{
        accessToken: string;
        newRefreshToken: string;
    }>;
    logout(token: string): Promise<void>;
}
//# sourceMappingURL=auth.service.d.ts.map