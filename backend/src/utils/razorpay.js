const crypto = require('crypto');
const Razorpay = require('razorpay');

function assertRazorpayConfigured() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    const err = new Error('Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend .env');
    err.code = 'RAZORPAY_NOT_CONFIGURED';
    throw err;
  }
}

function getRazorpayInstance() {
  assertRazorpayConfigured();
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

function verifyPaymentSignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  assertRazorpayConfigured();
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');
  return expected === razorpay_signature;
}

/** Razorpay expects amount in paise (INR × 100). */
function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

module.exports = {
  assertRazorpayConfigured,
  getRazorpayInstance,
  verifyPaymentSignature,
  rupeesToPaise,
};
