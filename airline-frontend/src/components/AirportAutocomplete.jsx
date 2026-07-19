import { useState, useRef, useEffect } from 'react';
import airports from '../data/airports';

export default function AirportAutocomplete({ name, placeholder, value, onChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const input = e.target.value;
    onChange(name, input);

    if (input.trim().length === 0) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const filtered = airports.filter(
      (a) =>
        a.city.toLowerCase().includes(input.toLowerCase()) ||
        a.code.toLowerCase().includes(input.toLowerCase())
    );
    setSuggestions(filtered);
    setShowDropdown(true);
  };

  const handleSelect = (airport) => {
    onChange(name, airport.city);
    setShowDropdown(false);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', flex: '1 1 180px' }}>
      <input
        type="text"
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={handleInputChange}
        onFocus={() => value.length > 0 && setShowDropdown(true)}
        autoComplete="off"
        required
        style={{ width: '100%' }}
      />
      {showDropdown && suggestions.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'white',
            border: '1px solid #ccc',
            borderRadius: '6px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            zIndex: 10,
            maxHeight: '220px',
            overflowY: 'auto',
          }}
        >
          {suggestions.map((airport) => (
            <div
              key={airport.code}
              onClick={() => handleSelect(airport)}
              style={{
                padding: '10px 12px',
                cursor: 'pointer',
                borderBottom: '1px solid #eee',
                fontSize: '13px',
              }}
              onMouseDown={(e) => e.preventDefault()}
            >
              <strong>{airport.city}</strong> ({airport.code})
              <div style={{ fontSize: '11px', color: '#777' }}>{airport.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}