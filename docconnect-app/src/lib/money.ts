/** "৳12,000", grouped the way amounts are written in Bangladesh. */
export const taka = (amount: number) => `৳${Math.round(amount).toLocaleString('en-IN')}`;
