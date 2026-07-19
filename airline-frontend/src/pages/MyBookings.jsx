import { useState, useEffect } from 'react';
import { MapPin, PlaneTakeoff, PlaneLanding, Clock, Users, Ticket, PackageX } from 'lucide-react';
import api from '../services/api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bookings/my-bookings');
      setBookings(response.data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    const confirmCancel = window.confirm('Are you sure you want to cancel this booking?');
    if (!confirmCancel) return;
    setCancellingId(bookingId);
    setError('');
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <div className="page-container empty-state">Loading your bookings...</div>;

  return (
    <div className="page-container">
      <h2 style={{ marginBottom: '24px' }}>My Bookings</h2>

      {error && <p className="error-text">{error}</p>}

      {bookings.length === 0 && !error && (
        <div className="empty-state">
          <PackageX size={48} />
          <p>You have no bookings yet. Go search for a flight!</p>
        </div>
      )}

      <div>
        {bookings.map((booking) => (
          <div key={booking.bookingId} className={`card ${booking.bookingStatus === 'CANCELLED' ? 'cancelled' : ''}`}>
            <div className="card-row">
              <div>
                <div className="flight-title">{booking.airlineName} — {booking.flightNumber}</div>
                <p className="flight-detail"><MapPin size={13} />{booking.source} → {booking.destination}</p>
                <p className="flight-detail"><PlaneTakeoff size={13} />Departure: {new Date(booking.departureTime).toLocaleString()}</p>
                <p className="flight-detail"><PlaneLanding size={13} />Arrival: {new Date(booking.arrivalTime).toLocaleString()}</p>
                <p className="flight-detail"><Clock size={13} />Booked on: {new Date(booking.bookingDate).toLocaleString()}</p>

                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #e5e7eb' }}>
                  <p className="flight-detail" style={{ fontWeight: 600, color: 'var(--text-dark)' }}>
                    <Users size={13} /> Passengers
                  </p>
                  {booking.passengers.map((p, idx) => (
                    <p key={idx} className="flight-detail" style={{ marginLeft: '19px' }}>
                      {p.name} · Age {p.age} · Seat {p.seatNumber} ({p.seatClass})
                    </p>
                  ))}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="flight-price">₹{booking.totalPrice}</div>
                <span className={`badge ${booking.bookingStatus === 'CONFIRMED' ? 'badge-confirmed' : 'badge-cancelled'}`}>
                  {booking.bookingStatus}
                </span>
                <br /><br />
                {booking.bookingStatus === 'CONFIRMED' && (
                  <button
                    onClick={() => handleCancel(booking.bookingId)}
                    disabled={cancellingId === booking.bookingId}
                    className="btn-danger"
                  >
                    {cancellingId === booking.bookingId ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}