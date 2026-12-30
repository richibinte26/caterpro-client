import BookingList from "@/components/booking/BookingList";

const views = [["pending", "Pending requests"], ["all", "All"]];

export default function Page() {
  return <BookingList role="MANAGER" title="Booking requests" views={views} />;
}