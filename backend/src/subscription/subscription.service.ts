import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { User } from '../users/entities/user.entity';

@Injectable()
export class SubscriptionService {
  private stripe: Stripe;
  private priceId: string;
  private webhookSecret: string;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {
    const key = this.config.get<string>('STRIPE_SECRET_KEY');
    this.stripe = new Stripe(key || 'sk_test_placeholder');
    this.priceId = this.config.get<string>('STRIPE_PRICE_ID') || '';
    this.webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET') || '';
  }

  async createCheckoutSession(userId: number, userEmail: string, successUrl: string, cancelUrl: string): Promise<{ url: string }> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    let customerId = user?.stripeCustomerId;

    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: userEmail,
        metadata: { userId: String(userId) },
      });
      customerId = customer.id;
      await this.userRepo.update(userId, { stripeCustomerId: customerId });
    }

    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: this.priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      subscription_data: { trial_period_days: 0 },
      metadata: { userId: String(userId) },
    });

    const url = session.url || '';
    return { url };
  }

  async createPortalSession(userId: number, returnUrl: string): Promise<{ url: string }> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user?.stripeCustomerId) throw new Error('No Stripe customer');
    const session = await this.stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: returnUrl,
    });
    return { url: session.url || '' };
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<void> {
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
    } catch {
      return;
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const subId = session.subscription as string | null;
        const customerId = session.customer as string | null;
        if (!subId || !customerId) break;
        const sub = await this.stripe.subscriptions.retrieve(subId);
        const periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000) : null;
        await this.userRepo.update(
          { stripeCustomerId: customerId },
          { stripeSubscriptionId: subId, subscriptionStatus: 'active', currentPeriodEnd: periodEnd },
        );
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        const status = sub.status === 'active' ? 'active' : sub.status === 'past_due' ? 'past_due' : 'cancelled';
        const periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000) : null;
        await this.userRepo.update(
          { stripeSubscriptionId: sub.id },
          { subscriptionStatus: status, currentPeriodEnd: periodEnd },
        );
        break;
      }
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;
        if (!subId) break;
        const sub = await this.stripe.subscriptions.retrieve(subId);
        const periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000) : null;
        await this.userRepo.update(
          { stripeSubscriptionId: sub.id },
          { subscriptionStatus: 'active', currentPeriodEnd: periodEnd },
        );
        break;
      }
      default:
        break;
    }
  }
}
