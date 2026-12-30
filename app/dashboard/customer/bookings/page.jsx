import BookingList from "@/components/booking/BookingList";

const views = [["all", "All"], ["pending", "Pending"], ["upcoming", "Confirmed"], ["ongoing", "Ongoing"], ["completed", "Completed"]];

export default function Page() {
  return <BookingList role="CUSTOMER" title="My bookings" views={views} />;
}