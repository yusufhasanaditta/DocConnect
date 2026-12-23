const TONES: Record<string, string> = {
  Active: 'green', Live: 'green', Paid: 'green', Approved: 'green', Operational: 'green', Solved: 'green', Sent: 'green', Completed: 'green', Cleared: 'green',
  Pending: 'amber', 'Under review': 'amber', Due: 'amber', Scheduled: 'amber', Monitoring: 'amber', Degraded: 'amber', Running: 'blue',
  Suspended: 'red', Flagged: 'red', Failed: 'red', Rejected: 'red', Open: 'red', Active_risk: 'red', Major: 'red', Urgent: 'red',
  Closed: 'slate', Hidden: 'slate', Draft: 'slate', Dismissed: 'slate', Idle: 'slate', Resolved: 'slate', Minor: 'slate', Actioned: 'violet',
  High: 'red', Medium: 'amber', Normal: 'blue', Low: 'slate',
};

/** Pill colour for a status, severity or priority word. */
export const toneFor = (v: string): string => TONES[v] ?? 'slate';
