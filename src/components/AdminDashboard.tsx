"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  ImagePlus,
  KeyRound,
  Link2,
  ListChecks,
  LogOut,
  Mail,
  MessageSquare,
  Palette,
  Phone,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { AadhiLogo } from "@/components/AadhiLogo";
import { AdminBlogManager } from "@/components/AdminBlogManager";
import { AdminVideosManager } from "@/components/AdminVideosManager";
import type { AdminUserDTO } from "@/lib/admin-auth";
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin-constants";
import { BRAND_COLOR_TOKENS, HEADER_NAV_ITEMS } from "@/lib/brand";
import {
  formatArea,
  formatPrice,
  isPlotOrLandCategory,
  isPlotOrLandProject,
} from "@/lib/format";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import type { BlogPostDTO, CustomerReviewVideoDTO } from "@/types/content";
import type { EmailConfigPublicDTO } from "@/lib/mailer";
import type { InquiryDTO, InquiryStatus } from "@/types/inquiry";
import type {
  PropertyDTO,
  PropertyFaqItem,
  PropertyReviewItem,
  PropertySpecItem,
  PropertyStatus,
  PropertyType,
} from "@/types/property";
import type { SiteSettingsDTO } from "@/types/site-settings";

type AdminTab =
  | "properties"
  | "videos"
  | "blogs"
  | "seo"
  | "leads"
  | "brand"
  | "account";
type PropertyModalSection = "basic" | "seo" | "specs" | "reviews" | "faqs";

interface AdminDashboardProps {
  currentAdmin: AdminUserDTO;
  isPrimary: boolean;
  initialUsers: AdminUserDTO[];
  initialEmailConfig: EmailConfigPublicDTO;
  initialProperties: PropertyDTO[];
  initialInquiries: InquiryDTO[];
  initialSiteSettings: SiteSettingsDTO;
  initialVideos: CustomerReviewVideoDTO[];
  initialBlogs: BlogPostDTO[];
  initialTab?: AdminTab;
}

interface PropertyFormState {
  propertyCode: string;
  title: string;
  slug: string;
  h1Heading: string;
  h2Heading: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  category: string;
  price: string;
  location: string;
  bedrooms: string;
  bathrooms: string;
  areaSqFt: string;
  plotTypes: string;
  totalAcres: string;
  totalPlots: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  featured: boolean;
  imagesText: string;
  description: string;
  specifications: PropertySpecItem[];
  requirementsText: string;
  googleRating: string;
  googleReviewCount: string;
  googleReviews: PropertyReviewItem[];
  videoUrlsText: string;
  faqs: PropertyFaqItem[];
}

const EMPTY_FORM: PropertyFormState = {
  propertyCode: "",
  title: "",
  slug: "",
  h1Heading: "",
  h2Heading: "",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  category: "Residential",
  price: "",
  location: "",
  bedrooms: "3",
  bathrooms: "2",
  areaSqFt: "1800",
  plotTypes: "",
  totalAcres: "",
  totalPlots: "",
  propertyType: "Sale",
  status: "Available",
  featured: false,
  imagesText:
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  description: "",
  specifications: [
    { label: "Approval", value: "DTCP & RERA Approved" },
    { label: "Facing", value: "East / North Facing" },
  ],
  requirementsText:
    "Clear Patta & Title Deed\nBank Loan Eligible (SBI / HDFC / ICICI)\n40 ft Blacktop Internal Road",
  googleRating: "4.9",
  googleReviewCount: "24",
  googleReviews: [],
  videoUrlsText: "",
  faqs: [
    {
      question: "Is this property DTCP and RERA approved?",
      answer:
        "Yes, all legal approvals, encumbrance certificates, and clear-title documents are verified and available for inspection.",
    },
  ],
};

export function AdminDashboard({
  currentAdmin,
  isPrimary,
  initialUsers,
  initialEmailConfig,
  initialProperties,
  initialInquiries,
  initialSiteSettings,
  initialVideos,
  initialBlogs,
  initialTab = "properties",
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [properties, setProperties] = useState<PropertyDTO[]>(initialProperties);
  const [inquiries, setInquiries] = useState<InquiryDTO[]>(initialInquiries);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // Property Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSection, setModalSection] =
    useState<PropertyModalSection>("basic");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [brokenImageUrls, setBrokenImageUrls] = useState<
    Record<string, boolean>
  >({});
  const [uploadFeedback, setUploadFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [propertyBanner, setPropertyBanner] = useState<{
    title: string;
    href: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Website-Wide SEO & Content state
  const [siteForm, setSiteForm] = useState<SiteSettingsDTO>(initialSiteSettings);
  const [savingSite, setSavingSite] = useState(false);
  const [siteMessage, setSiteMessage] = useState<string | null>(null);

  // Team Users Management (Main Administrator only)
  const [usersList, setUsersList] = useState<AdminUserDTO[]>(initialUsers);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [addingUser, setAddingUser] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);
  const [usersNotice, setUsersNotice] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Single-Admin Account Update state
  const [adminProfile, setAdminProfile] = useState(currentAdmin);
  const [accountName, setAccountName] = useState(currentAdmin.name);
  const accountEmail = adminProfile.email;
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountNotice, setAccountNotice] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Enquiry Email Settings state (Main Owner only)
  const [enquiryToEmail, setEnquiryToEmail] = useState(
    initialEmailConfig.enquiryToEmail
  );
  const [smtpUser, setSmtpUser] = useState(initialEmailConfig.smtpUser);
  const [smtpPassInput, setSmtpPassInput] = useState("");
  const [hasSmtpPass, setHasSmtpPass] = useState(
    initialEmailConfig.hasSmtpPass
  );
  const [savingEmailConfig, setSavingEmailConfig] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailConfigNotice, setEmailConfigNotice] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const availableCount = properties.filter((p) => p.status === "Available").length;
  const featuredCount = properties.filter((p) => p.featured).length;
  const newLeadsCount = inquiries.filter((i) => i.status === "New").length;

  const filteredProperties = properties.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [p.title, p.location, p.propertyType, p.status, p.category].some((v) =>
      v.toLowerCase().includes(q)
    );
  });

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageUrlInput("");
    setBrokenImageUrls({});
    setUploadFeedback(null);
    setModalSection("basic");
    setFormError(null);
    setModalOpen(true);
  };

  const getFormImageList = (text: string): string[] =>
    text
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleUploadImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    setFormError(null);
    setUploadFeedback(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("files", file);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const rawText = await res.text();
        let json: { urls?: string[]; error?: string } = {};
        try {
          json = JSON.parse(rawText);
        } catch {
          throw new Error(
            `Upload failed (${res.status}). Check image size/format or re-sign in to /admin.`
          );
        }
        if (!res.ok) {
          throw new Error(json.error || `Image upload failed (${res.status}).`);
        }
        if (Array.isArray(json.urls)) {
          uploadedUrls.push(...json.urls);
        }
      }

      const validExisting = getFormImageList(form.imagesText).filter(
        (url) => !brokenImageUrls[url]
      );
      const next = [...validExisting, ...uploadedUrls];
      setForm((prev) => ({ ...prev, imagesText: next.join("\n") }));
      setBrokenImageUrls((prev) => {
        const updated = { ...prev };
        validExisting.forEach((url) => delete updated[url]);
        uploadedUrls.forEach((url) => delete updated[url]);
        return updated;
      });
      setUploadFeedback({
        type: "ok",
        text: `Uploaded ${uploadedUrls.length} image(s). Click "${
          editingId ? "Save Property & SEO" : "Publish Property"
        }" below to publish them live.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to upload images.";
      setFormError(msg);
      setUploadFeedback({ type: "err", text: msg });
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveBrokenImages = () => {
    const valid = getFormImageList(form.imagesText).filter(
      (url) => !brokenImageUrls[url]
    );
    setForm((prev) => ({ ...prev, imagesText: valid.join("\n") }));
    setBrokenImageUrls({});
  };

  const handleClearAllImages = () => {
    setForm((prev) => ({ ...prev, imagesText: "" }));
    setBrokenImageUrls({});
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    const current = getFormImageList(form.imagesText);
    if (!current.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        imagesText: [...current, trimmed].join("\n"),
      }));
    }
    setImageUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    const current = getFormImageList(form.imagesText);
    setForm((prev) => ({
      ...prev,
      imagesText: current.filter((_, i) => i !== index).join("\n"),
    }));
  };

  const handleSetCoverImage = (index: number) => {
    const current = getFormImageList(form.imagesText);
    if (index <= 0 || index >= current.length) return;
    const selected = current[index];
    const reordered = [selected, ...current.filter((_, i) => i !== index)];
    setForm((prev) => ({ ...prev, imagesText: reordered.join("\n") }));
  };

  const openEditModal = (property: PropertyDTO) => {
    setEditingId(property.id);
    setForm({
      propertyCode: property.propertyCode || "",
      title: property.title,
      slug: property.slug ?? "",
      h1Heading: property.h1Heading,
      h2Heading: property.h2Heading,
      seoTitle: property.seoTitle,
      seoDescription: property.seoDescription,
      seoKeywords: property.seoKeywords,
      category: property.category || "Residential",
      price: String(property.price),
      location: property.location,
      bedrooms: String(property.bedrooms),
      bathrooms: String(property.bathrooms),
      areaSqFt: String(property.areaSqFt),
      plotTypes: property.plotTypes || "",
      totalAcres: property.totalAcres || "",
      totalPlots: property.totalPlots || "",
      propertyType: property.propertyType,
      status: property.status,
      featured: property.featured,
      imagesText: property.images.join("\n"),
      description: property.description,
      specifications: property.specifications,
      requirementsText: property.requirements.join("\n"),
      googleRating: String(property.googleRating || 4.9),
      googleReviewCount: String(property.googleReviewCount || 0),
      googleReviews: property.googleReviews,
      videoUrlsText: property.videoUrls.join("\n"),
      faqs: property.faqs,
    });
    setImageUrlInput("");
    setBrokenImageUrls({});
    setUploadFeedback(null);
    setModalSection("basic");
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const priceNum = Number(form.price);
    const areaNum = Number(form.areaSqFt);
    if (
      !form.title.trim() ||
      !form.location.trim() ||
      !Number.isFinite(priceNum) ||
      priceNum <= 0 ||
      !Number.isInteger(areaNum) ||
      areaNum <= 0 ||
      !form.description.trim()
    ) {
      setModalSection("basic");
      setFormError(
        "Please complete Title, Location, Price, Area, and Overview Description in Basic Details."
      );
      return;
    }

    setSaving(true);

    const isPlotForm = isPlotOrLandCategory(form.category);
    const payload = {
      propertyCode: form.propertyCode,
      title: form.title,
      slug: form.slug,
      h1Heading: form.h1Heading,
      h2Heading: form.h2Heading,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      seoKeywords: form.seoKeywords,
      category: form.category,
      price: Number(form.price),
      location: form.location,
      bedrooms: isPlotForm ? 0 : Number(form.bedrooms),
      bathrooms: isPlotForm ? 0 : Number(form.bathrooms),
      areaSqFt: Number(form.areaSqFt),
      plotTypes: form.plotTypes,
      totalAcres: form.totalAcres,
      totalPlots: form.totalPlots,
      propertyType: form.propertyType,
      status: form.status,
      featured: form.featured,
      images: form.imagesText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
      description: form.description,
      specifications: form.specifications.filter(
        (s) => s.label.trim() && s.value.trim()
      ),
      requirements: form.requirementsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      googleRating: Number(form.googleRating),
      googleReviewCount: Number(form.googleReviewCount),
      googleReviews: form.googleReviews.filter(
        (r) => r.author.trim() && r.comment.trim()
      ),
      videoUrls: form.videoUrlsText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
      faqs: form.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    };

    try {
      const url = editingId
        ? `/api/properties/${editingId}`
        : "/api/properties";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to save property.");
      }

      const saved = json.data as PropertyDTO;
      if (editingId) {
        setProperties((prev) =>
          prev.map((item) => (item.id === editingId ? saved : item))
        );
      } else {
        setProperties((prev) => [saved, ...prev]);
      }
      setModalOpen(false);
      setPropertyBanner({
        title: saved.title,
        href: `/properties/${saved.slug || saved.id}`,
      });
      window.dispatchEvent(new Event("aadhi-properties-updated"));
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (property: PropertyDTO) => {
    const nextStatus: PropertyStatus =
      property.status === "Available" ? "Sold" : "Available";
    setBusyId(property.id);
    try {
      const res = await fetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setProperties((prev) =>
          prev.map((p) => (p.id === property.id ? json.data : p))
        );
        window.dispatchEvent(new Event("aadhi-properties-updated"));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (property: PropertyDTO) => {
    setBusyId(property.id);
    try {
      const res = await fetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !property.featured }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setProperties((prev) =>
          prev.map((p) => (p.id === property.id ? json.data : p))
        );
        window.dispatchEvent(new Event("aadhi-properties-updated"));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProperty = async (property: PropertyDTO) => {
    setBusyId(property.id);
    try {
      const res = await fetch(`/api/properties/${property.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p.id !== property.id));
        window.dispatchEvent(new Event("aadhi-properties-updated"));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    status: InquiryStatus
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? json.data : item))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setInquiries((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    setSiteMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(siteForm),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to save website SEO settings.");
      }
      setSiteForm(json.data);
      setSiteMessage("Website SEO & Home content saved and published!");
      router.refresh();
    } catch (err) {
      setSiteMessage(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSavingSite(false);
    }
  };

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    setAccountNotice(null);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: accountName,
          email: accountEmail,
          currentPassword,
          newPassword: newPassword || undefined,
          confirmNewPassword: confirmNewPassword || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to update account.");
      }
      setAdminProfile(json.user);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setAccountNotice({
        type: "ok",
        text: "Single-admin credentials updated successfully.",
      });
      router.refresh();
    } catch (err) {
      setAccountNotice({
        type: "err",
        text: err instanceof Error ? err.message : "Update failed.",
      });
    } finally {
      setSavingAccount(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingUser(true);
    setUsersNotice(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to add user.");
      }
      setUsersList((prev) => [...prev, json.data as AdminUserDTO]);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPassword("");
      setUsersNotice({
        type: "ok",
        text: `Added property editor "${json.data.email}". They can sign in at /admin to manage properties.`,
      });
    } catch (err) {
      setUsersNotice({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to add user.",
      });
    } finally {
      setAddingUser(false);
    }
  };

  const handleRemoveUser = async (target: AdminUserDTO) => {
    setRemovingUserId(target.id);
    setUsersNotice(null);
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to remove user.");
      }
      setUsersList((prev) => prev.filter((u) => u.id !== target.id));
      setUsersNotice({
        type: "ok",
        text: `Removed user "${target.email}". Their access has been revoked.`,
      });
    } catch (err) {
      setUsersNotice({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to remove user.",
      });
    } finally {
      setRemovingUserId(null);
    }
  };

  const handleSaveEmailConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEmailConfig(true);
    setEmailConfigNotice(null);
    try {
      const res = await fetch("/api/admin/email-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryToEmail,
          smtpUser,
          smtpPass: smtpPassInput,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to save email settings.");
      }
      setHasSmtpPass(Boolean(json.data?.hasSmtpPass));
      setSmtpPassInput("");
      setEmailConfigNotice({
        type: "ok",
        text: "Enquiry email settings saved. Click Send Test Email to verify.",
      });
    } catch (err) {
      setEmailConfigNotice({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save settings.",
      });
    } finally {
      setSavingEmailConfig(false);
    }
  };

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    setEmailConfigNotice(null);
    try {
      const res = await fetch("/api/admin/email-settings", {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Test email failed.");
      }
      setEmailConfigNotice({
        type: "ok",
        text: `Test email sent to ${enquiryToEmail}. Check your inbox!`,
      });
    } catch (err) {
      setEmailConfigNotice({
        type: "err",
        text: err instanceof Error ? err.message : "Test email failed.",
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Authenticated Single-Admin Session Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#086FB3]/10 text-[#086FB3]">
            <UserCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#0F2942]">
              {adminProfile.name}
            </p>
            <p className="text-xs text-slate-500">
              {adminProfile.email} &middot;{" "}
              {isPrimary ? "Main Administrator (Full Control)" : "Property Editor"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("account")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-slate-100"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#086FB3]" />
            Change Login
          </button>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F2942] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-[#C9342B] disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </div>

      {/* Admin KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Total Properties
          </p>
          <p className="mt-2 text-3xl font-bold text-[#0F2942]">
            {properties.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">SEO-ready project pages</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Available Units
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {availableCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active on public catalog</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Featured Listings
          </p>
          <p className="mt-2 text-3xl font-bold text-[#E58B24]">
            {featuredCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Promoted in top grid</p>
        </div>
        {isPrimary && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Client Inquiries
            </p>
            <p className="mt-2 text-3xl font-bold text-[#086FB3]">
              {inquiries.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {newLeadsCount} pending follow-up
            </p>
          </div>
        )}
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="inline-flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("properties")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "properties"
                ? "bg-[#0F2942] text-white shadow-xs"
                : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
            }`}
          >
            <Building2 className="h-4 w-4" />
            Properties ({properties.length})
          </button>

          {isPrimary && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("videos")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === "videos"
                    ? "bg-[#0F2942] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
                }`}
              >
                <Video className="h-4 w-4 text-[#C9342B]" />
                Video Reviews ({initialVideos.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("blogs")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === "blogs"
                    ? "bg-[#0F2942] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
                }`}
              >
                <FileText className="h-4 w-4 text-[#086FB3]" />
                Blog Writer ({initialBlogs.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("seo")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === "seo"
                    ? "bg-[#0F2942] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
                }`}
              >
                <Globe className="h-4 w-4 text-[#38BDF8]" />
                Website SEO &amp; Content
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("leads")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === "leads"
                    ? "bg-[#0F2942] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                Client Leads ({inquiries.length})
                {newLeadsCount > 0 && (
                  <span className="rounded-full bg-[#E58B24] px-2 py-0.5 text-[11px] font-bold text-white">
                    {newLeadsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("brand")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  activeTab === "brand"
                    ? "bg-[#0F2942] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
                }`}
              >
                <Palette className="h-4 w-4 text-[#F59E0B]" />
                Logo &amp; Colors
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("account")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "account"
                ? "bg-[#0F2942] text-white shadow-xs"
                : "border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
            }`}
          >
            {isPrimary ? (
              <>
                <Users className="h-4 w-4 text-[#E58B24]" />
                Users &amp; Security
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4 text-[#E58B24]" />
                My Password
              </>
            )}
          </button>
        </div>

        {activeTab === "properties" && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#065A93]"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </button>
        )}
      </div>

      {/* TAB 1: PROPERTIES CRUD */}
      {activeTab === "properties" && (
        <div className="space-y-4">
          {propertyBanner && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
              <span>
                Published &ldquo;{propertyBanner.title}&rdquo; — live at{" "}
                <code>{propertyBanner.href}</code>
              </span>
              <div className="flex items-center gap-2">
                <Link
                  href={propertyBanner.href}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Open Live Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setPropertyBanner(null)}
                  className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
                  aria-label="Dismiss notice"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter listings by title, category, city, or status..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#0F2942] focus:border-[#086FB3] focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Property &amp; SEO</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Content</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Featured</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProperties.map((property) => (
                    <tr key={property.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#0F2942]">
                          {property.h1Heading || property.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {property.location} &middot;{" "}
                          <span className="font-mono text-[#086FB3]">
                            /properties/{property.slug || property.id}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0F2942]">
                          {property.propertyType}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-semibold text-[#0F2942]">
                        {formatPrice(property.price)}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {property.specifications.length} Specs &middot;{" "}
                        {property.faqs.length} FAQs &middot;{" "}
                        {property.googleReviews.length} Reviews
                        <div className="text-[11px] text-slate-400">
                          {isPlotOrLandProject(
                            property.category,
                            property.plotTypes,
                            property.totalAcres
                          ) ? (
                            <>
                              {property.plotTypes || "Approved Plots"} &middot;{" "}
                              {property.totalAcres || formatArea(property.areaSqFt)}
                            </>
                          ) : (
                            <>
                              {property.bedrooms} Bd &middot;{" "}
                              {property.bathrooms} Ba &middot;{" "}
                              {formatArea(property.areaSqFt)}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={busyId === property.id}
                          onClick={() => handleToggleStatus(property)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                            property.status === "Available"
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-rose-100 text-[#C9342B] hover:bg-rose-200"
                          }`}
                        >
                          {property.status}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={busyId === property.id}
                          onClick={() => handleToggleFeatured(property)}
                          aria-label="Toggle featured"
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                            property.featured
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-100 text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {property.featured ? "Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/properties/${property.slug || property.id}`}
                            title="View public SEO page"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#086FB3]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(property)}
                            title="Edit property & SEO"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F2942]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          {isPrimary && (
                            <button
                              type="button"
                              disabled={busyId === property.id}
                              onClick={() => handleDeleteProperty(property)}
                              title="Delete property"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-[#C9342B]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProperties.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        No listings match &ldquo;{searchQuery}&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: CUSTOMER REVIEW VIDEOS */}
      {activeTab === "videos" && (
        <AdminVideosManager initialVideos={initialVideos} />
      )}

      {/* TAB: BLOG WRITER & SEO */}
      {activeTab === "blogs" && (
        <AdminBlogManager initialPosts={initialBlogs} />
      )}

      {/* TAB 2: WEBSITE-WIDE SEO & HOME CONTENT CONTROL */}
      {activeTab === "seo" && (
        <form
          onSubmit={handleSaveSiteSettings}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F2942]">
                Website-Wide SEO, Headings &amp; Social Proof Control
              </h2>
              <p className="text-xs text-slate-500">
                Changes saved here update the live Home page H1, H2, metadata,
                and Google Ratings / Happy Clients strip immediately.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingSite}
              className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingSite ? "Saving..." : "Save Website SEO"}
            </button>
          </div>

          {siteMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {siteMessage}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Global SEO Title (&lt;title&gt;)
              </label>
              <input
                type="text"
                required
                value={siteForm.siteTitle}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, siteTitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Global Meta Description
              </label>
              <textarea
                rows={2}
                required
                value={siteForm.siteDescription}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, siteDescription: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Global SEO Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={siteForm.seoKeywords}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, seoKeywords: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Home Page Hero H1 Heading (Press Enter for a new line)
              </label>
              <textarea
                rows={2}
                required
                value={siteForm.homeH1}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, homeH1: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Home Hero Top Badge
              </label>
              <input
                type="text"
                required
                value={siteForm.homeBadge}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, homeBadge: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Home Page Hero H2 / Subheading
              </label>
              <textarea
                rows={3}
                required
                value={siteForm.homeH2}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, homeH2: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Google Rating Score
              </label>
              <input
                type="text"
                required
                value={siteForm.googleRating}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, googleRating: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Google Rating Subtitle
              </label>
              <input
                type="text"
                required
                value={siteForm.googleReviewNote}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, googleReviewNote: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Happy Clients Count
              </label>
              <input
                type="text"
                required
                value={siteForm.happyClients}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, happyClients: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Happy Clients Subtitle
              </label>
              <input
                type="text"
                required
                value={siteForm.happyClientsNote}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, happyClientsNote: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: CLIENT LEADS */}
      {activeTab === "leads" && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="mt-3 text-base font-bold text-[#0F2942]">
                No client inquiries yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Submissions from the header &ldquo;Enquire Now&rdquo; button or
                the{" "}
                <Link href="/contact" className="text-[#086FB3] underline">
                  Contact Us
                </Link>{" "}
                page will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {inquiries.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F2942]">
                        {lead.name}
                      </h3>
                      <span className="rounded-full bg-[#086FB3]/10 px-2.5 py-0.5 text-xs font-semibold text-[#086FB3]">
                        {lead.interest}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{lead.message}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-[#0F2942]">
                        <Phone className="h-3.5 w-3.5 text-[#086FB3]" />
                        {lead.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {lead.email}
                      </span>
                      <span>
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${lead.name}`}
                      value={lead.status}
                      disabled={busyId === lead.id}
                      onChange={(e) =>
                        handleUpdateInquiryStatus(
                          lead.id,
                          e.target.value as InquiryStatus
                        )
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2942] focus:border-[#086FB3] focus:outline-none"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Scheduled">Scheduled</option>
                    </select>
                    <button
                      type="button"
                      disabled={busyId === lead.id}
                      onClick={() => handleDeleteInquiry(lead.id)}
                      title="Delete inquiry"
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-[#C9342B]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: LOGO & COLOR STUDIO */}
      {activeTab === "brand" && (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-[#C9342B]">
                  Original Upload (Analysis)
                </span>
                <span className="text-xs font-mono text-slate-400">
                  aadhi-logo-original.webp
                </span>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="mb-2 text-[11px] font-semibold text-slate-400 uppercase">
                    Header Logo
                  </p>
                  <Image
                    src="/aadhi-logo.jpg"
                    alt="Aadhi Promoters Logo"
                    width={96}
                    height={96}
                    className="h-14 w-auto object-contain"
                  />
                </div>
                <div className="rounded-xl bg-[#0F2942] p-4">
                  <p className="mb-2 text-[11px] font-semibold text-slate-400 uppercase">
                    Dark Footer Lockup
                  </p>
                  <AadhiLogo variant="light" size="sm" showWordmark />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-base font-bold text-[#0F2942]">
                Navigation &amp; Header Architecture
              </h3>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {HEADER_NAV_ITEMS.map((item) => (
                  <div
                    key={item.href}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <p className="text-sm font-bold text-[#0F2942]">
                      {item.label}
                    </p>
                    <p className="font-mono text-xs text-[#086FB3]">
                      {item.href}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-lg font-bold text-[#0F2942]">
              Optimized Brand Color System
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {BRAND_COLOR_TOKENS.map((token) => (
                <div
                  key={token.name}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-11 w-11 shrink-0 rounded-xl border border-slate-200"
                      style={{ backgroundColor: token.optimizedHex }}
                    />
                    <div>
                      <p className="font-bold text-[#0F2942]">{token.name}</p>
                      <p className="text-xs text-slate-500">{token.role}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-400">
                      Original: <code>{token.originalHex}</code>
                    </span>
                    <button
                      type="button"
                      onClick={() => copyHex(token.optimizedHex)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-mono font-semibold text-[#0F2942] hover:bg-slate-200"
                    >
                      {copiedHex === token.optimizedHex ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          {token.optimizedHex}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: USERS & SECURITY SETTINGS */}
      {activeTab === "account" && (
        <div className="grid gap-8 lg:grid-cols-12">
          {isPrimary && (
            <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#086FB3]/10 px-3 py-1 text-[11px] font-bold text-[#086FB3]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Main Owner Control ({PRIMARY_ADMIN_EMAIL})
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#0F2942]">
                  Add &amp; Remove Property Editor Users
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Added users can sign in only at <code>/admin</code> and can
                  only add or edit property details. Only{" "}
                  <strong>{PRIMARY_ADMIN_EMAIL}</strong> has full control and
                  can add or remove users.
                </p>
              </div>

              {usersNotice && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                    usersNotice.type === "ok"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-[#C9342B]"
                  }`}
                >
                  {usersNotice.text}
                </div>
              )}

              <form
                onSubmit={handleAddUser}
                className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="e.g. Karthick"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#086FB3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    User Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="staff@aadhipromotors.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#086FB3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Password (min 8 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#086FB3] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3 flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={addingUser}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#086FB3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {addingUser ? "Adding User..." : "Add Property Editor User"}
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Authorized Accounts ({usersList.length})
                </p>
                {usersList.map((user) => {
                  const isOwner =
                    user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL ||
                    user.role === "Primary Admin";
                  return (
                    <div
                      key={user.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0F2942]">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            isOwner
                              ? "bg-[#0F2942] text-[#F59E0B]"
                              : "bg-sky-50 text-[#086FB3]"
                          }`}
                        >
                          {isOwner ? "Main Owner (All Control)" : "Property Editor"}
                        </span>
                        {!isOwner && user.id !== adminProfile.id && (
                          <button
                            type="button"
                            disabled={removingUserId === user.id}
                            onClick={() => handleRemoveUser(user)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-[#C9342B] hover:bg-rose-100 disabled:opacity-60"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {removingUserId === user.id
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <form
            onSubmit={handleUpdateAccount}
            className={`space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 ${
              isPrimary ? "lg:col-span-5" : "max-w-xl lg:col-span-12"
            }`}
          >
            <div>
              <h2 className="text-lg font-bold text-[#0F2942]">
                {isPrimary ? "Main Owner Credentials" : "My Account Credentials"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {isPrimary
                  ? "Update your display name or password. Public registration is disabled."
                  : "You can update your display name or password."}
              </p>
            </div>

            {accountNotice && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                  accountNotice.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-[#C9342B]"
                }`}
              >
                {accountNotice.text}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Name
              </label>
              <input
                type="text"
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Login Email
              </label>
              <input
                type="email"
                required
                readOnly
                value={accountEmail}
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 focus:outline-none"
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Current Password (Required to save changes) *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  New Password (Optional)
                </label>
                <input
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingAccount}
              className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingAccount ? "Updating..." : "Update Credentials"}
            </button>
          </form>

          {isPrimary && (
            <form
              onSubmit={handleSaveEmailConfig}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-12"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
                    <Mail className="h-5 w-5 text-[#086FB3]" />
                    Enquiry Email Delivery (Gmail SMTP)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    All Contact &amp; Enquire Now form submissions are sent to{" "}
                    <strong>{enquiryToEmail}</strong>. Generate a 16-letter
                    Google App Password from{" "}
                    <code>myaccount.google.com/apppasswords</code> and paste it
                    below.
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    hasSmtpPass
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {hasSmtpPass
                    ? "App Password Saved"
                    : "App Password Required"}
                </span>
              </div>

              {emailConfigNotice && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                    emailConfigNotice.type === "ok"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-[#C9342B]"
                  }`}
                >
                  {emailConfigNotice.text}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Receive Enquiries At *
                  </label>
                  <input
                    type="email"
                    required
                    value={enquiryToEmail}
                    onChange={(e) => setEnquiryToEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Gmail Sender Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Google App Password {hasSmtpPass ? "(Saved — paste to update)" : "*"}
                  </label>
                  <input
                    type="password"
                    required={!hasSmtpPass}
                    value={smtpPassInput}
                    onChange={(e) => setSmtpPassInput(e.target.value)}
                    placeholder="16-letter App Password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={savingEmailConfig}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingEmailConfig ? "Saving..." : "Save Email Settings"}
                </button>
                <button
                  type="button"
                  disabled={testingEmail}
                  onClick={handleSendTestEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#0F2942] hover:bg-slate-100 disabled:opacity-60"
                >
                  <Mail className="h-4 w-4 text-[#086FB3]" />
                  {testingEmail ? "Sending Test..." : "Send Test Email"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ADD / EDIT PROPERTY MODAL WITH FULL SEO, SPECS, REVIEWS & FAQS */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#0F2942] px-6 py-4 text-white">
              <div>
                <h2 className="text-lg font-bold">
                  {editingId
                    ? "Edit Property Page, SEO & Content"
                    : "Create Property Page, SEO & Content"}
                </h2>
                <p className="text-xs text-slate-300">
                  Configure H1/H2 headings, SEO metadata, specs, requirements,
                  Google reviews, and FAQs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Section Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-6 py-2.5">
              {(
                [
                  { id: "basic", label: "Basic Details", icon: Building2 },
                  { id: "seo", label: "H1 / H2 & SEO", icon: Globe },
                  { id: "specs", label: "Specs & Requirements", icon: ListChecks },
                  { id: "reviews", label: "Google Reviews", icon: Star },
                  { id: "faqs", label: "FAQs", icon: HelpCircle },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setModalSection(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      modalSection === tab.id
                        ? "bg-[#086FB3] text-white"
                        : "bg-white text-slate-600 hover:text-[#0F2942]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <form
              noValidate
              onSubmit={handleSaveProperty}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-[#C9342B]">
                    {formError}
                  </div>
                )}

                {modalSection === "basic" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Property / Project Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) =>
                          setForm({ ...form, title: e.target.value })
                        }
                        placeholder="e.g. Emerald Courtyard Villa"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Property ID (Manual / Optional)
                      </label>
                      <input
                        type="text"
                        value={form.propertyCode}
                        onChange={(e) =>
                          setForm({ ...form, propertyCode: e.target.value })
                        }
                        placeholder="e.g. AP-101 (leave blank to hide)"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Location *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                        placeholder="Vedapatti, Coimbatore"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Category
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => {
                          const nextCategory = e.target.value;
                          setForm({
                            ...form,
                            category: nextCategory,
                            bedrooms: isPlotOrLandCategory(nextCategory)
                              ? "0"
                              : form.bedrooms === "0"
                              ? "3"
                              : form.bedrooms,
                            bathrooms: isPlotOrLandCategory(nextCategory)
                              ? "0"
                              : form.bathrooms === "0"
                              ? "2"
                              : form.bathrooms,
                          });
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#086FB3] focus:outline-none"
                      >
                        <option value="Residential">Residential</option>
                        <option value="Individual House / Villa">
                          Individual House / Villa
                        </option>
                        <option value="Apartment">Apartment</option>
                        <option value="Farm House">Farm House</option>
                        <option value="Plot / Land">Plot / Land</option>
                        <option value="Commercial Plots / Land">
                          Commercial Plots / Land
                        </option>
                        <option value="Commercial">Commercial</option>
                        <option value="Agricultural Land">
                          Agricultural Land
                        </option>
                        <option value="Farm Land">Farm Land</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={form.price}
                        onChange={(e) =>
                          setForm({ ...form, price: e.target.value })
                        }
                        placeholder="1000000"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Type
                        </label>
                        <select
                          value={form.propertyType}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              propertyType: e.target.value as PropertyType,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#086FB3] focus:outline-none"
                        >
                          <option value="Sale">Sale</option>
                          <option value="Villa">Villa</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Status
                        </label>
                        <select
                          value={form.status}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              status: e.target.value as PropertyStatus,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#086FB3] focus:outline-none"
                        >
                          <option value="Available">Available</option>
                          <option value="Sold">Sold</option>
                        </select>
                      </div>
                    </div>

                    {isPlotOrLandCategory(form.category) ? (
                      <>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Plot Types *
                          </label>
                          <input
                            type="text"
                            value={form.plotTypes}
                            onChange={(e) =>
                              setForm({ ...form, plotTypes: e.target.value })
                            }
                            placeholder="e.g. DTCP Approved Residential Plots"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Total Acres *
                          </label>
                          <input
                            type="text"
                            value={form.totalAcres}
                            onChange={(e) =>
                              setForm({ ...form, totalAcres: e.target.value })
                            }
                            placeholder="e.g. 12.5 Acres"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Total Plots / Units
                          </label>
                          <input
                            type="text"
                            value={form.totalPlots}
                            onChange={(e) =>
                              setForm({ ...form, totalPlots: e.target.value })
                            }
                            placeholder="e.g. 150 Plots"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Starting Plot Area (sq ft) *
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={form.areaSqFt}
                            onChange={(e) =>
                              setForm({ ...form, areaSqFt: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Bedrooms *
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={form.bedrooms}
                            onChange={(e) =>
                              setForm({ ...form, bedrooms: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Bathrooms *
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="0.5"
                            required
                            value={form.bathrooms}
                            onChange={(e) =>
                              setForm({ ...form, bathrooms: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Area (sq ft) *
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={form.areaSqFt}
                            onChange={(e) =>
                              setForm({ ...form, areaSqFt: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Total Acres (Optional)
                          </label>
                          <input
                            type="text"
                            value={form.totalAcres}
                            onChange={(e) =>
                              setForm({ ...form, totalAcres: e.target.value })
                            }
                            placeholder="e.g. 5 Acres gated layout"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </>
                    )}

                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
                        <input
                          type="checkbox"
                          checked={form.featured}
                          onChange={(e) =>
                            setForm({ ...form, featured: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-[#086FB3]"
                        />
                        Featured Listing
                      </label>
                    </div>

                    <div className="sm:col-span-2 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Property Photos (Upload Images or Add URLs)
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {Object.values(brokenImageUrls).some(Boolean) && (
                            <button
                              type="button"
                              onClick={handleRemoveBrokenImages}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-[#C9342B] hover:bg-rose-100"
                            >
                              Remove Missing Photos
                            </button>
                          )}
                          {getFormImageList(form.imagesText).length > 0 && (
                            <button
                              type="button"
                              onClick={handleClearAllImages}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              Clear All
                            </button>
                          )}
                          <span className="text-[11px] text-slate-400">
                            {getFormImageList(form.imagesText).length} photo(s) attached
                          </span>
                        </div>
                      </div>

                      {uploadFeedback && (
                        <div
                          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                            uploadFeedback.type === "ok"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-rose-200 bg-rose-50 text-[#C9342B]"
                          }`}
                        >
                          {uploadFeedback.text}
                        </div>
                      )}

                      {/* Upload Files Dropzone / Button */}
                      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#086FB3]/40 bg-sky-50/40 px-4 py-5 text-center transition-colors hover:border-[#086FB3] hover:bg-sky-50">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#086FB3]/10 text-[#086FB3]">
                          {uploadingImages ? (
                            <Upload className="h-5 w-5 animate-pulse" />
                          ) : (
                            <ImagePlus className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#0F2942]">
                            {uploadingImages
                              ? "Uploading images..."
                              : "Click to upload property images from your device"}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Select one or multiple JPG, PNG, WEBP, AVIF files (max 10 MB each)
                          </p>
                        </div>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                          multiple
                          disabled={uploadingImages}
                          onChange={(e) => {
                            handleUploadImages(e.target.files);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>

                      {/* Optional External Image Link Input */}
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="url"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddImageUrl();
                              }
                            }}
                            placeholder="Or paste an external image URL (https://...)"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-[#0F2942] focus:border-[#086FB3] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleAddImageUrl}
                          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                        >
                          Add Link
                        </button>
                      </div>

                      {/* Thumbnail Preview Grid */}
                      {getFormImageList(form.imagesText).length > 0 && (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {getFormImageList(form.imagesText).map((url, idx) => {
                            const isBroken = Boolean(brokenImageUrls[url]);
                            return (
                              <div
                                key={`${url}-${idx}`}
                                className={`group relative overflow-hidden rounded-xl border ${
                                  isBroken
                                    ? "border-rose-300 bg-rose-50/70"
                                    : "border-slate-200 bg-slate-100"
                                }`}
                              >
                                <div className="relative aspect-[16/10] w-full">
                                  <Image
                                    src={url}
                                    alt={`Property preview ${idx + 1}`}
                                    fill
                                    unoptimized
                                    sizes="220px"
                                    onError={() =>
                                      setBrokenImageUrls((prev) => ({
                                        ...prev,
                                        [url]: true,
                                      }))
                                    }
                                    onLoad={() =>
                                      setBrokenImageUrls((prev) => {
                                        if (!prev[url]) return prev;
                                        const next = { ...prev };
                                        delete next[url];
                                        return next;
                                      })
                                    }
                                    className="object-cover"
                                  />
                                  {isBroken && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-50/90 p-2 text-center">
                                      <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-[#C9342B]">
                                        Image Missing (404)
                                      </span>
                                      <span className="mt-1 text-[10px] text-rose-700">
                                        Remove &amp; re-upload
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center justify-between gap-1 bg-white px-2 py-1.5 text-[11px]">
                                  {idx === 0 ? (
                                    <span className="rounded bg-[#086FB3]/10 px-1.5 py-0.5 font-bold text-[#086FB3]">
                                      Cover
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleSetCoverImage(idx)}
                                      className="font-semibold text-slate-500 hover:text-[#086FB3]"
                                    >
                                      Set Cover
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveImage(idx)}
                                    title="Remove image"
                                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-[#C9342B]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Property Overview Description *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-slate-700">
                          YouTube Customer Review / Walkthrough Video Links
                          (Optional — one URL per line)
                        </label>
                        {form.videoUrlsText.trim() && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {
                              form.videoUrlsText
                                .split(/\r?\n|,/)
                                .map((u) => getYouTubeEmbedUrl(u.trim()))
                                .filter(Boolean).length
                            }{" "}
                            valid YouTube video(s)
                          </span>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={form.videoUrlsText}
                        onChange={(e) =>
                          setForm({ ...form, videoUrlsText: e.target.value })
                        }
                        placeholder="https://www.youtube.com/watch?v=...&#10;https://youtu.be/..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {modalSection === "seo" && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Page H1 Heading (Displayed as main &lt;h1&gt; on
                        property page)
                      </label>
                      <input
                        type="text"
                        value={form.h1Heading}
                        onChange={(e) =>
                          setForm({ ...form, h1Heading: e.target.value })
                        }
                        placeholder="Defaults to Property Title if blank"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Page H2 Heading (Displayed as project overview
                        &lt;h2&gt;)
                      </label>
                      <input
                        type="text"
                        value={form.h2Heading}
                        onChange={(e) =>
                          setForm({ ...form, h2Heading: e.target.value })
                        }
                        placeholder="e.g. Project Overview & Architectural Highlights"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        SEO Friendly URL Slug
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
                        <span className="text-xs text-slate-400">
                          /properties/
                        </span>
                        <input
                          type="text"
                          value={form.slug}
                          onChange={(e) =>
                            setForm({ ...form, slug: e.target.value })
                          }
                          placeholder="emerald-courtyard-villa-coimbatore"
                          className="w-full bg-transparent py-2 pl-1 font-mono text-xs text-[#0F2942] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        SEO Meta Title (&lt;title&gt;)
                      </label>
                      <input
                        type="text"
                        value={form.seoTitle}
                        onChange={(e) =>
                          setForm({ ...form, seoTitle: e.target.value })
                        }
                        placeholder="e.g. Emerald Courtyard Villa in Vedapatti | Aadhi Promoters"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        SEO Meta Description
                      </label>
                      <textarea
                        rows={3}
                        value={form.seoDescription}
                        onChange={(e) =>
                          setForm({ ...form, seoDescription: e.target.value })
                        }
                        placeholder="150–160 character summary for Google search snippets"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        SEO Focus Keywords (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={form.seoKeywords}
                        onChange={(e) =>
                          setForm({ ...form, seoKeywords: e.target.value })
                        }
                        placeholder="Coimbatore luxury villa, DTCP approved villa, Aadhi Promoters"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {modalSection === "specs" && (
                  <div className="space-y-6">
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-[#0F2942]">
                            Project Specifications
                          </h3>
                          <p className="text-xs text-slate-500">
                            Key technical and approval details shown on the
                            property page.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              specifications: [
                                ...form.specifications,
                                { label: "", value: "" },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#086FB3]/10 px-3 py-1.5 text-xs font-semibold text-[#086FB3] hover:bg-[#086FB3]/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Spec
                        </button>
                      </div>

                      <div className="space-y-2">
                        {form.specifications.map((spec, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Label (e.g. Road Width)"
                              value={spec.label}
                              onChange={(e) => {
                                const next = [...form.specifications];
                                next[idx] = { ...spec, label: e.target.value };
                                setForm({ ...form, specifications: next });
                              }}
                              className="w-2/5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                            />
                            <input
                              type="text"
                              placeholder="Value (e.g. 40 ft Tar Road)"
                              value={spec.value}
                              onChange={(e) => {
                                const next = [...form.specifications];
                                next[idx] = { ...spec, value: e.target.value };
                                setForm({ ...form, specifications: next });
                              }}
                              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  specifications: form.specifications.filter(
                                    (_, i) => i !== idx
                                  ),
                                })
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-[#C9342B]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Project Requirements / Approvals &amp; Buyer Highlights
                        (one per line)
                      </label>
                      <textarea
                        rows={5}
                        value={form.requirementsText}
                        onChange={(e) =>
                          setForm({ ...form, requirementsText: e.target.value })
                        }
                        placeholder="DTCP & RERA Approved&#10;Bank Loan Available&#10;24/7 Security & Compound Wall"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {modalSection === "reviews" && (
                  <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Google Rating (1.0 – 5.0)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          step="0.1"
                          value={form.googleRating}
                          onChange={(e) =>
                            setForm({ ...form, googleRating: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Total Google Review Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form.googleReviewCount}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              googleReviewCount: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#0F2942]">
                        Client Google Reviews on This Property Page
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            googleReviews: [
                              ...form.googleReviews,
                              {
                                author: "",
                                rating: 5,
                                date: "Dec 2026",
                                comment: "",
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#086FB3]/10 px-3 py-1.5 text-xs font-semibold text-[#086FB3] hover:bg-[#086FB3]/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Google Review
                      </button>
                    </div>

                    <div className="space-y-3">
                      {form.googleReviews.map((rev, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                        >
                          <div className="grid gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder="Reviewer Name"
                              value={rev.author}
                              onChange={(e) => {
                                const next = [...form.googleReviews];
                                next[idx] = { ...rev, author: e.target.value };
                                setForm({ ...form, googleReviews: next });
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                            />
                            <input
                              type="number"
                              min={1}
                              max={5}
                              placeholder="Stars (1-5)"
                              value={rev.rating}
                              onChange={(e) => {
                                const next = [...form.googleReviews];
                                next[idx] = {
                                  ...rev,
                                  rating: Number(e.target.value) || 5,
                                };
                                setForm({ ...form, googleReviews: next });
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                            />
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Date (e.g. Dec 2026)"
                                value={rev.date}
                                onChange={(e) => {
                                  const next = [...form.googleReviews];
                                  next[idx] = { ...rev, date: e.target.value };
                                  setForm({ ...form, googleReviews: next });
                                }}
                                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setForm({
                                    ...form,
                                    googleReviews: form.googleReviews.filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#C9342B]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <textarea
                            rows={2}
                            placeholder="Review comment..."
                            value={rev.comment}
                            onChange={(e) => {
                              const next = [...form.googleReviews];
                              next[idx] = { ...rev, comment: e.target.value };
                              setForm({ ...form, googleReviews: next });
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                      {form.googleReviews.length === 0 && (
                        <p className="text-xs text-slate-500">
                          No individual reviews added yet. Click &ldquo;Add
                          Google Review&rdquo; above to feature client reviews
                          on this property page.
                        </p>
                      )}
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Property YouTube Review / Walkthrough URLs (one per line)
                      </label>
                      <textarea
                        rows={2}
                        value={form.videoUrlsText}
                        onChange={(e) =>
                          setForm({ ...form, videoUrlsText: e.target.value })
                        }
                        placeholder="https://www.youtube.com/watch?v=...&#10;https://youtu.be/..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {modalSection === "faqs" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[#0F2942]">
                          Property Page FAQs (Auto-Generates SEO FAQ Schema)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Add property-specific questions and answers rendered on
                          this product page.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            faqs: [...form.faqs, { question: "", answer: "" }],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#086FB3]/10 px-3 py-1.5 text-xs font-semibold text-[#086FB3] hover:bg-[#086FB3]/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add FAQ
                      </button>
                    </div>

                    <div className="space-y-3">
                      {form.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder={`Question #${idx + 1}`}
                              value={faq.question}
                              onChange={(e) => {
                                const next = [...form.faqs];
                                next[idx] = { ...faq, question: e.target.value };
                                setForm({ ...form, faqs: next });
                              }}
                              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  faqs: form.faqs.filter((_, i) => i !== idx),
                                })
                              }
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#C9342B]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            placeholder="Answer..."
                            value={faq.answer}
                            onChange={(e) => {
                              const next = [...form.faqs];
                              next[idx] = { ...faq, answer: e.target.value };
                              setForm({ ...form, faqs: next });
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
                <span className="text-xs text-slate-500">
                  Section: <strong className="uppercase">{modalSection}</strong>
                </span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#086FB3] px-5 py-2 text-sm font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Save Property & SEO"
                      : "Publish Property"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
