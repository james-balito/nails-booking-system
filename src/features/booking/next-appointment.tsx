import type { Booking } from "@/interfaces/booking";
import EmptyState from "@/components/empty-state";
import { countdown, shortDate } from "@/utils/date";
import { serviceNames } from "@/utils/booking";

type NextAppointmentProps = {
  booking?: Booking;
};

export default function NextAppointment({ booking }: NextAppointmentProps) {
  if (!booking) {
    return (
      <EmptyState
        title="No date set"
        text="Your next visit will appear here."
      />
    );
  }

  return (
    <div className="px-4 py-6 text-center">
      <p className="text-3xl font-bold text-[#FF007F]">
        {countdown(booking.date)}
      </p>
      <p className="mt-2 font-semibold text-white">
        {shortDate(booking.date)} at {booking.time}
      </p>
      <p className="mt-1 text-sm text-gray-400">
        {serviceNames(booking)}
      </p>
    </div>
  );
}