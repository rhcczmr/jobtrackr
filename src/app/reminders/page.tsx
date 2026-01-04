"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Plus,
  AlertCircle,
  Clock,
  CheckCircle2,
  Calendar,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Reminder,
  JobApplication,
  ReminderType,
  REMINDER_TYPE_LABELS,
  REMINDER_TYPE_COLORS,
  ALL_REMINDER_TYPES,
} from "@/types";
import { isOverdue, formatDateTime } from "@/lib/utils";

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

interface ReminderFormData {
  title: string;
  description: string;
  remindAt: string;
  type: ReminderType;
  jobApplicationId: string;
}

const initialFormData: ReminderFormData = {
  title: "",
  description: "",
  remindAt: "",
  type: "FOLLOW_UP",
  jobApplicationId: "",
};

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<ReminderFormData>(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [remindersRes, appsRes] = await Promise.all([
        fetch("/api/reminders"),
        fetch("/api/applications"),
      ]);
      const [remindersData, appsData] = await Promise.all([
        remindersRes.json(),
        appsRes.json(),
      ]);
      setReminders(remindersData);
      setApplications(appsData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  // Categorize reminders
  const { overdueReminders, upcomingReminders, completedReminders } =
    useMemo(() => {
      const overdue: Reminder[] = [];
      const upcoming: Reminder[] = [];
      const completed: Reminder[] = [];

      reminders.forEach((reminder) => {
        if (reminder.isCompleted) {
          completed.push(reminder);
        } else if (isOverdue(reminder.remindAt)) {
          overdue.push(reminder);
        } else {
          upcoming.push(reminder);
        }
      });

      return {
        overdueReminders: overdue,
        upcomingReminders: upcoming,
        completedReminders: completed.slice(0, 5),
      };
    }, [reminders]);

  const activeCount = overdueReminders.length + upcomingReminders.length;

  const handleCreateReminder = async () => {
    if (!formData.title.trim()) {
      toast.error("Judul harus diisi");
      return;
    }
    if (!formData.remindAt) {
      toast.error("Tanggal & waktu harus diisi");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description || null,
          remindAt: new Date(formData.remindAt).toISOString(),
          type: formData.type,
          jobApplicationId: formData.jobApplicationId || null,
        }),
      });

      if (!response.ok) throw new Error("Failed to create");

      const newReminder = await response.json();
      setReminders((prev) => [...prev, newReminder]);
      setDialogOpen(false);
      setFormData(initialFormData);
      toast.success("Pengingat berhasil dibuat");
    } catch (error) {
      console.error("Error creating reminder:", error);
      toast.error("Gagal membuat pengingat");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (reminder: Reminder) => {
    try {
      const response = await fetch(`/api/reminders/${reminder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !reminder.isCompleted }),
      });

      if (!response.ok) throw new Error("Failed to update");

      setReminders((prev) =>
        prev.map((r) =>
          r.id === reminder.id ? { ...r, isCompleted: !r.isCompleted } : r
        )
      );
      toast.success(
        reminder.isCompleted ? "Pengingat dibuka kembali" : "Pengingat selesai!"
      );
    } catch (error) {
      console.error("Error updating reminder:", error);
      toast.error("Gagal mengupdate pengingat");
    }
  };

  const handleDeleteReminder = async (id: string) => {
    try {
      const response = await fetch(`/api/reminders/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      setReminders((prev) => prev.filter((r) => r.id !== id));
      toast.success("Pengingat dihapus");
    } catch (error) {
      console.error("Error deleting reminder:", error);
      toast.error("Gagal menghapus pengingat");
    }
  };

  const ReminderItem = ({
    reminder,
    showComplete = true,
  }: {
    reminder: Reminder;
    showComplete?: boolean;
  }) => (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      {showComplete && (
        <button
          onClick={() => handleToggleComplete(reminder)}
          className="mt-1 shrink-0"
        >
          <CheckCircle2
            className={`h-5 w-5 transition-colors ${
              reminder.isCompleted
                ? "text-emerald-400"
                : "text-muted-foreground hover:text-primary"
            }`}
          />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <p
          className={`font-medium ${
            reminder.isCompleted ? "line-through text-muted-foreground" : ""
          }`}
        >
          {reminder.title}
        </p>
        {reminder.description && (
          <p className="text-sm text-muted-foreground mt-1">
            {reminder.description}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <Badge className={REMINDER_TYPE_COLORS[reminder.type]}>
            {REMINDER_TYPE_LABELS[reminder.type]}
          </Badge>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {formatDateTime(reminder.remindAt)}
          </span>
        </div>
        {reminder.jobApplication && (
          <p className="text-xs text-muted-foreground mt-1">
            Terkait: {reminder.jobApplication.companyName} -{" "}
            {reminder.jobApplication.position}
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0"
        onClick={() => handleDeleteReminder(reminder.id)}
      >
        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
      </Button>
    </div>
  );

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold font-heading">Pengingat</h1>
          <p className="text-muted-foreground">{activeCount} pengingat aktif</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Buat Pengingat
        </Button>
      </motion.div>

      {/* Empty State */}
      {reminders.length === 0 ? (
        <motion.div
          variants={itemVariants}
          className="flex h-[40vh] flex-col items-center justify-center"
        >
          <Bell className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-2">Belum ada pengingat</h3>
          <p className="text-muted-foreground mb-4">
            Buat pengingat untuk follow-up atau interview
          </p>
          <Button onClick={() => setDialogOpen(true)}>Buat Pengingat</Button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Overdue */}
          {overdueReminders.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="border-destructive/50">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-5 w-5" />
                    Terlambat ({overdueReminders.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {overdueReminders.map((reminder) => (
                    <ReminderItem key={reminder.id} reminder={reminder} />
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Upcoming */}
          {upcomingReminders.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Akan Datang ({upcomingReminders.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {upcomingReminders.map((reminder) => (
                    <ReminderItem key={reminder.id} reminder={reminder} />
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Completed */}
          {completedReminders.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="opacity-75">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    Selesai (terakhir {completedReminders.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {completedReminders.map((reminder) => (
                    <ReminderItem key={reminder.id} reminder={reminder} />
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Pengingat Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">
                Judul <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Contoh: Follow up lamaran"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="remindAt">
                Tanggal & Waktu <span className="text-destructive">*</span>
              </Label>
              <Input
                id="remindAt"
                type="datetime-local"
                value={formData.remindAt}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, remindAt: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Tipe</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    type: value as ReminderType,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_REMINDER_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {REMINDER_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Terkait Lamaran (opsional)</Label>
              <Select
                value={formData.jobApplicationId}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    jobApplicationId: value === "none" ? "" : value,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih lamaran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak ada</SelectItem>
                  {applications.map((app) => (
                    <SelectItem key={app.id} value={app.id}>
                      {app.companyName} - {app.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi (opsional)</Label>
              <Textarea
                id="description"
                placeholder="Deskripsi pengingat..."
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleCreateReminder} disabled={submitting}>
              {submitting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                "Buat"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}