import { Suspense } from 'react'
import BookingForm from './BookingForm'

export const metadata = {
  title: 'Booking & Jadwalkan Penjemputan Limbah | GreenLoop',
  description: 'Jadwalkan penjemputan limbah korporasi, e-waste, organik, atau plastik sirkular dengan cepat dan transparan.',
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sand flex items-center justify-center text-forest-800">Memuat formulir booking...</div>}>
      <BookingForm />
    </Suspense>
  )
}
