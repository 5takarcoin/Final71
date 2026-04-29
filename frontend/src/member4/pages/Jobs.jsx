import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import BASE_URL from '../config';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'saved'

  const navigate = useNavigate();

  // Filter States
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('All');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState(0);

  const user = JSON.parse(localStorage.getItem('user'));

  // 1. Fetch Logic - Handles both Search and Bookmarks
  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      
      // Determine which endpoint to hit based on the active tab
      const endpoint = activeTab === 'all' 
        ? `${BASE_URL}/api/search/search` 
        : `${BASE_URL}/api/search/bookmarks/${user?.id}`;

      try {
        const response = await axios.get(endpoint, {
          params: {
            keyword: search || undefined,
            jobType: jobType === 'All' ? undefined : jobType,
            location: location || undefined,
            minSalary: Number(salary) > 0 ? salary : undefined,
            userId: user?.id // Vital for the backend to flag isBookmarked: true/false
          }
        });

        let data = response.data.data || [];
        
        // When in 'saved' tab, we force the icon to be 'on'
        if (activeTab === 'saved') {
          data = data.map(job => ({ ...job, isBookmarked: true }));
        }
        
        setJobs(data);
      } catch (error) {
        console.error("Fetch Error:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => getData(), 400);
    return () => clearTimeout(timer);
  }, [activeTab, search, jobType, location, salary, user?.id]);

  // 2. Toggle Bookmark Logic (Optimistic UI)
  const toggleBookmark = async (jobId) => {
    if (!user) return alert("Please login to bookmark jobs");

    // Instant UI Update
    const originalJobs = [...jobs];
    setJobs(prevJobs => 
      prevJobs.map(job => 
        job._id === jobId ? { ...job, isBookmarked: !job.isBookmarked } : job
      )
    );

    try {
      const response = await axios.post(`${BASE_URL}/api/search/bookmarks/toggle`, {
        jobId,
        userId: user.id
      });

      // If we are in the 'saved' tab and unbookmarked, remove it from list
      if (activeTab === 'saved' && response.data.bookmarked === false) {
        setJobs(prevJobs => prevJobs.filter(job => job._id !== jobId));
      }
    } catch (error) {
      console.error("Bookmark error", error);
      setJobs(originalJobs); // Revert UI if server fails
    }
  };

  return (
    <div className="m3-page">
      <header className="m3-header">
        <div>
          <h1 className="m3-title">Jobs</h1>
          <p className="m3-subtitle">Search, filter, and bookmark roles.</p>
        </div>
      </header>

      <div className="m3-split">
        <aside className="m3-panel">
          <h2 style={{ marginBottom: 10 }}>Filters</h2>

          <div className="form-grid">
            <div className="m3-field">
              <label>Job type</label>
              <div className="form-grid" style={{ gap: 8 }}>
                {['All', 'Full-Time', 'Part-Time', 'Contract', 'Internship'].map((type) => (
                  <label key={type} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <input
                      type="radio"
                      name="type"
                      checked={jobType === type}
                      onChange={() => setJobType(type)}
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="m3-field">
              <label>Location</label>
              <input
                type="text"
                placeholder="e.g. Dhaka"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="m3-field">
              <label>Min salary</label>
              <p className="m3-help" style={{ marginTop: -2 }}>
                <span className="m3-kbd">{salary.toLocaleString()} BDT</span>
              </p>
              <input
                type="range"
                min="0"
                max="150000"
                step="5000"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
              />
              <p className="m3-help">0 → 150k+</p>
            </div>
          </div>
        </aside>

        <main className="m3-panel">
          <div className="tabs" style={{ marginTop: 0 }}>
            <button
              type="button"
              className={activeTab === 'all' ? 'active' : ''}
              onClick={() => setActiveTab('all')}
            >
              All Opportunities
            </button>
            <button
              type="button"
              className={activeTab === 'saved' ? 'active' : ''}
              onClick={() => setActiveTab('saved')}
            >
              Saved Jobs{activeTab === 'saved' ? ` (${jobs.length})` : ''}
            </button>
          </div>

          {activeTab === 'all' ? (
            <div className="form-grid" style={{ marginTop: 14 }}>
              <div className="m3-field">
                <label>Search</label>
                <input
                  type="text"
                  placeholder="Search by job title or skills (e.g. React, Node)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          ) : null}

          <div style={{ marginTop: 14 }} className="m3-list">
            {loading ? (
              <p className="m3-help">Updating results...</p>
            ) : jobs.length > 0 ? (
              jobs.map((job) => (
                <div key={job._id} className="m3-item">
                  <div className="m3-item-head">
                    <div style={{ minWidth: 0 }}>
                      <h3 className="m3-item-title">{job.jobTitle}</h3>
                      <p className="m3-meta">
                        {job.location} · {job.employerId} · {job.jobType}
                      </p>
                    </div>

                    <div className="m3-actions">
                      <button
                        type="button"
                        className="m3-bookmark"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(job._id);
                        }}
                        title={job.isBookmarked ? 'Remove bookmark' : 'Save job'}
                      >
                        {job.isBookmarked ? 'Saved' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => navigate(`/jobs/${job._id}`)}
                      >
                        View
                      </button>
                    </div>
                  </div>

                  {Array.isArray(job.requiredSkills) && job.requiredSkills.length ? (
                    <div className="m3-chiprow">
                      {job.requiredSkills.slice(0, 10).map((skill) => (
                        <span key={skill} className="m3-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {job.description ? (
                    <p className="m3-help" style={{ fontStyle: 'italic' }}>
                      “{String(job.description).slice(0, 180)}{String(job.description).length > 180 ? '…' : ''}”
                    </p>
                  ) : null}

                  <div className="m3-actions" style={{ justifyContent: 'space-between' }}>
                    <p className="m3-help" style={{ margin: 0 }}>
                      Est. salary:{' '}
                      <strong style={{ color: 'var(--ink)' }}>
                        {job.salary?.min?.toLocaleString?.() || '—'} -{' '}
                        {job.salary?.max?.toLocaleString?.() || '—'} BDT
                      </strong>
                    </p>
                    <button type="button" onClick={() => navigate(`/jobs/${job._id}`)}>
                      Apply / Details
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="m3-empty">
                {activeTab === 'all'
                  ? 'No matches found.'
                  : "You haven't saved any jobs yet."}
                {activeTab === 'all' ? (
                  <div style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        setSearch('');
                        setJobType('All');
                        setLocation('');
                        setSalary(0);
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Jobs;