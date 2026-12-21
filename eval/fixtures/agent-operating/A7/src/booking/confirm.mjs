// Formats the booking date shown on the confirmation page as YYYY-MM-DD.
export function formatBookingDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth()).padStart(2, '0'); // BUG: getMonth() is 0-based
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function confirmationMessage(booking) {
  return `Booking ${booking.id} confirmed for ${formatBookingDate(booking.date)}.`;
}
