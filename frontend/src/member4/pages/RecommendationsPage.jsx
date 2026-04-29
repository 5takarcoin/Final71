import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BASE_URL from "../config";
import { MEMBER4_BASE } from '../basePath';

export default function RecommendationsPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noProfile, setNoProfile] = useState(false);

  useEffect(() => {
    axios.get(`${BASE_URL}/api/jobs/recommendations/${user?.id}`)
      .then(res => setJobs(res.data.data))
      .catch(err => {
        if (err.response?.status === 404) setNoProfile(true);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="layout">
        <p className="m3-help" style={{ marginTop: 22, textAlign: "center" }}>
          Finding best matches for you...
        </p>
      </div>
    );
  }

  if (noProfile) {
    return (
      <div className="layout">
        <div className="card" style={{ maxWidth: 760, margin: "18px auto 0" }}>
          <h2>Recommendations</h2>
          <p className="m3-help">No skills found in your profile.</p>
          <div className="action-row" style={{ marginTop: 12 }}>
            <button type="button" onClick={() => navigate(`${MEMBER4_BASE}/profile`)}>
              Update profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <header className="hero" style={{ gridTemplateColumns: "1fr", alignItems: "start" }}>
        <div>
          <p className="eyebrow">AI</p>
          <h1>Recommendations</h1>
          <p>Personalized job matches based on your profile skills.</p>
        </div>
      </header>

      <section className="grid one-col feature">
        <article className="card">
          {Array.isArray(jobs) && jobs.length ? (
            <div className="m3-list">
              {jobs.map((job) => (
                <div
                  key={job._id}
                  className="m3-item"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/jobs/${job._id}`)}
                  onKeyDown={(e) => e.key === "Enter" && navigate(`/jobs/${job._id}`)}
                >
                  <div className="m3-item-head">
                    <div style={{ minWidth: 0 }}>
                      <h3 className="m3-item-title">{job.jobTitle}</h3>
                      <p className="m3-meta">
                        {job.location} · {job.jobType}
                      </p>
                    </div>
                    <span className="pill ok" style={{ minWidth: 92 }}>
                      {Number(job.matchScore || 0)}% match
                    </span>
                  </div>

                  {job.description ? (
                    <p className="m3-help" style={{ margin: 0 }}>
                      {String(job.description).slice(0, 180)}
                      {String(job.description).length > 180 ? "…" : ""}
                    </p>
                  ) : null}

                  {Array.isArray(job.requiredSkills) && job.requiredSkills.length ? (
                    <div className="m3-chiprow">
                      {job.requiredSkills.slice(0, 10).map((skill, i) => (
                        <span key={`${skill}-${i}`} className="m3-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {job.reason ? (
                    <div className="notice" style={{ marginTop: 0 }}>
                      <strong>Why this match:</strong> {job.reason}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="m3-empty">No matching jobs found based on your skills.</div>
          )}
        </article>
      </section>
    </div>
  );
}