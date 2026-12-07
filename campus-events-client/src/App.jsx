
import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://127.0.0.1:8000/api/events';

function App() {
  const [events, setEvents] = useState([]);

  const [form, setForm] = useState({
    title: '',
    venue: '',
    event_date: '',
    description: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // GET: Retrieve events from Laravel
  async function fetchEvents() {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error('Unable to retrieve events.');
      }

      const data = await response.json();
      setEvents(data);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Load events when the component first appears
  useEffect(() => {
    fetchEvents();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  // Reset the form
  function resetForm() {
    setForm({
      title: '',
      venue: '',
      event_date: '',
      description: ''
    });

    setEditingId(null);
    setShowForm(false);
    setErrors({});
  }

  // POST: Create event / PUT: Update event
  async function handleSubmit(e) {
    e.preventDefault();

    setErrors({});
    setMessage('');
    setSubmitting(true);

    const isEditing = editingId !== null;

    const url = isEditing
      ? `${API_URL}/${editingId}`
      : API_URL;

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (response.status === 422) {
        setErrors(data.errors || {});
        setMessage('Please correct the highlighted fields.');
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong.');
      }

      setMessage(
        isEditing
          ? 'Event updated successfully!'
          : 'Event created successfully!'
      );

      resetForm();
      await fetchEvents();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Load event information into the form
  function handleEdit(event) {
    setForm({
      title: event.title,
      venue: event.venue,
      event_date: event.event_date,
      description: event.description
    });

    setEditingId(event.id);
    setErrors({});
    setMessage('');
    setShowForm(true);
  }

  // DELETE: Remove event from Laravel
  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    setMessage('');

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete event.');
      }

      setMessage('Event deleted successfully!');
      await fetchEvents();

    } catch (error) {
      setMessage(error.message);
    }
  }

  // Display field-specific validation errors
  function showError(field) {
    return errors[field] && (
      <small className="field-error">
        {errors[field][0]}
      </small>
    );
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>CampusEvents</h2>
        <p>Management System</p>

        <nav>
          <a className="active" href="#dashboard">
            Dashboard
          </a>

          <a href="#events">
            Manage Events
          </a>
        </nav>

        <div className="sidebar-footer">
          Campus Event Management
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>Campus Events Dashboard</h1>
            <p>Manage your campus activities and events.</p>
          </div>

          <button
            className="add-button"
            onClick={() => {
              resetForm();
              setMessage('');
              setShowForm(true);
            }}
          >
            + Add Event
          </button>
        </header>

        {message && (
          <div className="message">
            {message}
          </div>
        )}

        <section className="stats">
          <div className="stat-card">
            <span>Total Events</span>
            <h2>{events.length}</h2>
          </div>

          <div className="stat-card">
            <span>Upcoming Events</span>
            <h2>
              {events.filter(event =>
                event.event_date >=
                new Date().toLocaleDateString('en-CA')
              ).length}
            </h2>
          </div>
        </section>

        {showForm && (
          <section className="form-card">

            <h2>
              {editingId !== null
                ? 'Edit Event'
                : 'Add New Event'}
            </h2>

            <form onSubmit={handleSubmit}>

              <label>Event Title</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter event title"
                required
              />
              {showError('title')}

              <label>Venue</label>
              <input
                type="text"
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="Enter event venue"
                required
              />
              {showError('venue')}

              <label>Event Date</label>
              <input
                type="date"
                name="event_date"
                value={form.event_date}
                onChange={handleChange}
                required
              />
              {showError('event_date')}

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter event description"
                required
              />
              {showError('description')}

              <div className="form-actions">

                <button
                  type="submit"
                  className="save-button"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Event'
                      : 'Save Event'}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>

              </div>
            </form>
          </section>
        )}

        <section className="events-section" id="events">

          <h2>Event Management</h2>

          {loading ? (
            <p>Loading events...</p>
          ) : events.length === 0 ? (
            <p className="empty-message">
              No events found. Click Add Event to get started.
            </p>
          ) : (

            <div className="table-container">
              <table>

                <thead>
                  <tr>
                    <th>Event Title</th>
                    <th>Venue</th>
                    <th>Event Date</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {events.map(event => (
                    <tr key={event.id}>

                      <td>{event.title}</td>
                      <td>{event.venue}</td>
                      <td>{event.event_date}</td>
                      <td>{event.description}</td>

                      <td>
                        <button
                          className="edit-button"
                          onClick={() => handleEdit(event)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(event.id)}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}

export default App;
