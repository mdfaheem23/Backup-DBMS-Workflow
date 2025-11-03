"use client";
import { useEffect, useState } from "react";
import JobCard from "@/components/JobCard";

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    // Fetch all jobs from backend
    const fetchJobs = async () => {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data);
    };
    fetchJobs();
  }, []);

  return (
    <div style={{ padding: "30px" }}>
      <h1 style={{ textAlign: "center" }}>Available Jobs</h1>
      {jobs.length === 0 ? (
        <p style={{ textAlign: "center" }}>No jobs found.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
            marginTop: "30px",
          }}
        >
          {jobs.map((job: any) => (
            <JobCard key={job.JOB_ID} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}