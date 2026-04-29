import { useState, useEffect } from "react";
import axios from "axios";
import BASE_URL from "../config";

export default function ProfilePage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase() || "?";

  const [profile, setProfile] = useState({
    phone: "", location: "", education: "", experience: "", skills: [],
  });
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    axios.get(`${BASE_URL}/api/profile/${user?.id}`)
      .then(res => setProfile(res.data))
      .catch(() => {});
  }, []);

  const addSkill = () => {
    const val = skillInput.trim();
    if (val && !profile.skills.includes(val)) {
      setProfile(p => ({ ...p, skills: [...p.skills, val] }));
    }
    setSkillInput("");
  };

  const removeSkill = (i) => {
    setProfile(p => ({ ...p, skills: p.skills.filter((_, idx) => idx !== i) }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/profile/upsert`, {
        userId: user?.id, ...profile,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      alert("Failed to save profile");
    }
    setLoading(false);
  };

  return (
    <div className="layout">
      <header className="hero" style={{ gridTemplateColumns: "1fr", alignItems: "start" }}>
        <div>
          <p className="eyebrow">Profile</p>
          <h1>{user?.name || "Your profile"}</h1>
          <p>Keep your skills and experience up to date to improve recommendations.</p>
        </div>
      </header>

      <section className="grid two-col feature">
        <article className="card">
          <h2>Account</h2>
          <div className="action-row" style={{ alignItems: "center", marginTop: 10 }}>
            <div className="m3-chip" style={{ width: 64, height: 64, justifyContent: "center" }}>
              <strong>{initials}</strong>
            </div>
            <div style={{ display: "grid", gap: 2 }}>
              <strong>{user?.name}</strong>
              <span className="m3-help">{user?.email}</span>
            </div>
          </div>

          <div className="form-grid" style={{ marginTop: 14 }}>
            <div className="m3-field">
              <label>Full name</label>
              <input readOnly value={user?.name || ""} />
            </div>
            <div className="m3-field">
              <label>Email</label>
              <input readOnly value={user?.email || ""} />
            </div>
            <p className="m3-help">
              Name and email are linked to your account and cannot be changed here.
            </p>
          </div>
        </article>

        <article className="card">
          <h2>Personal details</h2>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <div className="m3-field">
              <label>Phone</label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                placeholder="01700000000"
              />
            </div>
            <div className="m3-field">
              <label>Location</label>
              <input
                value={profile.location}
                onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                placeholder="Dhaka, Bangladesh"
              />
            </div>
            <div className="m3-field">
              <label>Education</label>
              <input
                value={profile.education}
                onChange={(e) => setProfile((p) => ({ ...p, education: e.target.value }))}
                placeholder="BSc Computer Science"
              />
            </div>
          </div>
        </article>

        <article className="card span-2">
          <h2>Professional background</h2>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <div className="m3-field">
              <label>Experience summary</label>
              <textarea
                rows={4}
                value={profile.experience}
                onChange={(e) => setProfile((p) => ({ ...p, experience: e.target.value }))}
                placeholder="e.g. 2 years of full stack development using React and Node.js..."
              />
            </div>

            <div className="m3-field">
              <label>Skills</label>
              <div className="m3-chiprow">
                {profile.skills.map((skill, i) => (
                  <span key={i} className="m3-chip">
                    {skill}
                    <button type="button" onClick={() => removeSkill(i)} aria-label={`Remove ${skill}`}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="action-row" style={{ marginTop: 10 }}>
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  placeholder="Type a skill and press Enter"
                  style={{ flex: 1, minWidth: 220 }}
                />
                <button type="button" className="secondary" onClick={addSkill}>
                  Add
                </button>
              </div>
            </div>

            <button type="button" onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save profile"}
            </button>
            {saved ? (
              <div className="notice" style={{ marginTop: 0 }}>
                Profile saved successfully.
              </div>
            ) : null}
          </div>
        </article>
      </section>
    </div>
  );
}