import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user: User | undefined = req.user;
    if (!user) return false;
    if (user.subscriptionStatus !== 'active') {
      throw new ForbiddenException('Active subscription required. Please subscribe to view products.');
    }
    if (user.currentPeriodEnd && new Date(user.currentPeriodEnd) < new Date()) {
      throw new ForbiddenException('Subscription expired. Please renew to continue.');
    }
    return true;
  }
}
