import { Prisma, PrismaClient } from '@prisma/client';

/**
 * The conditions an alert can be raised on. Alerts used to accept a stored
 * query; they now only fire on these events, raised by the code that knows the
 * event happened.
 */
export const ALERT_EVENTS = {
  APPROVAL_PENDING: 'approval.pending',
  USER_LOCKED_OUT: 'auth.user_locked_out',
} as const;

export type AlertEventKey = (typeof ALERT_EVENTS)[keyof typeof ALERT_EVENTS];

export const ALERT_EVENT_KEYS: AlertEventKey[] = Object.values(ALERT_EVENTS);

export const ALERT_EVENT_LABELS: Record<AlertEventKey, string> = {
  'approval.pending': 'A document is waiting for my approval',
  'auth.user_locked_out': 'A user was locked out after failed sign-ins',
};

/** The Message Preferences category a user picks to have an alert e-mailed. */
export function alertCategory(eventKey: AlertEventKey): string {
  return `alert.${eventKey}`;
}

type AlertClient = Pick<
  PrismaClient,
  | 'alertDefinition'
  | 'alertInstance'
  | 'notificationPreference'
  | 'notification'
>;

/**
 * Raises an instance of every active alert on `eventKey` in the company, one
 * per subscriber. `onlyUserIds` narrows delivery to subscribers who are also
 * the people the event concerns (an approval goes to its approvers only).
 *
 * Recipients who asked for e-mail get one queued in the same transaction.
 * `emailIds` must be handed to NotificationsService.deliverAfterCommit once
 * the caller's transaction has committed.
 */
export async function fireAlert(
  db: AlertClient,
  companyId: string,
  eventKey: AlertEventKey,
  subject: string,
  payload: Record<string, unknown> = {},
  onlyUserIds?: string[],
): Promise<{ fired: number; emailIds: string[] }> {
  const alerts = await db.alertDefinition.findMany({
    where: { companyId, eventKey, isActive: true },
    include: { subscriptions: true },
  });

  let fired = 0;
  const reached = new Set<string>();
  for (const alert of alerts) {
    const recipients = alert.subscriptions
      .map((s) => s.userId)
      .filter((id) => !onlyUserIds || onlyUserIds.includes(id));
    if (!recipients.length) continue;

    await db.alertInstance.createMany({
      data: recipients.map((userId) => ({
        alertId: alert.id,
        userId,
        subject,
        payload: payload as Prisma.InputJsonValue,
      })),
    });
    await db.alertDefinition.update({
      where: { id: alert.id },
      data: { lastRunAt: new Date() },
    });
    fired += recipients.length;
    recipients.forEach((id) => reached.add(id));
  }

  const emailIds = await queueEmails(
    db,
    companyId,
    eventKey,
    subject,
    payload,
    [...reached],
  );
  return { fired, emailIds };
}

/**
 * One e-mail per person, however many of their alerts matched. A preference
 * for this alert beats the "all messages" one. Only immediate delivery is
 * honoured: digests would need a scheduled job, which this system does not run.
 */
async function queueEmails(
  db: AlertClient,
  companyId: string,
  eventKey: AlertEventKey,
  subject: string,
  payload: Record<string, unknown>,
  userIds: string[],
): Promise<string[]> {
  if (!userIds.length) return [];
  const category = alertCategory(eventKey);
  const prefs = await db.notificationPreference.findMany({
    where: {
      userId: { in: userIds },
      channel: 'EMAIL',
      category: { in: [category, '*'] },
    },
  });
  const wanted = userIds.filter((userId) => {
    const pref =
      prefs.find((p) => p.userId === userId && p.category === category) ??
      prefs.find((p) => p.userId === userId && p.category === '*');
    return pref?.enabled === true && pref.digest === 'IMMEDIATE';
  });
  if (!wanted.length) return [];

  const rows = await db.notification.createManyAndReturn({
    data: wanted.map((userId) => ({
      companyId,
      userId,
      channel: 'EMAIL' as const,
      category,
      subject,
      body: subject,
      data: payload as Prisma.InputJsonValue,
      refType: 'alert',
    })),
    select: { id: true },
  });
  return rows.map((r) => r.id);
}
