import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from '../services/httpError.js';

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new HttpError(401, 'Please sign in to continue.');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured.');

    let payload;
    try {
      payload = jwt.verify(token, secret);
    } catch {
      throw new HttpError(401, 'Your session has expired. Please sign in again.');
    }

    const user = await User.findById(payload.sub).select('_id name email role');
    if (!user) throw new HttpError(401, 'This account is no longer available.');

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireStaff(req, _res, next) {
  if (req.user?.role !== 'staff') {
    return next(new HttpError(403, 'Only maintenance staff can perform this action.'));
  }
  next();
}
