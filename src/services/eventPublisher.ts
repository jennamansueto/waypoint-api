import { WebhookEvent } from '../types';

const EVENTS_SERVICE_URL = process.env.EVENTS_SERVICE_URL || 'http://localhost:4000';

export async function publishEvent(event: WebhookEvent): Promise<void> {
  try {
    const response = await fetch(`${EVENTS_SERVICE_URL}/webhooks/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      console.error(`[EventPublisher] Failed to publish event: ${response.status}`);
    }
  } catch (err) {
    // Log but don't throw — event publishing should not block API responses
    console.error(`[EventPublisher] Event service unreachable: ${(err as Error).message}`);
  }
}
