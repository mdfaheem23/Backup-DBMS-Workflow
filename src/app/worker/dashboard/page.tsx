"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Briefcase, MapPin, DollarSign, Filter, CheckCircle, XCircle, LogOut } from "lucide-react";

interface Job {
  JOB_ID: number;
  TITLE: string;
  DESCRIPTION: string;
  LOCATION: string;
  PAY_RATE: number;
  STATUS: string;
  EMPLOYER_ID: number;
}

export default function WorkerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [appliedJobs, setAppliedJobs] = useState<number[]>([]);
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/auth/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "WORKER") {
      router.push("/employer/dashboard");
      return;
    }

    setUser(parsedUser);
    
    // Load applied jobs from localStorage
    const applied = localStorage.getItem("appliedJobs");
    if (applied) {
      setAppliedJobs(JSON.parse(applied));
    }
    
    fetchJobs(token);
    const workerId =
  parsedUser?.USER_ID ||
  parsedUser?.WORKER_ID ||
  parsedUser?.id ||
  parsedUser?.userId;

console.log("🧠 Fetching applications for workerId:", workerId, parsedUser);

if (workerId) {
  fetchApplications(workerId);
} else {
  console.error("❌ Worker ID missing from user data. User object:", parsedUser);
}
}, [router]);

  const fetchApplications = async (workerId: number) => {
    try {
      const response = await fetch(`/api/workers/applications?workerId=${workerId}`);
      const data = await response.json();
      if (data.success) {
        console.log("📦 Applications received:", data.applications);
        setApplications([...data.applications]); // Force re-render
      } else {
        console.error("⚠️ Failed to load applications:", data);
      }
    } catch (err) {
      console.error("Failed to fetch worker applications:", err);
    }
  };

  useEffect(() => {
    // Filter jobs based on search and location
    let filtered = jobs;

    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.TITLE.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.DESCRIPTION.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (locationFilter) {
      filtered = filtered.filter((job) =>
        job.LOCATION.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    setFilteredJobs(filtered);
  }, [searchTerm, locationFilter, jobs]);

  const fetchJobs = async (token: string) => {
    try {
      const response = await fetch("/api/jobs?status=OPEN", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setJobs(data.jobs);
        setFilteredJobs(data.jobs);
      }
    } catch (err: any) {
      setError("Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyJob = async (jobId: number) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/workers/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`Successfully applied to job #${jobId}!`);
        const newAppliedJobs = [...appliedJobs, jobId];
        setAppliedJobs(newAppliedJobs);
        localStorage.setItem("appliedJobs", JSON.stringify(newAppliedJobs));
      
        // 🔄 Refresh applications instantly after applying
        if (user?.id || user?.WORKER_ID || user?.USER_ID) {
          const workerId = user.id || user.WORKER_ID || user.USER_ID;
          console.log("🔄 Refreshing applications after apply...");
          fetchApplications(workerId);
        }
      } else {
        setError("Failed to apply for the job");
      }
    } catch (error) {
      console.error("Error applying for job:", error);
      setError("Something went wrong while applying");
    } finally {
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const handleRejectJob = (jobId: number) => {
    const newAppliedJobs = appliedJobs.filter((id) => id !== jobId);
    setAppliedJobs(newAppliedJobs);
    localStorage.setItem("appliedJobs", JSON.stringify(newAppliedJobs));
    
    setSuccess("Job removed from your list");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  const clearFilters = () => {
    setSearchTerm("");
    setLocationFilter("");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Worker Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Welcome back, {user?.name}!
              </p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alerts */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-900/20">
            <AlertDescription className="text-green-800 dark:text-green-200">
              {success}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredJobs.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Applied Jobs</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appliedJobs.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
              <XCircle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobs.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Search & Filter Jobs
            </CardTitle>
            <CardDescription>
              Find jobs that match your skills and location
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search by Skill/Title</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="e.g., Tea Master, Cleaner..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Filter by Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="location"
                    placeholder="City, State"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Worker Applications Section */}
        <div className="space-y-4 mb-10">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Your Job Applications ({applications.length})
          </h2>
          {applications.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 dark:text-gray-400 text-center">
                  You haven't applied to any jobs yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {applications.map((app) => (
                <Card key={app.APPLICATION_ID} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{app.TITLE}</CardTitle>
                        <p className="text-sm text-gray-500">{app.LOCATION}</p>
                      </div>
                      <Badge
                        className={`${
                          app.STATUS === "APPROVED"
                            ? "bg-green-600"
                            : app.STATUS === "REJECTED"
                            ? "bg-red-600"
                            : "bg-yellow-500"
                        }`}
                      >
                        {app.STATUS}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Applied on:{" "}
                      {app.APPLIED_AT
                        ? new Date(app.APPLIED_AT).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "N/A"}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Available Jobs Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Available Jobs ({filteredJobs.length})
          </h2>

          {filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 dark:text-gray-400 text-center">
                  {searchTerm || locationFilter
                    ? "No jobs match your search criteria. Try adjusting your filters."
                    : "No jobs available at the moment. Check back later!"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredJobs.map((job) => {
                const isApplied = appliedJobs.includes(job.JOB_ID);
                
                return (
                  <Card
                    key={job.JOB_ID}
                    className={`hover:shadow-lg transition-all ${
                      isApplied ? "border-green-500 bg-green-50/50 dark:bg-green-900/10" : ""
                    }`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-xl">{job.TITLE}</CardTitle>
                            {isApplied && (
                              <Badge className="bg-green-600">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Applied
                              </Badge>
                            )}
                          </div>
                          <CardDescription className="line-clamp-2">
                            {job.DESCRIPTION}
                          </CardDescription>
                        </div>
                        <Badge variant="outline">{job.STATUS}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {job.LOCATION}
                        </div>
                        <div className="flex items-center font-semibold text-green-600 dark:text-green-400">
                          <DollarSign className="h-4 w-4 mr-1" />
                          ${job.PAY_RATE}/hour
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {!isApplied ? (
                          <Button
                            onClick={() => handleApplyJob(job.JOB_ID)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Apply Now
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleRejectJob(job.JOB_ID)}
                            variant="outline"
                            className="border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Withdraw Application
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}