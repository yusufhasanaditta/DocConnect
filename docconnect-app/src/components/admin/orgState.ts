import type { Pair } from '../../data/careData';
import type { OrgState } from '../../lib/clinicTypes';

export const ORG_STATE: Record<OrgState, { name: Pair; tone: string }> = {
  checking: { name: ['To check', 'যাচাই বাকি'], tone: 'amber' }, active: { name: ['Running', 'চালু'], tone: 'green' }, suspended: { name: ['Suspended', 'স্থগিত'], tone: 'red' },
};
