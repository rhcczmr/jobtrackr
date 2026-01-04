"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Target, Clock } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  JobApplication,
  Status,
  JobType,
  STATUS_LABELS,
  JOB_TYPE_LABELS,
  STATUS_CHART_COLORS,
  JOB_TYPE_CHART_COLORS,
} from "@/types";
import { calculatePercentage, truncateText, getMonthName } from "@/lib/utils";
import { subMonths, startOfMonth, endOfMonth } from "date-fns";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "hsl(222, 47%, 8%)",
    border: "1px solid hsl(217, 33%, 17%)",
    borderRadius: "8px",
  },
};

const FUNNEL_COLORS = [
  "#3b82f6",
  "#06b6d4",
  "#a855f7",
  "#8b5cf6",
  "#f59e0b",
  "#10b981",
];

export default function AnalyticsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/applications");
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate metrics
  const metrics = useMemo(() => {
    const total = applications.length;
    const interviewStatuses: Status[] = [
      "INTERVIEW_HR",
      "INTERVIEW_USER",
      "INTERVIEW_FINAL",
    ];
    const interviews = applications.filter((app) =>
      interviewStatuses.includes(app.status)
    ).length;
    const offers = applications.filter(
      (app) => app.status === "OFFERING" || app.status === "ACCEPTED"
    ).length;
    const accepted = applications.filter(
      (app) => app.status === "ACCEPTED"
    ).length;

    return {
      interviewRate: calculatePercentage(interviews, total),
      offerRate: interviews > 0 ? calculatePercentage(offers, interviews) : 0,
      successRate: calculatePercentage(accepted, total),
      avgResponseDays: "~5",
    };
  }, [applications]);

  // Funnel data
  const funnelData = useMemo(() => {
    const counts = {
      APPLIED: applications.filter((a) => a.status !== "SAVED").length,
      REVIEWED: applications.filter((a) =>
        [
          "REVIEWED",
          "ASSESSMENT",
          "INTERVIEW_HR",
          "INTERVIEW_USER",
          "INTERVIEW_FINAL",
          "OFFERING",
          "ACCEPTED",
        ].includes(a.status)
      ).length,
      ASSESSMENT: applications.filter((a) =>
        [
          "ASSESSMENT",
          "INTERVIEW_HR",
          "INTERVIEW_USER",
          "INTERVIEW_FINAL",
          "OFFERING",
          "ACCEPTED",
        ].includes(a.status)
      ).length,
      INTERVIEW: applications.filter((a) =>
        [
          "INTERVIEW_HR",
          "INTERVIEW_USER",
          "INTERVIEW_FINAL",
          "OFFERING",
          "ACCEPTED",
        ].includes(a.status)
      ).length,
      OFFERING: applications.filter((a) =>
        ["OFFERING", "ACCEPTED"].includes(a.status)
      ).length,
      ACCEPTED: applications.filter((a) => a.status === "ACCEPTED").length,
    };

    return [
      { name: "Applied", value: counts.APPLIED, fill: FUNNEL_COLORS[0] },
      { name: "Reviewed", value: counts.REVIEWED, fill: FUNNEL_COLORS[1] },
      { name: "Assessment", value: counts.ASSESSMENT, fill: FUNNEL_COLORS[2] },
      { name: "Interview", value: counts.INTERVIEW, fill: FUNNEL_COLORS[3] },
      { name: "Offering", value: counts.OFFERING, fill: FUNNEL_COLORS[4] },
      { name: "Accepted", value: counts.ACCEPTED, fill: FUNNEL_COLORS[5] },
    ];
  }, [applications]);

  // Monthly trend (last 6 months)
  const monthlyTrend = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      const count = applications.filter((app) => {
        const appDate = new Date(app.appliedAt);
        return appDate >= start && appDate <= end;
      }).length;
      months.push({
        name: `${getMonthName(date.getMonth())} ${date.getFullYear()}`,
        count,
      });
    }
    return months;
  }, [applications]);

  // Status distribution
  const statusDistribution = useMemo(() => {
    return Object.entries(
      applications.reduce((acc, app) => {
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
      }, {} as Record<Status, number>)
    )
      .map(([status, count]) => ({
        name: STATUS_LABELS[status as Status],
        value: count,
        status: status as Status,
      }))
      .filter((item) => item.value > 0);
  }, [applications]);

  // Job type distribution
  const jobTypeDistribution = useMemo(() => {
    return Object.entries(
      applications.reduce((acc, app) => {
        acc[app.jobType] = (acc[app.jobType] || 0) + 1;
        return acc;
      }, {} as Record<JobType, number>)
    )
      .map(([jobType, count]) => ({
        name: JOB_TYPE_LABELS[jobType as JobType],
        value: count,
        jobType: jobType as JobType,
      }))
      .filter((item) => item.value > 0);
  }, [applications]);

  // Platform performance
  const platformData = useMemo(() => {
    return Object.entries(
      applications.reduce((acc, app) => {
        acc[app.platform] = (acc[app.platform] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    )
      .map(([platform, count]) => ({ platform, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [applications]);

  // Top positions
  const positionData = useMemo(() => {
    return Object.entries(
      applications.reduce((acc, app) => {
        acc[app.position] = (acc[app.position] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    )
      .map(([position, count]) => ({
        position: truncateText(position, 20),
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [applications]);

  // Location distribution
  const locationData = useMemo(() => {
    return Object.entries(
      applications.reduce((acc, app) => {
        const loc = app.location || "Tidak Disebutkan";
        acc[loc] = (acc[loc] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    )
      .map(([location, count]) => ({
        location: truncateText(location, 15),
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [applications]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Empty state
  if (applications.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex h-[60vh] flex-col items-center justify-center"
      >
        <BarChart3 className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h2 className="text-xl font-bold font-heading mb-2">Belum Ada Data</h2>
        <p className="text-muted-foreground text-center max-w-md">
          Tambahkan lamaran terlebih dahulu untuk melihat analytics.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Key Metrics */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Target className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">
                  {metrics.interviewRate}%
                </p>
                <p className="text-xs text-muted-foreground">Interview Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <TrendingUp className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">
                  {metrics.offerRate}%
                </p>
                <p className="text-xs text-muted-foreground">Offer Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">
                  {metrics.successRate}%
                </p>
                <p className="text-xs text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                <Clock className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">
                  {metrics.avgResponseDays}
                </p>
                <p className="text-xs text-muted-foreground">Avg Response</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Funnel Chart */}
      <motion.div variants={itemVariants}>
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={funnelData} layout="vertical">
                <XAxis type="number" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="hsl(215, 20%, 65%)"
                  fontSize={12}
                  width={80}
                />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Monthly Trend */}
      <motion.div variants={itemVariants}>
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Monthly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <XAxis
                  dataKey="name"
                  stroke="hsl(215, 20%, 65%)"
                  fontSize={12}
                />
                <YAxis stroke="hsl(215, 20%, 65%)" fontSize={12} />
                <Tooltip {...tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(187, 100%, 50%)"
                  strokeWidth={2}
                  dot={{ fill: "hsl(187, 100%, 50%)", strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "hsl(187, 100%, 50%)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Pie Charts Row */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        {/* Status Distribution */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_CHART_COLORS[entry.status]}
                    />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-xs text-muted-foreground">
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Job Type Distribution */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Job Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={jobTypeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {jobTypeDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={JOB_TYPE_CHART_COLORS[entry.jobType]}
                    />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-xs text-muted-foreground">
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Bar Charts Row */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        {/* Platform Performance */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Platform Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={platformData} layout="vertical">
                <XAxis type="number" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="platform"
                  stroke="hsl(215, 20%, 65%)"
                  fontSize={12}
                  width={100}
                />
                <Tooltip {...tooltipStyle} />
                <Bar
                  dataKey="count"
                  fill="hsl(262, 83%, 58%)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Positions */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Top Positions</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={positionData} layout="vertical">
                <XAxis type="number" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="position"
                  stroke="hsl(215, 20%, 65%)"
                  fontSize={12}
                  width={100}
                />
                <Tooltip {...tooltipStyle} />
                <Bar
                  dataKey="count"
                  fill="hsl(187, 100%, 50%)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Location Distribution */}
      <motion.div variants={itemVariants}>
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Location Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={locationData}>
                <XAxis
                  dataKey="location"
                  stroke="hsl(215, 20%, 65%)"
                  fontSize={12}
                />
                <YAxis stroke="hsl(215, 20%, 65%)" fontSize={12} />
                <Tooltip {...tooltipStyle} />
                <Bar
                  dataKey="count"
                  fill="hsl(142, 76%, 36%)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}