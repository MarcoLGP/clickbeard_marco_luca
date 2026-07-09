import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
export declare class AppointmentController {
    create(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    list(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getBarberSlots(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    cancel(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=appointment.controller.d.ts.map