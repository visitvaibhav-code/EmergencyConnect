
import { useState } from 'react'
import './App.css'

const vehicles = [
  {
    id: 1,
    name: 'City Care Ambulance',
    type: 'Ambulance',
    icon: '🚑',
    distance: '1.2 km away',
    arrival: '5–8 min',
    fare: '₹800',
    description: 'Registered ambulance service',
    tag: 'Medical support',
  },
  {
    id: 2,
    name: 'Life Support Ambulance',
    type: 'Ambulance',
    icon: '🚑',
    distance: '2.4 km away',
    arrival: '8–12 min',
    fare: '₹1,200',
    description: 'Equipped ambulance service',
    tag: 'Medical support',
  },
  {
    id: 3,
    name: 'Nearby Private Car',
    type: 'Private vehicle',
    icon: '🚗',
    distance: '0.8 km away',
    arrival: '4–6 min',
    fare: '₹250',
    description: 'Ordinary transport, not an ambulance',
    tag: 'Regular transport',
  },
]

function App() {
  const [location, setLocation] = useState('')
  const [destination, setDestination] = useState('')
  const [vehicleType, setVehicleType] = useState('All')
  const [message, setMessage] = useState('')
  const [listening, setListening] = useState(false)
  const [booking, setBooking] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [voiceStep, setVoiceStep] = useState('need')

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition


  const speak = (text, onFinished) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-IN'

      utterance.onend = () => {
        if (onFinished) onFinished()
      }

      window.speechSynthesis.speak(utterance)
    }
  }

  const listenFor = (step) => {
    if (!SpeechRecognition) {
      setMessage('Voice input is not supported. Please enter details manually.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.continuous = false

    recognition.onstart = () => {
      setListening(true)
      setMessage('Listening... Please speak.')
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim()
      const lower = transcript.toLowerCase()

      setMessage(`You said: "${transcript}"`)

      if (step === 'need') {
        if (lower.includes('ambulance') || lower.includes('emergency')) {
          setVehicleType('Ambulance')
        } else if (lower.includes('private car')) {
          setVehicleType('Private vehicle')
        } else {
          setVehicleType('All')
        }

        setVoiceStep('pickup')

        speak('Please tell me your pickup location.', () => {
          listenFor('pickup')
        })

      } else if (step === 'pickup') {
        setLocation(transcript)
        setVoiceStep('destination')

        speak('Thank you. Now tell me the hospital or destination name.', () => {
          listenFor('destination')
        })

      } else if (step === 'destination') {
        setDestination(transcript)
        setVoiceStep('complete')

        setMessage(`Pickup: ${location} | Destination: ${transcript}`)

        document.getElementById('vehicles')?.scrollIntoView({
          behavior: 'smooth',
        })

        speak('I found sample vehicle options. Please select a vehicle and confirm your demo booking.')
      }
    }

    recognition.onerror = (event) => {
      setMessage(`Voice recognition error: ${event.error}. Please try again or enter details manually.`)
    }

    recognition.onend = () => {
      setListening(false)
    }

    recognition.start()
  }

  const startVoiceBooking = () => {
    setVoiceStep('need')
    listenFor('need')
  }


  const findVehicles = () => {
    if (!location.trim()) {
      setMessage('Please enter your pickup location first.')
      speak('कृपया अपना स्थान बताएं।')
      return
    }

    setMessage('Showing demo vehicles near your entered location.')
    document.getElementById('vehicles')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  const filteredVehicles = vehicles.filter((vehicle) => {
    return vehicleType === 'All' || vehicle.type === vehicleType
  })

  const confirmBooking = () => {
    setConfirmed(true)
    speak('आपकी डेमो बुकिंग की पुष्टि हो गई है।')
  }

  const closeBooking = () => {
    setBooking(null)
    setConfirmed(false)
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">✚</span>
          <span>Emergency<span className="brand-highlight">Connect</span></span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#how-it-works">How it works</a>
          <a href="#vehicles">Available vehicles</a>
        </nav>

        <a className="emergency-link" href="tel:112">
          <span>☎</span> Emergency 112
        </a>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-content">
            <div className="availability">
              <span className="status-dot"></span>
              VOICE-FIRST EMERGENCY TRANSPORT
            </div>

            <h1>
              Help is closer
              <br />
              than you <span>think.</span>
            </h1>

            <p className="hero-description">
              Find nearby ambulances and transport options with simple voice
              commands. Get help without struggling through complicated forms.
            </p>

            <div className="hero-actions">
              <button
                className={`voice-button ${listening ? 'listening' : ''}`}
                onClick={startVoiceBooking}
                type="button"
              >
                <span className="mic-icon">🎙️</span>
                {listening ? 'Listening...' : 'Book using your voice'}
              </button>

              <a className="secondary-button" href="#booking-form">
                Enter details manually
              </a>
            </div>

            {message && (
              <div className="message" role="status">
                {message}
              </div>
            )}

            <div className="language-note">
              🌐 Voice support: Hindi and English (browser dependent)
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-circle">
              <div className="medical-cross">✚</div>
              <div className="main-ambulance">🚑</div>
              <div className="floating-card floating-top">
                <span className="floating-icon">📍</span>
                <div>
                  <strong>Nearby help</strong>
                  <small>Find transport options</small>
                </div>
              </div>
              <div className="floating-card floating-bottom">
                <span className="floating-icon">🎙️</span>
                <div>
                  <strong>Just speak</strong>
                  <small>Simple voice booking</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="booking-section" id="booking-form">
          <div className="section-heading">
            <span className="eyebrow">GET STARTED</span>
            <h2>Where do you need help?</h2>
            <p>Enter your pickup and destination details to see demo options.</p>
          </div>

          <div className="booking-panel">
            <div className="field">
              <label htmlFor="pickup">Pickup location</label>
              <div className="input-wrap">
                <span>📍</span>
                <input
                  id="pickup"
                  type="text"
                  placeholder="Enter your current location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="destination">Hospital / Destination</label>
              <div className="input-wrap">
                <span>🏥</span>
                <input
                  id="destination"
                  type="text"
                  placeholder="Enter hospital or destination"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                />
              </div>
            </div>

            <button className="search-button" onClick={findVehicles} type="button">
              Find vehicles <span>→</span>
            </button>
          </div>

          <p className="privacy-note">
            Your entered location is used only for this local demo. No GPS
            tracking or real provider search is performed.
          </p>
        </section>

        <section className="vehicles-section" id="vehicles">
          <div className="vehicles-heading">
            <div>
              <span className="eyebrow">TRANSPORT OPTIONS</span>
              <h2>Available demo vehicles</h2>
              <p>Example listings to demonstrate the booking experience.</p>
            </div>

            <div className="filter-buttons" aria-label="Filter vehicles">
              {['All', 'Ambulance', 'Private vehicle'].map((type) => (
                <button
                  key={type}
                  className={vehicleType === type ? 'filter active' : 'filter'}
                  onClick={() => setVehicleType(type)}
                  type="button"
                >
                  {type === 'Private vehicle' ? 'Private cars' : type}
                </button>
              ))}
            </div>
          </div>

          <div className="vehicle-grid">
            {filteredVehicles.map((vehicle) => (
              <article className="vehicle-card" key={vehicle.id}>
                <div className="vehicle-card-top">
                  <div className="vehicle-icon">{vehicle.icon}</div>
                  <span className="vehicle-tag">{vehicle.tag}</span>
                </div>

                <h3>{vehicle.name}</h3>
                <p className="vehicle-description">{vehicle.description}</p>

                <div className="vehicle-details">
                  <div>
                    <span>Distance</span>
                    <strong>{vehicle.distance}</strong>
                  </div>
                  <div>
                    <span>Estimated arrival</span>
                    <strong>{vehicle.arrival}</strong>
                  </div>
                  <div>
                    <span>Estimated fare</span>
                    <strong>{vehicle.fare}</strong>
                  </div>
                </div>

                <button
                  className="book-button"
                  onClick={() => {
                    setBooking(vehicle)
                    setConfirmed(false)
                  }}
                  type="button"
                >
                  Select this vehicle <span>→</span>
                </button>

                {vehicle.type === 'Private vehicle' && (
                  <p className="vehicle-warning">
                    Not suitable as a replacement for an equipped ambulance
                    during a medical emergency.
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section-heading">
            <span className="eyebrow">SIMPLE AND ACCESSIBLE</span>
            <h2>How EmergencyConnect works</h2>
            <p>Three simple steps to demonstrate the booking process.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon">🎙️</div>
              <span className="step-number">01</span>
              <h3>Speak or type</h3>
              <p>Tell us what kind of transport you need in your own words.</p>
            </div>
            <div className="step-card">
              <div className="step-icon">📍</div>
              <span className="step-number">02</span>
              <h3>View options</h3>
              <p>Explore example vehicle options, estimated arrival and fare.</p>
            </div>
            <div className="step-card">
              <div className="step-icon">✓</div>
              <span className="step-number">03</span>
              <h3>Confirm booking</h3>
              <p>Review your selected option and confirm a demo booking.</p>
            </div>
          </div>
        </section>

        <section className="emergency-banner">
          <div>
            <span className="eyebrow">NEED IMMEDIATE HELP?</span>
            <h2>For emergencies, call 112.</h2>
            <p>EmergencyConnect is a prototype and is not an emergency dispatch service.</p>
          </div>
          <a href="tel:112" className="call-button">Call 112 <span>↗</span></a>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">✚</span>
          <span>Emergency<span className="brand-highlight">Connect</span></span>
        </a>
        <p>Designed to make emergency transport access simpler.</p>
        <span>Prototype demo · Sample data only</span>
      </footer>

      {booking && (
        <div className="modal-backdrop" role="presentation" onClick={closeBooking}>
          <div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={closeBooking}
              type="button"
              aria-label="Close"
            >
              ×
            </button>

            {confirmed ? (
              <div className="confirmation">
                <div className="success-icon">✓</div>
                <h2 id="modal-title">Demo booking confirmed!</h2>
                <p>
                  Your selection has been recorded in this demonstration.
                  No driver has been contacted.
                </p>
                <button className="book-button" onClick={closeBooking} type="button">
                  Done
                </button>
              </div>
            ) : (
              <>
                <span className="eyebrow">REVIEW YOUR SELECTION</span>
                <h2 id="modal-title">Confirm your demo booking</h2>
                <div className="modal-vehicle">
                  <span>{booking.icon}</span>
                  <div>
                    <strong>{booking.name}</strong>
                    <small>{booking.type}</small>
                  </div>
                </div>
                <div className="modal-details">
                  <p><span>Pickup</span><strong>{location || 'Not entered'}</strong></p>
                  <p><span>Destination</span><strong>{destination || 'Not entered'}</strong></p>
                  <p><span>Estimated arrival</span><strong>{booking.arrival}</strong></p>
                  <p><span>Estimated fare</span><strong>{booking.fare}</strong></p>
                </div>
                <button className="book-button" onClick={confirmBooking} type="button">
                  Confirm demo booking
                </button>
                <p className="modal-note">
                  This is a simulated booking. No payment or real-world dispatch occurs.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
export default App
