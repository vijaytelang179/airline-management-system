import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, ArrowLeft, User, Armchair } from 'lucide-react';
import api from '../services/api';
import jsPDF from 'jspdf';

export default function BookFlight() {
  const { flightId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const passengerCount = parseInt(searchParams.get('passengers')) || 1;

  const [step, setStep] = useState('seats');
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerDetails, setPassengerDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => { fetchSeats(); }, [flightId]);

  const fetchSeats = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/seats/flight/${flightId}`);
      setSeats(response.data);
    } catch (err) {
      setError('Failed to load seats.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.isBooked) return;
    setError('');
    const isSelected = selectedSeats.some((s) => s.seatId === seat.seatId);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter((s) => s.seatId !== seat.seatId));
    } else {
      if (selectedSeats.length >= passengerCount) {
        setError(`You can only select ${passengerCount} seat(s) for this booking.`);
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleProceedToDetails = () => {
    if (selectedSeats.length !== passengerCount) {
      setError(`Please select exactly ${passengerCount} seat(s).`);
      return;
    }
    setPassengerDetails(selectedSeats.map(() => ({ name: '', age: '' })));
    setError('');
    setStep('details');
  };

  const handlePassengerChange = (index, field, value) => {
    const updated = [...passengerDetails];
    updated[index][field] = value;
    setPassengerDetails(updated);
  };

  const handleConfirmBooking = async () => {
    for (const p of passengerDetails) {
      if (!p.name.trim() || !p.age) {
        setError('Please fill in all passenger details.');
        return;
      }
    }
    setBooking(true);
    setError('');
    try {
      const payload = {
        flightId: parseInt(flightId),
        passengers: selectedSeats.map((seat, index) => ({
          seatId: seat.seatId,
          name: passengerDetails[index].name,
          age: parseInt(passengerDetails[index].age),
        })),
      };
      const response = await api.post('/bookings', payload);
      setBookingResult(response.data);
      setStep('success');
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || 'Booking failed. Please try again.');
      fetchSeats();
      setSelectedSeats([]);
      setStep('seats');
    } finally {
      setBooking(false);
    }
  };

  const handleDownloadTicket = () => {
    const doc = new jsPDF();
    const b = bookingResult;
    doc.setFontSize(18);
    doc.text('Flight Ticket', 105, 20, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`Booking ID: ${b.bookingId}`, 20, 35);
    doc.text(`Airline: ${b.airlineName}`, 20, 43);
    doc.text(`Flight Number: ${b.flightNumber}`, 20, 51);
    doc.text(`Route: ${b.source} -> ${b.destination}`, 20, 59);
    doc.text(`Departure: ${new Date(b.departureTime).toLocaleString()}`, 20, 67);
    doc.text(`Arrival: ${new Date(b.arrivalTime).toLocaleString()}`, 20, 75);
    doc.text(`Status: ${b.bookingStatus}`, 20, 83);
    doc.text(`Total Price: Rs. ${b.totalPrice}`, 20, 91);
    doc.setFontSize(13);
    doc.text('Passenger Details', 20, 105);
    let y = 115;
    doc.setFontSize(11);
    doc.text('Name', 20, y); doc.text('Age', 100, y); doc.text('Seat', 130, y); doc.text('Class', 160, y);
    y += 6; doc.line(20, y, 190, y); y += 8;
    b.passengers.forEach((p) => {
      doc.text(p.name, 20, y); doc.text(String(p.age), 100, y); doc.text(p.seatNumber, 130, y); doc.text(p.seatClass, 160, y);
      y += 8;
    });
    doc.save(`Ticket_${b.flightNumber}_${b.bookingId}.pdf`);
  };

  if (loading) return <div className="page-container empty-state">Loading seats...</div>;

  if (step === 'success' && bookingResult) {
    return (
      <div className="page-container fade-in-up" style={{ maxWidth: '500px', textAlign: 'center' }}>
        <CheckCircle2 size={56} color="#1e8e5a" style={{ marginBottom: '10px' }} />
        <h2>Booking Confirmed</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Your seats are reserved and ready to go.</p>
        <div className="card" style={{ textAlign: 'left' }}>
          <p className="flight-detail"><strong>Flight:</strong>&nbsp;{bookingResult.flightNumber}</p>
          <p className="flight-detail"><strong>Route:</strong>&nbsp;{bookingResult.source} → {bookingResult.destination}</p>
          <p className="flight-detail"><strong>Passengers:</strong>&nbsp;{bookingResult.passengers.length}</p>
          <p className="flight-detail"><strong>Total Paid:</strong>&nbsp;₹{bookingResult.totalPrice}</p>
        </div>
        <button onClick={handleDownloadTicket} className="btn-gold" style={{ marginTop: '20px' }}>
          <Download size={16} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Download Ticket (PDF)
        </button>
        <button onClick={() => navigate('/my-bookings')} className="btn-secondary" style={{ marginTop: '10px', width: '100%' }}>
          Go to My Bookings
        </button>
      </div>
    );
  }

  if (step === 'details') {
    return (
      <div className="page-container fade-in-up" style={{ maxWidth: '500px' }}>
        <h2>Passenger Details</h2>
        {error && <p className="error-text">{error}</p>}
        {selectedSeats.map((seat, index) => (
          <div key={seat.seatId} className="card">
            <p className="flight-detail" style={{ marginBottom: '10px', fontWeight: 600 }}>
              <Armchair size={14} /> Seat {seat.seatNumber} ({seat.seatClass})
            </p>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" value={passengerDetails[index]?.name || ''} onChange={(e) => handlePassengerChange(index, 'name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input type="number" min="1" value={passengerDetails[index]?.age || ''} onChange={(e) => handlePassengerChange(index, 'age', e.target.value)} required />
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setStep('seats')} className="btn-secondary">
            <ArrowLeft size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />Back
          </button>
          <button onClick={handleConfirmBooking} disabled={booking} className="btn-primary">
            {booking ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container fade-in-up" style={{ maxWidth: '600px' }}>
      <h2>Select {passengerCount} Seat(s)</h2>
      <p className="flight-detail" style={{ marginBottom: '15px' }}>
        <User size={13} /> Selected: {selectedSeats.length} / {passengerCount}
      </p>
      {error && <p className="error-text">{error}</p>}
      <div className="seat-legend">
        <span><span className="legend-dot seat-available"></span>Available</span>
        <span><span className="legend-dot seat-booked"></span>Booked</span>
        <span><span className="legend-dot seat-selected"></span>Selected</span>
      </div>
      <div className="seat-grid">
        {seats.map((seat) => {
          const isSelected = selectedSeats.some((s) => s.seatId === seat.seatId);
          let seatClass = 'seat-btn seat-available';
          if (seat.isBooked) seatClass = 'seat-btn seat-booked';
          if (isSelected) seatClass = 'seat-btn seat-selected';
          return (
            <button key={seat.seatId} onClick={() => handleSeatClick(seat)} disabled={seat.isBooked} className={seatClass}>
              {seat.seatNumber}
              <small>{seat.seatClass === 'BUSINESS' ? 'Biz' : 'Eco'}</small>
            </button>
          );
        })}
      </div>
      {selectedSeats.length > 0 && (
        <div className="selected-seat-box">
          Selected: {selectedSeats.map((s) => s.seatNumber).join(', ')}
        </div>
      )}
      <button onClick={handleProceedToDetails} disabled={selectedSeats.length !== passengerCount} className="btn-primary">
        Continue to Passenger Details
      </button>
    </div>
  );
}