export default function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: 'bg-[#FAF3E8] text-[#8A5A2B] border-[#E8D5BA]',
    quote_sent: 'bg-[#EEF4F0] text-[#24523A] border-[#C5DBC9]',
    payment_sent: 'bg-[#EEF2F7] text-[#26466D] border-[#C6D5E8]',
    payment_confirmed: 'bg-[#E7F4EC] text-[#1D5C38] border-[#B6DEC5]',
    dispatched: 'bg-[#141C18] text-white border-[#141C18]',
    completed: 'bg-[#141C18] text-[#C89D6C] border-[#141C18]',
    replied: 'bg-[#E7F4EC] text-[#1D5C38] border-[#B6DEC5]',
  };

  const labels: Record<string, string> = {
    new: 'New Request',
    quote_sent: 'Auto-Quote Sent',
    payment_sent: 'Payment Sent',
    payment_confirmed: 'Paid / Confirmed',
    dispatched: 'Dispatched',
    completed: 'Completed',
    replied: 'Replied',
  };

  const cls = styles[status] || 'bg-[#F4F3EE] text-[#4A544F] border-[#E4E0D6]';

  return (
    <span
      className={`inline-block border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${cls}`}
    >
      {labels[status] || status}
    </span>
  );
}
