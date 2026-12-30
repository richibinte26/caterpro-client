import BookingList from "@/components/booking/BookingList";

const views = [["events", "All events"], ["upcoming", "Upcoming"], ["ongoing", "Ongoing"], ["completed", "Completed"]];

export default function Page() {
  return <BookingList role="MANAGER" title="Events" views={views} />;
}