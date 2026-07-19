import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Search, PlaneTakeoff, PlaneLanding, PackageSearch } from 'lucide-react';
import api from '../services/api';
import AirportAutocomplete from '../components/AirportAutocomplete';

export default function Home() {
  const [searchData, setSearchData] = useState({
    source: '',
    destination: '',
    date: '',
    passengers: 1,
  });
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const navigate = useNavigate();

  const handleFieldChange = (name, value) => {
    setSearchData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange = (e) => {
    setSearchData({ ...searchData, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSearched(true);

    try {
      const response = await api.get('/flights/search', {
        params: {
          source: searchData.source,
          destination: searchData.destination,
          date: searchData.date,
        },
      });
      setFlights(response.data);
    } catch (err) {
      setError('Failed to search flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookClick = (flightId) => {
    navigate(`/book/${flightId}?passengers=${searchData.passengers}`);
  };

  return (
    <div>
      <div className="hero">
        <h1>Fly Anywhere, Anytime</h1>
        <p>Search and book flights across India with ease</p>
      </div>

      <div className="search-card">
        <form onSubmit={handleSearch}>
          <div className="search-grid">
            <div>
              <span className="field-label"><PlaneTakeoff size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />From</span>
              <AirportAutocomplete
                name="source"
                placeholder="Departure city"
                value={searchData.source}
                onChange={handleFieldChange}
              />
            </div>
            <div>
              <span className="field-label"><PlaneLanding size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />To</span>
              <AirportAutocomplete
                name="destination"
                placeholder="Destination city"
                value={searchData.destination}
                onChange={handleFieldChange}
              />
            </div>
            <div>
              <span className="field-label"><Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Departure Date</span>
              <input
                type="date"
                name="date"
                value={searchData.date}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <span className="field-label"><Users size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Passengers</span>
              <input
                type="number"
                name="passengers"
                min="1"
                max="6"
                placeholder="1"
                value={searchData.passengers}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button type="submit" disabled={loading} className="btn-gold" style={{ width: 'auto', padding: '13px 50px' }}>
              <Search size={16} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              {loading ? 'Searching...' : 'Search Flights'}
            </button>
          </div>
        </form>
      </div>

      <div className="page-container">
        {error && <p className="error-text">{error}</p>}

        {searched && !loading && flights.length === 0 && !error && (
          <div className="empty-state">
            <PackageSearch size={48} />
            <p>No flights found for this route on this date.</p>
          </div>
        )}

        <div>
          {flights.map((flight) => (
            <div key={flight.flightId} className="card fade-in-up">
              <div className="card-row">
                <div>
                  <div className="flight-title">{flight.airlineName} — {flight.flightNumber}</div>
                  <p className="flight-detail"><MapPin size={13} />{flight.source} → {flight.destination}</p>
                  <p className="flight-detail"><PlaneTakeoff size={13} />Departure: {new Date(flight.departureTime).toLocaleString()}</p>
                  <p className="flight-detail"><PlaneLanding size={13} />Arrival: {new Date(flight.arrivalTime).toLocaleString()}</p>
                  <p className="flight-detail"><Users size={13} />Available Seats: {flight.availableSeats} / {flight.totalSeats}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="flight-price">₹{flight.price}</div>
                  <button
                    onClick={() => handleBookClick(flight.flightId)}
                    disabled={flight.availableSeats < searchData.passengers}
                    className="btn-primary"
                    style={{ width: 'auto' }}
                  >
                    {flight.availableSeats < searchData.passengers ? 'Not Enough Seats' : 'Book Now'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}