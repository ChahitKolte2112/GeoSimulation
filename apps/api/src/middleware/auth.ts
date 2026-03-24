import type { Request, Response, NextFunction } from "express";

const DEV_USER = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "dev@geosim.local",
  name: "Dev User",
  role: "admin",
};

declare global {
  namespace Express {
    interface Request {
      user?: typeof DEV_USER;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  // Mock auth: always attach dev user
  // Real JWT verification will be added in Phase 6
  req.user = DEV_USER;
  next();
}
