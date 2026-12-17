import type { Request, Response, NextFunction } from 'express';
import { changePassword, deleteAccount } from '../../../compositions/user/userComposition.js';

export async function ChangePasswordController(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        await changePassword.execute({
            userId: req.user.userId,
            currentPassword: req.body?.currentPassword,
            newPassword: req.body?.newPassword,
        });
        res.status(204).end();
    } catch (err: unknown) {
        next(err);
    }
}

export async function DeleteAccountController(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        await deleteAccount.execute({ userId: req.user.userId, password: req.body?.password });
        res.status(204).end();
    } catch (err: unknown) {
        next(err);
    }
}
