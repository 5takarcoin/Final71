import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BASE_URL from "../config";
import { MEMBER4_BASE } from '../basePath';

const BASE = `${BASE_URL}`;

export default function EmployerDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [activeTab, setActiveTab] = useState("jobs");
  const [scheduleForm, setScheduleForm] = useState({
    date: "", role: "", notes: "", color: "#B4B9E8"
  });
  const [scheduling, setScheduling] = useState(false);
  const [scheduled, setScheduled] = useState(false);

  useEffect(() => {
    // fetch employer's jobs
    axios.get(`${BASE}/api/jobs/employer/${user?.id}`)
      .then(res => setJobs(res.data.data || res.data))
      .catch(err => console.error(err));

    // fetch all applications for this employer
    axios.get(`${BASE}/api/applications/employer/${user?.id}`)
      .then(res => setApplications(res.data.data || []))
      .catch(err => console.error(err));
  }, []);

  const handleStatusChange = async (applicationId, status) => {
    try {
      await axios.patch(`${BASE}/api/applications/${applicationId}/status`, { status });
      setApplications(prev => prev.map(a =>
        a._id === applicationId ? { ...a, status } : a
      ));
      if (selectedApplicant?._id === applicationId) {
        setSelectedApplicant(prev => ({ ...prev, status }));
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

 const handleSchedule = async () => {
  setScheduling(true);
  try {
    await axios.post(`${BASE_URL}/api/interview`, {
      applicantId: selectedApplicant.applicantId,
      employerId: user?.id,
      jobId: selectedApplicant.jobId,
      company: user?.name,
      role: selectedApplicant.jobTitle,
      date: scheduleForm.date,
      notes: scheduleForm.notes,
      color: scheduleForm.color,
    });
    setScheduled(true);
    setTimeout(() => {
      setShowSchedule(false);
      setScheduled(false);
      setScheduleForm({ date: "", role: "", notes: "", color: "#B4B9E8" });
    }, 1500);
  } catch (err) {
    console.error("Schedule error:", err.response?.data);
    alert(err.response?.data?.message || "Failed to schedule interview");
  }
  setScheduling(false);
};
  const filteredApps = selectedJob
    ? applications.filter(a => a.jobId === selectedJob._id)
    : applications;

  const statusColor = (status) => {
    switch (status) {
      case "Applied":
        return "pill ok";
      case "Shortlisted":
        return "pill warn";
      case "Interview":
        return "pill ok";
      case "Rejected":
        return "pill warn";
      default:
        return "pill";
    }
  };

  return (
    <div className="layout">
      <header className="hero">
        <div>
          <p className="eyebrow">Employer</p>
          <h1>Employer Dashboard</h1>
          <p>{user?.name} · {user?.email}</p>
        </div>
        <div className="hero-stats" style={{ gridTemplateColumns: "repeat(3, minmax(95px, 1fr))" }}>
          <div>
            <strong>{jobs.length}</strong>
            <span>Total Jobs</span>
          </div>
          <div>
            <strong>{applications.length}</strong>
            <span>Total Applicants</span>
          </div>
          <div>
            <strong>{applications.filter((a) => a.status === "Shortlisted").length}</strong>
            <span>Shortlisted</span>
          </div>
        </div>
      </header>

      <div className="action-row" style={{ marginTop: 12, justifyContent: "space-between" }}>
        <div className="tabs" style={{ marginTop: 0 }}>
          <button type="button" className={activeTab === "jobs" ? "active" : ""} onClick={() => setActiveTab("jobs")}>
            Jobs
          </button>
          <button type="button" className={activeTab === "applicants" ? "active" : ""} onClick={() => setActiveTab("applicants")}>
            Applicants
          </button>
        </div>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            localStorage.clear();
            navigate(`${MEMBER4_BASE}/login`);
          }}
        >
          Logout
        </button>
      </div>

      {activeTab === "jobs" ? (
        <section className="grid one-col feature">
          <article className="card">
            <h2>Job postings</h2>
            {jobs.length === 0 ? (
              <div className="m3-empty">No job postings found.</div>
            ) : (
              <div className="m3-list">
                {jobs.map((job) => (
                  <div key={job._id} className="m3-item">
                    <div className="m3-item-head">
                      <div style={{ minWidth: 0 }}>
                        <h3 className="m3-item-title">{job.jobTitle}</h3>
                        <p className="m3-meta">{job.location} · {job.jobType}</p>
                      </div>
                      <div className="m3-actions">
                        <span className={job.status === "Open" ? "pill ok" : "pill"}>{job.status}</span>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => {
                            setSelectedJob(job);
                            setActiveTab("applicants");
                          }}
                        >
                          View applicants
                        </button>
                      </div>
                    </div>
                    {Array.isArray(job.requiredSkills) && job.requiredSkills.length ? (
                      <div className="m3-chiprow">
                        {job.requiredSkills.slice(0, 6).map((s, i) => (
                          <span key={`${s}-${i}`} className="m3-chip">
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>
      ) : null}

      {activeTab === "applicants" ? (
        <section className="grid two-col feature">
          <article className="card">
            <h2>Applicants</h2>
            {selectedJob ? (
              <p className="m3-help">
                Filtering by: <strong style={{ color: "var(--ink)" }}>{selectedJob.jobTitle}</strong>{" "}
                <button type="button" className="secondary" style={{ marginLeft: 10 }} onClick={() => setSelectedJob(null)}>
                  Clear
                </button>
              </p>
            ) : null}

            {filteredApps.length === 0 ? (
              <div className="m3-empty">No applicants yet.</div>
            ) : (
              <div className="list" style={{ maxHeight: 520 }}>
                {filteredApps.map((app) => (
                  <div
                    key={app._id}
                    className="list-item"
                    style={{ cursor: "pointer", background: selectedApplicant?._id === app._id ? "#f1f5ef" : undefined }}
                    onClick={() => setSelectedApplicant(app)}
                  >
                    <div>
                      <h3 style={{ margin: 0 }}>{app.applicantName}</h3>
                      <p style={{ margin: "6px 0 0" }}>{app.jobTitle}</p>
                    </div>
                    <span className={statusColor(app.status)}>{app.status}</span>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="card">
            <h2>Applicant details</h2>
            {!selectedApplicant ? (
              <div className="m3-empty">Select an applicant to view details.</div>
            ) : (
              <>
                <p className="m3-help" style={{ marginTop: -6 }}>
                  <strong style={{ color: "var(--ink)" }}>{selectedApplicant.applicantName}</strong> ·{" "}
                  {selectedApplicant.jobTitle}
                </p>

                <div className="m3-field" style={{ marginTop: 12 }}>
                  <label>Status</label>
                  <select
                    value={selectedApplicant.status}
                    onChange={(e) => handleStatusChange(selectedApplicant._id, e.target.value)}
                  >
                    {["Applied", "Shortlisted", "Interview", "Rejected"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginTop: 14 }}>
                  <p className="m3-help" style={{ marginBottom: 8 }}>
                    <strong style={{ color: "var(--ink)" }}>Cover letter</strong>
                  </p>
                  <div className="m3-panel" style={{ padding: 14 }}>
                    <p className="m3-help" style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                      {selectedApplicant.coverLetter || "—"}
                    </p>
                  </div>
                </div>

                <div style={{ marginTop: 14 }}>
                  {!showSchedule ? (
                    <button type="button" className="secondary" onClick={() => setShowSchedule(true)}>
                      Schedule interview
                    </button>
                  ) : (
                    <div className="m3-panel" style={{ padding: 14 }}>
                      <div className="form-grid">
                        <div className="m3-field">
                          <label>Date</label>
                          <input
                            type="datetime-local"
                            value={scheduleForm.date || ""}
                            onChange={(e) => setScheduleForm((p) => ({ ...p, date: e.target.value }))}
                            min={new Date().toISOString().slice(0, 16)}
                          />
                        </div>
                        <div className="m3-field">
                          <label>Notes</label>
                          <textarea
                            rows={3}
                            value={scheduleForm.notes}
                            onChange={(e) => setScheduleForm((p) => ({ ...p, notes: e.target.value }))}
                            placeholder="e.g. Zoom link, topics to discuss..."
                          />
                        </div>
                        <div className="action-row">
                          <button
                            type="button"
                            onClick={handleSchedule}
                            disabled={scheduling || !scheduleForm.date}
                          >
                            {scheduling ? "Scheduling..." : scheduled ? "Scheduled" : "Confirm"}
                          </button>
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => setShowSchedule(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </article>
        </section>
      ) : null}
    </div>
  );
}