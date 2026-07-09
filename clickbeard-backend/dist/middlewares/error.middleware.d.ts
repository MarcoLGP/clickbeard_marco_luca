import { Request, Response, NextFunction } from 'express';
export declare function errorMiddleware(err: Error, req: Request, res: Response, next: NextFunction): void;
export declare class AppError extends Error {
    readonly statusCode: number;
    constructor(message: string, statusCode?: number);
}
//# sourceMappingURL=error.middleware.d.ts.map