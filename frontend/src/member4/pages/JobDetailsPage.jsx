import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import BASE_URL from "../config";

export default function JobDetailsPage() {
  const { jobId } = useParams();
  const user = JSON.parse(localStorage.getItem("user"));

  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [generating, setGenerating] = useState(false);

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

const handleSend = async (letter) => {
  setSending(true);
  try {
    await axios.post(`${BASE_URL}/api/applications/apply`, {
      jobId: job._id,
      applicantId: user?.id,
      employerId: job.employerId,
      coverLetter: letter,
      applicantName: user?.name,
      jobTitle: job.jobTitle,
    });
    setSent(true);
  } catch (err) {
    if (err.response?.data?.message === "Already applied to this job") {
      alert("You have already applied to this job!");
    } else {
      alert("Failed to send application");
    }
  }
  setSending(false);
};

  useEffect(() => {
    axios.get(`${BASE_URL}/api/jobs/${jobId}`)
      .then(res => setJob(res.data.data || res.data))
      .catch(err => console.error(err));
  }, [jobId]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const profileRes = await axios.get(`${BASE_URL}/api/profile/${user?.id}`);
      const profile = profileRes.data;

      const res = await axios.post(`${BASE_URL}/api/cover-letter/generate`, {
        jobTitle: job.jobTitle,
        jobDescription: job.description,
        seekerName: user?.name,
        skills: profile.skills.join(", "),
        experience: profile.experience,
      });

      setCoverLetter(res.data.coverLetter);
    } catch (err) {
      alert("Failed to generate cover letter");
    }
    setGenerating(false);
  };

  if (!job) return <p className="m3-help" style={{ padding: 24 }}>Loading...</p>;

  return (
    <div className="layout">
      <header className="hero" style={{ gridTemplateColumns: "1fr", alignItems: "start" }}>
        <div>
          <p className="eyebrow">Job</p>
          <h1>{job.jobTitle}</h1>
          <p>
            {job.location} · {job.jobType} · {job.status}
          </p>
        </div>
      </header>

      <section className="grid two-col feature">
        <article className="card">
          <h2>Role details</h2>
          {job.salary?.min ? (
            <p className="m3-help">
              Salary:{" "}
              <strong style={{ color: "var(--ink)" }}>
                {job.salary.currency} {job.salary.min.toLocaleString()} –{" "}
                {job.salary.max.toLocaleString()}
              </strong>
            </p>
          ) : null}

          {job.description ? (
            <p className="m3-help" style={{ marginTop: 10, lineHeight: 1.6 }}>
              {job.description}
            </p>
          ) : null}

          {Array.isArray(job.requiredSkills) && job.requiredSkills.length ? (
            <div style={{ marginTop: 14 }}>
              <p className="m3-help" style={{ marginBottom: 8 }}>
                <strong style={{ color: "var(--ink)" }}>Required skills</strong>
              </p>
              <div className="m3-chiprow">
                {job.requiredSkills.map((skill, i) => (
                  <span key={`${skill}-${i}`} className="m3-chip">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {Array.isArray(job.qualifications) && job.qualifications.length ? (
            <div style={{ marginTop: 14 }}>
              <p className="m3-help" style={{ marginBottom: 8 }}>
                <strong style={{ color: "var(--ink)" }}>Qualifications</strong>
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted)" }}>
                {job.qualifications.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </article>

        <article className="card">
          <h2>Cover letter</h2>
          <p className="m3-help" style={{ marginTop: -6 }}>
            Write one yourself, or generate using AI from your profile.
          </p>

          <textarea
            rows={12}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Write your cover letter here, or click Generate to create one with AI..."
            style={{ marginTop: 10 }}
          />

          <div className="action-row" style={{ marginTop: 10 }}>
            <button type="button" onClick={handleGenerate} disabled={generating}>
              {generating ? "Generating..." : "Generate with AI"}
            </button>

            {coverLetter ? (
              <button
                type="button"
                className="secondary"
                onClick={() => handleSend(coverLetter)}
                disabled={sending || sent}
              >
                {sending ? "Sending..." : sent ? "Sent" : "Send"}
              </button>
            ) : null}
          </div>

          {sent ? (
            <div className="notice" style={{ marginTop: 12 }}>
              Application sent successfully.
            </div>
          ) : null}
        </article>
      </section>
    </div>
  );
}