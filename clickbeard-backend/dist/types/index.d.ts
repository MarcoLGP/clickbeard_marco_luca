import { Request } from 'express';
import { Role } from '@prisma/client';
export interface UserPayload {
    id: number;
    role: Role;
}
export interface AuthRequest extends Request {
    user?: UserPayload;
}
//# sourceMappingURL=index.d.ts.map