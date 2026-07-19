import { useState, useEffect } from 'react';
import { PlaneTakeoff, Users, Plus, Ticket, ListChecks } from 'lucide-react';
import api from '../services/api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('addFlight');

  return (
    <div className="page-container">
      <h2 style={{ marginBottom: '24px' }}>Admin Dashboard</h2>

      <div className="tabs">
        <button onClick={() => setActiveTab('addFlight')} className={`tab-btn ${activeTab === 'addFlight' ? 'active' : ''}`}>
          <PlaneTakeoff size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />Add Flight
        </button>
        <button onClick={() => setActiveTab('manageFlights')} className={`tab-btn ${activeTab === 'manageFlights' ? 'active' : ''}`}>
          <ListChecks size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />Manage Flights
        </button>
        <button onClick={() => setActiveTab('bookings')} className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}>
          <Ticket size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />Bookings
        </button>
      </div>

      {activeTab === 'addFlight' && <AddFlightForm />}
      {activeTab === 'manageFlights' && <ManageFlights />}
      {activeTab === 'bookings' && <BookingsList />}
    </div>
  );
}

function AddFlightForm() {
  const [formData, setFormData] = useState({
    flightNumber: '', airlineName: '', source: '', destination: '',
    departureTime: '', arrivalTime: '', price: '', totalSeats: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMessage(''); setLoading(true);
    try {
      await api.post('/flights/admin/add', {
        ...formData,
        price: parseFloat(formData.price),
        totalSeats: parseInt(formData.totalSeats),
      });
      setMessage('Flight added successfully!');
      setFormData({ flightNumber: '', airlineName: '', source: '', destination: '', departureTime: '', arrivalTime: '', price: '', totalSeats: '' });
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || Object.values(data || {})[0] || 'Failed to add flight.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card fade-in-up">
      <form onSubmit={handleSubmit}>
        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="form-group"><label>Flight Number</label><input name="flightNumber" placeholder="e.g. AI102" value={formData.flightNumber} onChange={handleChange} required /></div>
        <div className="form-group"><label>Airline Name</label><input name="airlineName" value={formData.airlineName} onChange={handleChange} required /></div>
        <div className="form-group"><label>Source</label><input name="source" value={formData.source} onChange={handleChange} required /></div>
        <div className="form-group"><label>Destination</label><input name="destination" value={formData.destination} onChange={handleChange} required /></div>
        <div className="form-group"><label>Departure Time</label><input name="departureTime" type="datetime-local" value={formData.departureTime} onChange={handleChange} required /></div>
        <div className="form-group"><label>Arrival Time</label><input name="arrivalTime" type="datetime-local" value={formData.arrivalTime} onChange={handleChange} required /></div>
        <div className="form-group"><label>Price (₹)</label><input name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} required /></div>
        <div className="form-group"><label>Total Seats</label><input name="totalSeats" type="number" value={formData.totalSeats} onChange={handleChange} required /></div>

        <button type="submit" disabled={loading} className="btn-primary">
          <Plus size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {loading ? 'Adding...' : 'Add Flight'}
        </button>
      </form>
    </div>
  );
}

function ManageFlights() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchFlights(); }, []);

  const fetchFlights = async () => {
    try {
      const response = await api.get('/flights');
      setFlights(response.data);
    } catch (err) {
      setError('Failed to load flights.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading flights...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <table className="admin-table fade-in-up">
      <thead>
        <tr>
          <th>Flight No.</th>
          <th>Airline</th>
          <th>Route</th>
          <th>Departure</th>
          <th>Price</th>
          <th>Seats</th>
        </tr>
      </thead>
      <tbody>
        {flights.map((f) => (
          <tr key={f.flightId}>
            <td>{f.flightNumber}</td>
            <td>{f.airlineName}</td>
            <td>{f.source} → {f.destination}</td>
            <td>{new Date(f.departureTime).toLocaleString()}</td>
            <td>₹{f.price}</td>
            <td>{f.availableSeats}/{f.totalSeats}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BookingsList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/admin/bookings');
      setBookings(response.data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading bookings...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <table className="admin-table fade-in-up">
      <thead>
        <tr>
          <th>User</th>
          <th>Flight</th>
          <th>Route</th>
          <th>Amount Paid</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {bookings.map((b) => (
          <tr key={b.bookingId}>
            <td>{b.userName}</td>
            <td>{b.flightNumber}</td>
            <td>{b.source} → {b.destination}</td>
            <td>₹{b.totalPrice}</td>
            <td>
              <span className={`badge ${b.bookingStatus === 'CONFIRMED' ? 'badge-confirmed' : 'badge-cancelled'}`}>
                {b.bookingStatus}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}