export const PAYMENT_OPTIONS = [
  { value: 'cod', label: 'Cash on Delivery', hint: 'Pay when your order arrives' },
  { value: 'razorpay', label: 'Pay online (Razorpay)', hint: 'Card, UPI, netbanking & wallets' },
];

export const PAYMENT_LABELS = {
  cod: 'Cash on Delivery',
  razorpay: 'Razorpay (online)',
  direct_buy: 'Direct buy',
  card_demo: 'Card (demo)',
  upi_demo: 'UPI (demo)',
};
