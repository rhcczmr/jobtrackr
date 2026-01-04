"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  ExternalLink,
  MoreHorizontal,
  LayoutGrid,
  Table as TableIcon,
  MapPin,
  Calendar,
  Wallet,
  User,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  JobApplication,
  JobType,
  Status,
  JOB_TYPE_LABELS,
  STATUS_LABELS,
  STATUS_COLORS,
  JOB_TYPE_COLORS,
  ALL_JOB_TYPES,
  ALL_STATUSES,
  DEFAULT_PLATFORMS,
  STORAGE_KEYS,
} from "@/types";
import { formatRelativeTime, formatDate, truncateText } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "card">("table");

  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [editForm, setEditForm] = useState<Partial<JobApplication>>({});
  const [editLoading, setEditLoading] = useState(false);

  const [platforms, setPlatforms] = useState<string[]>(DEFAULT_PLATFORMS);

  useEffect(() => {
    fetchApplications();

    const customPlatforms = localStorage.getItem(STORAGE_KEYS.PLATFORMS);
    if (customPlatforms) {
      try {
        const parsed = JSON.parse(customPlatforms);
        setPlatforms([...DEFAULT_PLATFORMS, ...parsed]);
      } catch {
        console.error("Error parsing platforms");
      }
    }
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/applications");
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const uniquePlatforms = useMemo(() => {
    const platformSet = new Set(applications.map((app) => app.platform));
    return Array.from(platformSet).sort();
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        app.companyName.toLowerCase().includes(search.toLowerCase()) ||
        app.position.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      const matchesPlatform =
        platformFilter === "all" || app.platform === platformFilter;
      return matchesSearch && matchesStatus && matchesPlatform;
    });
  }, [applications, search, statusFilter, platformFilter]);

  const hasActiveFilters = statusFilter !== "all" || platformFilter !== "all";

  const resetFilters = () => {
    setStatusFilter("all");
    setPlatformFilter("all");
    setSearch("");
  };

  const handleStatusUpdate = async (id: string, status: Status) => {
    try {
      const response = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error("Failed to update");

      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status } : app))
      );
      toast.success(`Status diubah ke ${STATUS_LABELS[status]}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Gagal mengupdate status");
    }
  };

  const openViewDialog = (app: JobApplication) => {
    setSelectedApp(app);
    setViewDialogOpen(true);
  };

  const openEditDialog = (app: JobApplication) => {
    setSelectedApp(app);
    setEditForm({
      companyName: app.companyName,
      position: app.position,
      jobType: app.jobType,
      location: app.location || "",
      platform: app.platform,
      applicationUrl: app.applicationUrl || "",
      status: app.status,
      appliedAt: format(new Date(app.appliedAt), "yyyy-MM-dd"),
      accountUsed: app.accountUsed || "",
      salary: app.salary || "",
      jobDescription: app.jobDescription || "",
      notes: app.notes || "",
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!selectedApp) return;

    setEditLoading(true);
    try {
      const response = await fetch(`/api/applications/${selectedApp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) throw new Error("Failed to update");

      const updated = await response.json();
      setApplications((prev) =>
        prev.map((app) => (app.id === selectedApp.id ? updated : app))
      );
      setEditDialogOpen(false);
      toast.success("Lamaran berhasil diupdate");
    } catch (error) {
      console.error("Error updating application:", error);
      toast.error("Gagal mengupdate lamaran");
    } finally {
      setEditLoading(false);
    }
  };

  const openDeleteDialog = (app: JobApplication) => {
    setSelectedApp(app);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedApp) return;

    try {
      const response = await fetch(`/api/applications/${selectedApp.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      setApplications((prev) =>
        prev.filter((app) => app.id !== selectedApp.id)
      );
      setDeleteDialogOpen(false);
      toast.success("Lamaran berhasil dihapus");
    } catch (error) {
      console.error("Error deleting application:", error);
      toast.error("Gagal menghapus lamaran");
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari perusahaan atau posisi..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3">
          <Tabs
            value={viewMode}
            onValueChange={(v) => setViewMode(v as "table" | "card")}
          >
            <TabsList>
              <TabsTrigger value="table" className="gap-2">
                <TableIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Table</span>
              </TabsTrigger>
              <TabsTrigger value="card" className="gap-2">
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Card</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Link href="/add">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Tambah</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            {ALL_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={platformFilter} onValueChange={setPlatformFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Semua Platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Platform</SelectItem>
            {uniquePlatforms.map((platform) => (
              <SelectItem key={platform} value={platform}>
                {platform}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Reset Filter
          </Button>
        )}

        <span className="text-sm text-muted-foreground ml-auto">
          {filteredApplications.length} dari {applications.length} lamaran
        </span>
      </div>

      {applications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex h-[40vh] flex-col items-center justify-center"
        >
          <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-2">Belum ada lamaran</h3>
          <p className="text-muted-foreground mb-4">
            Mulai dengan menambahkan lamaran pertama
          </p>
          <Link href="/add">
            <Button>Tambah Lamaran</Button>
          </Link>
        </motion.div>
      ) : (
        <>
          {viewMode === "table" && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="rounded-lg border border-border overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-secondary/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Perusahaan
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Posisi
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium hidden md:table-cell">
                        Platform
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium hidden lg:table-cell">
                        Tipe
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium hidden md:table-cell">
                        Tanggal
                      </th>
                      <th className="px-4 py-3 text-right text-sm font-medium">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredApplications.map((app) => (
                      <motion.tr
                        key={app.id}
                        variants={itemVariants}
                        className="hover:bg-secondary/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium">
                          {app.companyName}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {truncateText(app.position, 30)}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <Badge variant="secondary">{app.platform}</Badge>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <Badge className={JOB_TYPE_COLORS[app.jobType]}>
                            {JOB_TYPE_LABELS[app.jobType]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="focus:outline-none">
                                <Badge
                                  className={`${STATUS_COLORS[app.status]} cursor-pointer`}
                                >
                                  {STATUS_LABELS[app.status]}
                                </Badge>
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              {ALL_STATUSES.map((status) => (
                                <DropdownMenuItem
                                  key={status}
                                  onClick={() =>
                                    handleStatusUpdate(app.id, status)
                                  }
                                >
                                  <Badge
                                    className={`${STATUS_COLORS[status]} mr-2`}
                                  >
                                    {STATUS_LABELS[status]}
                                  </Badge>
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {formatRelativeTime(app.appliedAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => openViewDialog(app)}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openEditDialog(app)}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              {app.applicationUrl && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    window.open(app.applicationUrl!, "_blank")
                                  }
                                >
                                  <ExternalLink className="mr-2 h-4 w-4" />
                                  Buka Link
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => openDeleteDialog(app)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {viewMode === "card" && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredApplications.map((app) => (
                <motion.div key={app.id} variants={itemVariants}>
                  <Card className="card-hover">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            {app.companyName}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {app.position}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => openViewDialog(app)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Lihat Detail
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openEditDialog(app)}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            {app.applicationUrl && (
                              <DropdownMenuItem
                                onClick={() =>
                                  window.open(app.applicationUrl!, "_blank")
                                }
                              >
                                <ExternalLink className="mr-2 h-4 w-4" />
                                Buka Link
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => openDeleteDialog(app)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge variant="secondary">{app.platform}</Badge>
                        <Badge className={JOB_TYPE_COLORS[app.jobType]}>
                          {JOB_TYPE_LABELS[app.jobType]}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge className={STATUS_COLORS[app.status]}>
                          {STATUS_LABELS[app.status]}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {formatRelativeTime(app.appliedAt)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </>
      )}

      {/* View Detail Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          {selectedApp ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {selectedApp.companyName}
                </DialogTitle>
                <p className="text-muted-foreground">
                  {selectedApp.position}
                </p>
              </DialogHeader>

              <div className="flex flex-wrap gap-2 my-4">
                <Badge className={STATUS_COLORS[selectedApp.status]}>
                  {STATUS_LABELS[selectedApp.status]}
                </Badge>
                <Badge className={JOB_TYPE_COLORS[selectedApp.jobType]}>
                  {JOB_TYPE_LABELS[selectedApp.jobType]}
                </Badge>
                <Badge variant="secondary">
                  {selectedApp.platform}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                {selectedApp.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedApp.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{formatDate(selectedApp.appliedAt)}</span>
                </div>
                {selectedApp.salary && (
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedApp.salary}</span>
                  </div>
                )}
                {selectedApp.accountUsed && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedApp.accountUsed}</span>
                  </div>
                )}
              </div>

              {selectedApp.applicationUrl && (
                <div className="mt-4">
                  <Label className="text-muted-foreground">
                    Link Lamaran
                  </Label>
                  <a
                    href={selectedApp.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1 mt-1"
                  >
                    {truncateText(selectedApp.applicationUrl, 50)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {selectedApp.jobDescription && (
                <div className="mt-4">
                  <Label className="text-muted-foreground">
                    Job Description
                  </Label>
                  <div className="mt-1 rounded-lg bg-secondary/30 p-3 text-sm whitespace-pre-wrap max-h-[200px] overflow-y-auto">
                    {selectedApp.jobDescription}
                  </div>
                </div>
              )}

              {selectedApp.notes && (
                <div className="mt-4">
                  <Label className="text-muted-foreground">Catatan</Label>
                  <p className="mt-1 text-sm">{selectedApp.notes}</p>
                </div>
              )}

              <DialogFooter className="mt-6">
                <Button
                  variant="outline"
                  onClick={() => setViewDialogOpen(false)}
                >
                  Tutup
                </Button>
                <Button
                  onClick={() => {
                    setViewDialogOpen(false);
                    openEditDialog(selectedApp);
                  }}
                >
                  Edit
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              Memuat...
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Lamaran</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 py-4">
            <div className="space-y-2">
              <Label>Nama Perusahaan</Label>
              <Input
                value={editForm.companyName || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    companyName: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Posisi</Label>
              <Input
                value={editForm.position || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, position: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Jenis Pekerjaan</Label>
              <Select
                value={editForm.jobType || "WFO"}
                onValueChange={(value) =>
                  setEditForm((prev) => ({
                    ...prev,
                    jobType: value as JobType,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_JOB_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {JOB_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Lokasi</Label>
              <Input
                value={editForm.location || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, location: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select
                value={editForm.platform || ""}
                onValueChange={(value) =>
                  setEditForm((prev) => ({ ...prev, platform: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {platforms.map((platform) => (
                    <SelectItem key={platform} value={platform}>
                      {platform}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Link Lamaran</Label>
              <Input
                type="url"
                value={editForm.applicationUrl || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    applicationUrl: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={editForm.status || "APPLIED"}
                onValueChange={(value) =>
                  setEditForm((prev) => ({ ...prev, status: value as Status }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tanggal Daftar</Label>
              <Input
                type="date"
                value={
                  editForm.appliedAt
                    ? String(editForm.appliedAt).split("T")[0]
                    : format(new Date(), "yyyy-MM-dd")
                }
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    appliedAt: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Akun yang Dipakai</Label>
              <Input
                value={editForm.accountUsed || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    accountUsed: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Gaji</Label>
              <Input
                value={editForm.salary || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, salary: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Job Description</Label>
            <Textarea
              className="min-h-[100px]"
              value={editForm.jobDescription || ""}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  jobDescription: e.target.value,
                }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label>Catatan</Label>
            <Textarea
              value={editForm.notes || ""}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleEditSubmit} disabled={editLoading}>
              {editLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                "Simpan"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Lamaran?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah kamu yakin ingin menghapus lamaran di{" "}
              <span className="font-medium text-foreground">
                {selectedApp?.companyName}
              </span>{" "}
              untuk posisi{" "}
              <span className="font-medium text-foreground">
                {selectedApp?.position}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}