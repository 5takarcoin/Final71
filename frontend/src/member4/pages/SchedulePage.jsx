import React, {useState, useEffect} from 'react';
import axios from 'axios';
import BASE_URL from '../config';

const SchedulePage = () => {

    const [viewDate, setViewDate] = useState(new Date()); // Defaults to today
const [aiText, setAiText] = useState('');

const [isTyping, setIsTyping] = useState(false);

// Helper to get days in the current viewDate month
const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
const monthName = viewDate.toLocaleString('default', { month: 'long' });
const year = viewDate.getFullYear();

    const [interviews, setInterviews] = useState([]);
const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAIOpen, setIsAIOpen] = useState(false);
    const [editingId, setEditingId] = useState(null); // Track which item is being edited
const [formData, setFormData] = useState({
  company: '',
  role: '',
  date: '',
  color: '#B4B9E8',
  notes: '' // New notes field
});


const handleAISubmit = async () => {
  if (!aiText.trim()) return;
  
  setIsTyping(true);
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = user?.id || user?._id;

    // Send the raw text to your new AI route
    const response = await axios.post(`${BASE_URL}/api/interview/ai-schedule`, {
      text: aiText,
      userId: userId
    });

    // The backend returns the newly created interview object
    setInterviews([response.data, ...interviews]);
    
    // Reset and close
    setAiText('');
    setIsAIOpen(false);
    alert("AI successfully scheduled the interview!");
  } catch (err) {
    console.error("AI Schedule failed", err);
    alert(err.response?.data?.message || "AI couldn't figure that out. Try being more specific.");
  } finally {
    setIsTyping(false);
  }
};


const handleCalendarClick = (day) => {
  const month = (viewDate.getMonth() + 1).toString().padStart(2, '0');
  const formattedDay = day.toString().padStart(2, '0');
  const yearStr = viewDate.getFullYear();
  
  const dateString = `${formattedDay}/${month}/${yearStr}`; // For DB Comparison
  const inputDate = `${yearStr}-${month}-${formattedDay}`;   // For HTML Input
  
  const existing = interviews.find(i => i.date === dateString);

  if (existing) {
    setEditingId(existing._id);
    setFormData({ ...existing, date: inputDate });
  } else {
    setEditingId(null);
    setFormData({ company: '', role: '', date: inputDate, color: '#B4B9E8', notes: '' });
  }
  setIsModalOpen(true);
};

  const colorOptions = [
  // Original Brand Colors
  { name: 'Lavender', hex: '#B4B9E8' },
  { name: 'Emerald', hex: '#00A86B' },
  { name: 'Rose', hex: '#FF9B94' },
  
  // New Professional Additions
  { name: 'Sky Blue', hex: '#A0CED9' },   // Calm, informational
  { name: 'Amber', hex: '#FFC857' },      // High priority/Warning
  { name: 'Sage', hex: '#A3B18A' },       // Neutral/Nature
  { name: 'Slate', hex: '#94A3B8' },      // Corporate/Technical
  { name: 'Terracotta', hex: '#E29578' }, // Warm/Unique
  { name: 'Mint', hex: '#99DDC8' },       // Fresh/Follow-up
  { name: 'Soft Gold', hex: '#E9C46A' }   // Premium/Reward
];

  const toggleModal = () => setIsModalOpen(!isModalOpen);
  const toggleAI = () => setIsAIOpen(!isAIOpen);

  const handleOpenAdd = () => {
  setEditingId(null);
  setFormData({ company: '', role: '', date: '', color: '#B4B9E8', notes: '' });
  setIsModalOpen(true);
};

const handleOpenEdit = (interview) => {
  setEditingId(interview.id);
  // Convert DD/MM/YYYY back to YYYY-MM-DD for the date input
  const dateParts = interview.date.split('/');
  const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
  
  setFormData({
    company: interview.company,
    role: interview.role,
    date: formattedDate,
    color: interview.color.match(/#[A-Za-z0-9]+/)?.[0] || '#B4B9E8',
    notes: interview.notes || ''
  });
  setIsModalOpen(true);
};

const handleSubmit = async (e) => {
  e.preventDefault();
  
  const user = JSON.parse(localStorage.getItem('user')); // Convert string to object

    const payload = {
    ...formData,
    userId: user?.id || user?._id, // Handles both .id and ._id formats
    date: formData.date.split('-').reverse().join('/')
    };

  try {
    let response;
    if (editingId) {
      response = await axios.put(`${BASE_URL}/api/interview/${editingId}`, payload);
      setInterviews(interviews.map(i => i._id === editingId ? response.data : i));
    } else {
      response = await axios.post(`${BASE_URL}/api/interview`, payload);
      setInterviews([response.data, ...interviews]);
    }
    
    setFormData({ company: '', role: '', date: '', color: '#B4B9E8', notes: '' });
    setIsModalOpen(false);
    setEditingId(null);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
};

  
useEffect(() => {
  const fetchInterviews = async () => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) return;

      const user = JSON.parse(storedUser);
      const userId = user?.id || user?._id; // Covers both possible ID key names

      if (!userId) return;

      // Pass userId as a query parameter (?userId=...)
      const response = await axios.get(`${BASE_URL}/api/interview`, {
        params: { userId }
      });

      setInterviews(response.data);
    } catch (err) {
      console.error("Fetch failed:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchInterviews();
}, []);

  return (
    <div className="layout">
      <header className="hero" style={{ gridTemplateColumns: '1fr', alignItems: 'start' }}>
        <div>
          <p className="eyebrow">Schedule</p>
          <h1>Interviews</h1>
          <p>Track upcoming interviews and schedule new ones (manually or with AI).</p>
        </div>
      </header>

      <section className="grid two-col feature">
        <article className="card">
          <div className="action-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>Upcoming</h2>
            <button type="button" className="secondary" onClick={handleOpenAdd}>
              Add interview
            </button>
          </div>

          {loading ? (
            <p className="m3-help" style={{ marginTop: 12 }}>Loading interviews…</p>
          ) : interviews.length === 0 ? (
            <div className="m3-empty" style={{ marginTop: 12 }}>
              No interviews scheduled yet.
            </div>
          ) : (
            <div className="m3-list" style={{ marginTop: 12 }}>
              {interviews.map((item, i) => (
                <div key={`${item._id || ''}-${i}`} className="m3-item">
                  <div className="m3-item-head">
                    <div style={{ minWidth: 0 }}>
                      <h3 className="m3-item-title">{item.company}</h3>
                      <p className="m3-meta">
                        {item.role} · {item.date}
                      </p>
                    </div>
                    <button type="button" className="secondary" onClick={() => handleOpenEdit(item)}>
                      Edit
                    </button>
                  </div>
                  <p className="m3-help" style={{ margin: 0 }}>
                    {item.notes || 'No notes added.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="card">
          <div className="action-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>Calendar</h2>
            <button type="button" className="secondary" onClick={toggleAI}>
              AI schedule
            </button>
          </div>

          <div className="m3-panel" style={{ marginTop: 12 }}>
            <div className="action-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="secondary"
                onClick={() => setViewDate(new Date(viewDate.setMonth(viewDate.getMonth() - 1)))}
              >
                Prev
              </button>
              <strong>
                {monthName} {year}
              </strong>
              <button
                type="button"
                className="secondary"
                onClick={() => setViewDate(new Date(viewDate.setMonth(viewDate.getMonth() + 1)))}
              >
                Next
              </button>
            </div>

            <div
              style={{
                marginTop: 12,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gap: 6,
              }}
            >
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => (
                <div
                  key={d}
                  style={{
                    textAlign: 'center',
                    fontSize: 12,
                    fontWeight: 800,
                    color: 'var(--muted)',
                    padding: '6px 0',
                  }}
                >
                  {d}
                </div>
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const monthStr = (viewDate.getMonth() + 1).toString().padStart(2, '0');
                const dateString = `${day.toString().padStart(2, '0')}/${monthStr}/${year}`;
                const interviewOnThisDay = interviews.find((int) => int.date === dateString);

                return (
                  <button
                    key={day}
                    type="button"
                    className={interviewOnThisDay ? '' : 'secondary'}
                    style={{
                      padding: 10,
                      borderRadius: 12,
                      border: '1px solid var(--line)',
                      background: interviewOnThisDay ? 'var(--brand)' : 'var(--surface)',
                      color: interviewOnThisDay ? '#fff' : 'var(--ink)',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                    onClick={() => handleCalendarClick(day)}
                    title={interviewOnThisDay ? `${interviewOnThisDay.company} (${interviewOnThisDay.role})` : 'Add interview'}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </article>
      </section>

      {isModalOpen ? (
        <div className="fixed inset-0 z-50" style={{ display: 'grid', placeItems: 'center' }}>
          <div
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)' }}
            onClick={toggleModal}
          />
          <div className="card" style={{ position: 'relative', width: 'min(560px, 92vw)' }}>
            <div className="action-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>{editingId ? 'Edit interview' : 'New interview'}</h2>
              <button type="button" className="secondary" onClick={toggleModal}>
                Close
              </button>
            </div>

            <form className="form-grid" style={{ marginTop: 12 }} onSubmit={handleSubmit}>
              <div className="m3-field">
                <label>Company</label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>

              <div className="m3-field">
                <label>Role</label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                />
              </div>

              <div className="action-row">
                <div className="m3-field" style={{ flex: 1, minWidth: 240 }}>
                  <label>Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div className="m3-field" style={{ flex: 1, minWidth: 240 }}>
                  <label>Color</label>
                  <select
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  >
                    {colorOptions.map((opt) => (
                      <option key={opt.hex} value={opt.hex}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="m3-field">
                <label>Notes</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Focus on technical skills..."
                />
              </div>

              <button type="submit">{editingId ? 'Update' : 'Create'}</button>
            </form>
          </div>
        </div>
      ) : null}

      {isAIOpen ? (
        <div className="fixed inset-0 z-50" style={{ display: 'grid', placeItems: 'center' }}>
          <div
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)' }}
            onClick={() => setIsAIOpen(false)}
          />
          <div className="card" style={{ position: 'relative', width: 'min(720px, 92vw)' }}>
            <div className="action-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>AI Scheduler</h2>
              <button type="button" className="secondary" onClick={() => setIsAIOpen(false)}>
                Close
              </button>
            </div>

            <p className="m3-help" style={{ marginTop: 10 }}>
              Example: <span className="m3-kbd">Interview with Amazon next Friday for Backend Role</span>
            </p>

            <textarea
              style={{ marginTop: 10 }}
              rows={5}
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              placeholder="Type your schedule request..."
            />

            <div className="action-row" style={{ marginTop: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={handleAISubmit}
                disabled={!aiText.trim() || isTyping}
              >
                {isTyping ? 'Processing…' : 'Schedule'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SchedulePage;