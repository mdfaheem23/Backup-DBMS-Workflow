"use client";
import { useState } from "react";

interface Job {
  JOB_ID: string;
  TITLE: string;
  DESCRIPTION: string;
  LOCATION: string;
  PAY_RATE: number;
}

export default function JobCard({ job }: { job: Job }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleApply = async () => {
    setLoading(true);
    setMessage("");
    const token = localStorage.getItem("token");
    const res = await fetch("/api/jobs/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ jobId: job.JOB_ID }),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    setLoading(false);
  };

  return (
    <div className="job-card">
      <h3>{job.TITLE}</h3>
      <p>{job.DESCRIPTION}</p>
      <p><strong>Location:</strong> {job.LOCATION}</p>
      <p><strong>Pay:</strong> ₹{job.PAY_RATE}</p>

      <button onClick={handleApply} disabled={loading}>
        {loading ? "Applying..." : "Apply Now"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}