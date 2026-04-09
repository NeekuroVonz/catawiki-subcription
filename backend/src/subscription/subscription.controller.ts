import {
  Controller,
  Post,
  Body,
  Req,
  Res,
  UseGuards,
  RawBodyRequest,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { SubscriptionService } from './subscription.service';

@Controller('subscription')
export class SubscriptionController {
  constructor(private readonly subscription: SubscriptionService) {}

  @Post('create-checkout-session')
  @UseGuards(AuthGuard('jwt'))
  async createCheckoutSession(
    @Req() req: Request & { user: { id: number; email: string } },
    @Body() body: { successUrl: string; cancelUrl: string },
  ) {
    const successUrl = body.successUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/subscribe/success`;
    const cancelUrl = body.cancelUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/subscribe`;
    return this.subscription.createCheckoutSession(
      req.user.id,
      req.user.email,
      successUrl,
      cancelUrl,
    );
  }

  @Post('create-portal-session')
  @UseGuards(AuthGuard('jwt'))
  async createPortalSession(
    @Req() req: Request & { user: { id: number } },
    @Body() body: { returnUrl: string },
  ) {
    const returnUrl = body.returnUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/`;
    return this.subscription.createPortalSession(req.user.id, returnUrl);
  }

  @Post('webhook')
  async webhook(@Req() req: RawBodyRequest<Request>, @Res() res: Response) {
    const rawBody = (req as any).rawBody ?? req.body;
    const signature = req.headers['stripe-signature'] as string;
    if (!rawBody || !signature) {
      return res.status(400).send('Missing body or signature');
    }
    const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(JSON.stringify(rawBody));
    await this.subscription.handleWebhook(payload, signature);
    return res.send();
  }
}
