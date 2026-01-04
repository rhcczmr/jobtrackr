"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Save, X, Plus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  JobType,
  Status,
  JOB_TYPE_LABELS,
  STATUS_LABELS,
  ALL_JOB_TYPES,
  ALL_STATUSES,
  DEFAULT_PLATFORMS,
  STORAGE_KEYS,
} from "@/types";
import { debounce } from "@/lib/utils";
import { format } from "date-fns";

interface FormData {
  companyName: string;
  position: string;
  jobType: JobType;
  location: string;
  platform: string;
  applicationUrl: string;
  status: Status;
  appliedAt: string;
  accountUsed: string;
  salary: string;
  jobDescription: string;
  notes: string;
}

const initialFormData: FormData = {
  companyName: "",
  position: "",
  jobType: "WFO",
  location: "",
  platform: "",
  applicationUrl: "",
  status: "APPLIED",
  appliedAt: format(new Date(), "yyyy-MM-dd"),
  accountUsed: "",
  salary: "",
  jobDescription: "",
  notes: "",
};

export default function AddApplicationPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [platforms, setPlatforms] = useState<string[]>(DEFAULT_PLATFORMS);
  const [loading, setLoading] = useState(false);
  const [showPlatformDialog, setShowPlatformDialog] = useState(false);
  const [newPlatform, setNewPlatform] = useState("");
  const [newPlatformUrl, setNewPlatformUrl] = useState("");

  // Load draft and custom platforms from localStorage
  useEffect(() => {
    const draft = localStorage.getItem(STORAGE_KEYS.DRAFT);
    if (draft) {
      try {
        setFormData(JSON.parse(draft));
      } catch {
        console.error("Error parsing draft");
      }
    }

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

  // ✅ FIXED: Hapus `: FormData` di sini
  const saveDraft = useCallback(
    debounce((data) => {
      localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(data));
    }, 500),
    []
  );

  useEffect(() => {
    saveDraft(formData);
  }, [formData, saveDraft]);

  const handleChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePlatformChange = (value: string) => {
    if (value === "add_new") {
      setShowPlatformDialog(true);
    } else {
      handleChange("platform", value);
    }
  };

  const handleAddPlatform = () => {
    if (!newPlatform.trim()) {
      toast.error("Nama platform tidak boleh kosong");
      return;
    }

    const customPlatforms = localStorage.getItem(STORAGE_KEYS.PLATFORMS);
    const existing = customPlatforms ? JSON.parse(customPlatforms) : [];
    const updated = [...existing, newPlatform.trim()];
    
    localStorage.setItem(STORAGE_KEYS.PLATFORMS, JSON.stringify(updated));
    setPlatforms([...DEFAULT_PLATFORMS, ...updated]);
    handleChange("platform", newPlatform.trim());
    
    setNewPlatform("");
    setNewPlatformUrl("");
    setShowPlatformDialog(false);
    toast.success("Platform berhasil ditambahkan");
  };

  const handleReset = () => {
    setFormData(initialFormData);
    localStorage.removeItem(STORAGE_KEYS.DRAFT);
    toast.success("Form berhasil direset");
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.companyName.trim()) {
      toast.error("Nama perusahaan harus diisi");
      return;
    }
    if (!formData.position.trim()) {
      toast.error("Posisi harus diisi");
      return;
    }
    if (!formData.platform) {
      toast.error("Platform harus dipilih");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          location: formData.location || null,
          applicationUrl: formData.applicationUrl || null,
          accountUsed: formData.accountUsed || null,
          salary: formData.salary || null,
          jobDescription: formData.jobDescription || null,
          notes: formData.notes || null,
        }),
      });

      if (!response.ok) throw new Error("Failed to save");

      localStorage.removeItem(STORAGE_KEYS.DRAFT);
      toast.success("Lamaran berhasil disimpan!");
      router.push("/applications");
    } catch (error) {
      console.error("Error saving application:", error);
      toast.error("Gagal menyimpan lamaran");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Tambah Lamaran Baru</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="companyName">
                Nama Perusahaan <span className="text-destructive">*</span>
              </Label>
              <Input
                id="companyName"
                placeholder="Contoh: PT ABC Indonesia"
                value={formData.companyName}
                onChange={(e) => handleChange("companyName", e.target.value)}
              />
            </div>

            {/* Position */}
            <div className="space-y-2">
              <Label htmlFor="position">
                Posisi <span className="text-destructive">*</span>
              </Label>
              <Input
                id="position"
                placeholder="Contoh: Frontend Developer"
                value={formData.position}
                onChange={(e) => handleChange("position", e.target.value)}
              />
            </div>

            {/* Job Type */}
            <div className="space-y-2">
              <Label>Jenis Pekerjaan</Label>
              <Select
                value={formData.jobType}
                onValueChange={(value) => handleChange("jobType", value)}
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

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Lokasi</Label>
              <Input
                id="location"
                placeholder="Contoh: Jakarta Selatan"
                value={formData.location}
                onChange={(e) => handleChange("location", e.target.value)}
              />
            </div>

            {/* Platform */}
            <div className="space-y-2">
              <Label>
                Platform <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.platform}
                onValueChange={handlePlatformChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih platform" />
                </SelectTrigger>
                <SelectContent>
                  {platforms.map((platform) => (
                    <SelectItem key={platform} value={platform}>
                      {platform}
                    </SelectItem>
                  ))}
                  <SelectItem value="add_new">
                    <span className="flex items-center gap-2 text-primary">
                      <Plus className="h-4 w-4" />
                      Tambah Platform Baru
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Application URL */}
            <div className="space-y-2">
              <Label htmlFor="applicationUrl">Link Lamaran</Label>
              <Input
                id="applicationUrl"
                type="url"
                placeholder="https://..."
                value={formData.applicationUrl}
                onChange={(e) => handleChange("applicationUrl", e.target.value)}
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange("status", value)}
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

            {/* Applied Date */}
            <div className="space-y-2">
              <Label htmlFor="appliedAt">Tanggal Daftar</Label>
              <Input
                id="appliedAt"
                type="date"
                value={formData.appliedAt}
                onChange={(e) => handleChange("appliedAt", e.target.value)}
              />
            </div>

            {/* Account Used */}
            <div className="space-y-2">
              <Label htmlFor="accountUsed">Akun yang Dipakai</Label>
              <Input
                id="accountUsed"
                placeholder="Contoh: email@gmail.com"
                value={formData.accountUsed}
                onChange={(e) => handleChange("accountUsed", e.target.value)}
              />
            </div>

            {/* Salary */}
            <div className="space-y-2">
              <Label htmlFor="salary">Gaji</Label>
              <Input
                id="salary"
                placeholder="Contoh: 10-15 juta"
                value={formData.salary}
                onChange={(e) => handleChange("salary", e.target.value)}
              />
            </div>
          </div>

          {/* Job Description */}
          <div className="space-y-2">
            <Label htmlFor="jobDescription">Job Description</Label>
            <Textarea
              id="jobDescription"
              placeholder="Copy paste job description di sini..."
              className="min-h-[120px]"
              value={formData.jobDescription}
              onChange={(e) => handleChange("jobDescription", e.target.value)}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Catatan</Label>
            <Textarea
              id="notes"
              placeholder="Catatan tambahan..."
              className="min-h-[80px]"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <X className="h-4 w-4" />
              Reset Form
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="gap-2"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Lamaran
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Platform Dialog */}
      <Dialog open={showPlatformDialog} onOpenChange={setShowPlatformDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Platform Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newPlatform">Nama Platform</Label>
              <Input
                id="newPlatform"
                placeholder="Contoh: Jobstreet"
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPlatformUrl">URL Website (opsional)</Label>
              <Input
                id="newPlatformUrl"
                type="url"
                placeholder="https://..."
                value={newPlatformUrl}
                onChange={(e) => setNewPlatformUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowPlatformDialog(false)}
            >
              Batal
            </Button>
            <Button onClick={handleAddPlatform}>Tambah</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}