import React, { useEffect, useState } from "react";
import { useChurch } from "../../context/ChurchContext";
import { FileText, Image, LogOut, Plus, Shield, Trash2 } from "lucide-react";
import type { Role, ServiceScheduleItem, SiteBranding, SiteTheme } from "../../types";

interface EditableAdmin {
  id: string;
  name: string;
  username: string;
  role: Role;
  password: string;
}

const getColorPickerValue = (value: string) => {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
  if (/^#[0-9a-fA-F]{8}$/.test(value)) return value.slice(0, 7);
  return "#000000";
};

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    users,
    announcements,
    serviceSchedule,
    pastorPosts,
    livestream,
    branding,
    theme,
    todaysHymn,
    testimonies,
    albums,
    prayerRequests,
    error,
    clearError,
    isBootstrapping,
    isSaving,
    apiUnavailable,
    login,
    logout,
    uploadImageAsset,
    addAdmin,
    updateAdmin,
    deleteAdmin,
    addAnnouncement,
    deleteAnnouncement,
    updateServiceSchedule,
    addPastorPost,
    deletePastorPost,
    addAlbum,
    deleteAlbum,
    updateLivestream,
    updateBranding,
    updateTheme,
    updateTodaysHymn,
    addSermon,
    toggleTestimonyApproval,
  } = useChurch();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState(false);

  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminUsername, setNewAdminUsername] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<Role>("media_admin");
  const [editableAdmins, setEditableAdmins] = useState<EditableAdmin[]>([]);

  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annFlyerFile, setAnnFlyerFile] = useState<File | null>(null);
  const [annFlyerInputKey, setAnnFlyerInputKey] = useState(0);
  const [serviceScheduleDraft, setServiceScheduleDraft] = useState<ServiceScheduleItem[]>(serviceSchedule);

  const [pType, setPType] = useState<"quote" | "verse" | "message" | "teaching" | "video" | "instagram_video">("quote");
  const [pTitle, setPTitle] = useState("");
  const [pContent, setPContent] = useState("");
  const [pRef, setPRef] = useState("");
  const [pUrl, setPUrl] = useState("");

  const [liveStatus, setLiveStatus] = useState(livestream.isLive);
  const [liveUrl, setLiveUrl] = useState(livestream.videoUrl);
  const [brandingDraft, setBrandingDraft] = useState<SiteBranding>(branding);
  const [themeDraft, setThemeDraft] = useState<SiteTheme>(theme);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [contactImageFile, setContactImageFile] = useState<File | null>(null);
  const [brandingAssetInputKey, setBrandingAssetInputKey] = useState(0);
  const [hymnTitle, setHymnTitle] = useState(todaysHymn.title);
  const [hymnReference, setHymnReference] = useState(todaysHymn.reference ?? "");
  const [hymnSummary, setHymnSummary] = useState(todaysHymn.summary ?? "");
  const [hymnContent, setHymnContent] = useState(todaysHymn.content);

  const [albumTitle, setAlbumTitle] = useState("");
  const [albumDesc, setAlbumDesc] = useState("");
  const [albumFiles, setAlbumFiles] = useState<File[]>([]);
  const [albumInputKey, setAlbumInputKey] = useState(0);

  const [sermonTitle, setSermonTitle] = useState("");
  const [sermonPreacher, setSermonPreacher] = useState("");
  const [sermonUrl, setSermonUrl] = useState("");
  const [sermonDesc, setSermonDesc] = useState("");

  useEffect(() => {
    setLiveStatus(livestream.isLive);
    setLiveUrl(livestream.videoUrl);
  }, [livestream]);

  useEffect(() => {
    setBrandingDraft(branding);
  }, [branding]);

  useEffect(() => {
    setThemeDraft(theme);
  }, [theme]);

  useEffect(() => {
    setEditableAdmins(users.map((user) => ({ ...user, password: "" })));
  }, [users]);

  useEffect(() => {
    setServiceScheduleDraft(serviceSchedule);
  }, [serviceSchedule]);

  useEffect(() => {
    setHymnTitle(todaysHymn.title);
    setHymnReference(todaysHymn.reference ?? "");
    setHymnSummary(todaysHymn.summary ?? "");
    setHymnContent(todaysHymn.content);
  }, [todaysHymn]);

  useEffect(() => {
    if (!statusMessage) return undefined;

    const timeoutId = window.setTimeout(() => setStatusMessage(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [statusMessage]);

  const runAction = async (action: () => Promise<void>, successMessage?: string) => {
    clearError();

    try {
      await action();
      if (successMessage) {
        setStatusMessage(successMessage);
      }
      return true;
    } catch {
      return false;
    }
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    clearError();
    const success = await login(usernameInput, passwordInput);

    if (!success) {
      setLoginError(true);
      return;
    }

    setLoginError(false);
    setUsernameInput("");
    setPasswordInput("");
  };

  const handleAddAdmin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newAdminName || !newAdminUsername || !newAdminPassword) return;

    const didSave = await runAction(
      () => addAdmin(newAdminName, newAdminUsername, newAdminRole, newAdminPassword),
      "New admin account created.",
    );

    if (!didSave) return;
    setNewAdminName("");
    setNewAdminUsername("");
    setNewAdminPassword("");
  };

  const handleAddAnnouncement = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!annTitle || !annContent) return;

    let imageUrl: string | undefined;
    try {
      if (annFlyerFile) {
        imageUrl = await uploadImageAsset(annFlyerFile);
      }
    } catch {
      return;
    }

    const didSave = await runAction(
      () => addAnnouncement(annTitle, annContent, currentUser?.name || "Admin", imageUrl),
      "Announcement published.",
    );

    if (!didSave) return;
    setAnnTitle("");
    setAnnContent("");
    setAnnFlyerFile(null);
    setAnnFlyerInputKey((current) => current + 1);
  };

  const handleAddPastorPost = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!pTitle) return;
    if (pType !== "instagram_video" && !pContent) return;
    if ((pType === "video" || pType === "instagram_video") && !pUrl) return;

    const didSave = await runAction(
      () => addPastorPost({ type: pType, title: pTitle, content: pContent, reference: pRef, url: pUrl }),
      "Pastor post published.",
    );

    if (!didSave) return;
    setPTitle("");
    setPContent("");
    setPRef("");
    setPUrl("");
  };

  const handleUpdateLivestream = async (event: React.FormEvent) => {
    event.preventDefault();
    await runAction(() => updateLivestream(liveStatus, liveUrl), "Livestream settings updated.");
  };

  const handleBrandingFieldChange = <K extends keyof SiteBranding>(field: K, value: SiteBranding[K]) => {
    setBrandingDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleThemeFieldChange = <K extends keyof SiteTheme>(field: K, value: SiteTheme[K]) => {
    setThemeDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleEditableAdminChange = <K extends keyof EditableAdmin>(id: string, field: K, value: EditableAdmin[K]) => {
    setEditableAdmins((current) =>
      current.map((admin) =>
        admin.id === id
          ? {
              ...admin,
              [field]: value,
            }
          : admin,
      ),
    );
  };

  const handleLogoModeSwitch = () => {
    setLogoFile(null);
    handleBrandingFieldChange("logoUrl", "");
    setBrandingAssetInputKey((current) => current + 1);
  };

  const handleFaviconModeSwitch = () => {
    setFaviconFile(null);
    handleBrandingFieldChange("faviconUrl", "");
    setBrandingAssetInputKey((current) => current + 1);
  };

  const handleContactImageClear = () => {
    setContactImageFile(null);
    handleBrandingFieldChange("contactMapImageUrl", "");
    setBrandingAssetInputKey((current) => current + 1);
  };

  const handleUpdateBranding = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextBranding = { ...brandingDraft };

    try {
      if (logoFile) {
        nextBranding.logoUrl = await uploadImageAsset(logoFile);
      }

      if (faviconFile) {
        nextBranding.faviconUrl = await uploadImageAsset(faviconFile);
      }

      if (contactImageFile) {
        nextBranding.contactMapImageUrl = await uploadImageAsset(contactImageFile);
      }
    } catch {
      return;
    }

    const didSave = await runAction(() => updateBranding(nextBranding), "Site branding updated.");
    if (!didSave) return;

    setLogoFile(null);
    setFaviconFile(null);
    setContactImageFile(null);
    setBrandingAssetInputKey((current) => current + 1);
  };

  const handleServiceScheduleChange = <K extends keyof ServiceScheduleItem>(id: string, field: K, value: ServiceScheduleItem[K]) => {
    setServiceScheduleDraft((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  const handleAddServiceScheduleItem = () => {
    setServiceScheduleDraft((current) => [
      ...current,
      {
        id: `schedule-draft-${Date.now()}`,
        title: "",
        subtitle: "",
        time: "",
      },
    ]);
  };

  const handleRemoveServiceScheduleItem = (id: string) => {
    setServiceScheduleDraft((current) => current.filter((item) => item.id !== id));
  };

  const handleUpdateServiceSchedule = async (event: React.FormEvent) => {
    event.preventDefault();

    const cleanedItems = serviceScheduleDraft
      .map((item) => ({
        ...item,
        title: item.title.trim(),
        subtitle: item.subtitle?.trim() ?? "",
        time: item.time.trim(),
      }))
      .filter((item) => item.title && item.time);

    if (cleanedItems.length === 0) return;

    await runAction(() => updateServiceSchedule(cleanedItems), "Service schedule updated.");
  };

  const handleUpdateTheme = async (event: React.FormEvent) => {
    event.preventDefault();
    await runAction(() => updateTheme(themeDraft), "Site theme updated.");
  };

  const handleUpdateAdmin = async (id: string) => {
    const admin = editableAdmins.find((entry) => entry.id === id);
    if (!admin) return;

    const didSave = await runAction(
      () =>
        updateAdmin(id, {
          name: admin.name,
          username: admin.username,
          role: admin.role,
          password: admin.password.trim() || undefined,
        }),
      "Team responsibilities updated.",
    );

    if (!didSave) return;

    setEditableAdmins((current) =>
      current.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              password: "",
            }
          : entry,
      ),
    );
  };

  const handleUpdateTodaysHymn = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!hymnTitle || !hymnContent) return;

    await runAction(
      () =>
        updateTodaysHymn({
          title: hymnTitle,
          reference: hymnReference,
          summary: hymnSummary,
          content: hymnContent,
        }),
      "Today's hymn updated.",
    );
  };

  const handleAddAlbum = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!albumTitle || albumFiles.length === 0) return;

    let uploadedPhotos: string[] = [];
    try {
      uploadedPhotos = await Promise.all(albumFiles.map((file) => uploadImageAsset(file)));
    } catch {
      return;
    }

    const didSave = await runAction(() => addAlbum(albumTitle, albumDesc, uploadedPhotos), "Photo album created.");

    if (!didSave) return;
    setAlbumTitle("");
    setAlbumDesc("");
    setAlbumFiles([]);
    setAlbumInputKey((current) => current + 1);
  };

  const handleAddSermon = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!sermonTitle || !sermonPreacher) return;

    const didSave = await runAction(
      () =>
        addSermon({
          title: sermonTitle,
          preacher: sermonPreacher,
          videoUrl: sermonUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ",
          description: sermonDesc,
        }),
      "Archived sermon saved.",
    );

    if (!didSave) return;
    setSermonTitle("");
    setSermonPreacher("");
    setSermonUrl("");
    setSermonDesc("");
  };

  if (isBootstrapping) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white border border-slate-100 shadow-xl rounded-2xl text-center">
        <div className="mx-auto h-12 w-12 bg-slate-100 flex items-center justify-center rounded-2xl mb-3 text-slate-800">
          <Shield className="w-6 h-6 text-indigo-600 font-bold" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Admin Control Center</h2>
        <p className="text-sm text-slate-500 mt-2">Connecting to the shared church data service...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white border border-slate-100 shadow-xl rounded-2xl">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 bg-slate-100 flex items-center justify-center rounded-2xl mb-3 text-slate-800">
            <Shield className="w-6 h-6 text-indigo-600 font-bold" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Admin Control Center</h2>
          <p className="text-xs text-slate-400 mt-1">Server-backed access for shared church content</p>
        </div>

        {apiUnavailable && (
          <p className="text-amber-700 text-xs font-bold bg-amber-50 border border-amber-200 p-3 rounded-xl mb-4">
            The admin backend is not reachable right now. Public pages are showing fallback content until the API is online.
          </p>
        )}

        {error && (
          <p className="text-red-600 text-xs font-bold bg-red-50 border border-red-100 p-3 rounded-xl mb-4">{error}</p>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Username</label>
            <input
              type="text"
              placeholder="e.g. superadmin"
              value={usernameInput}
              onChange={(event) => setUsernameInput(event.target.value)}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={passwordInput}
              onChange={(event) => setPasswordInput(event.target.value)}
              className="w-full px-3 py-2 border rounded-xl bg-slate-50 border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {loginError && !error && (
            <p className="text-red-600 text-xs font-bold bg-red-50 p-2 rounded">
              Invalid username or password. Please check the account details and try again.
            </p>
          )}

          <button
            type="submit"
            disabled={isSaving || apiUnavailable}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all duration-200 shadow shadow-indigo-200"
          >
            {isSaving ? "Authenticating..." : "Authenticate Access"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between border-b pb-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-xl text-indigo-700">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Admin Panel: {currentUser.name}</h2>
            <p className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100 mt-1 w-fit uppercase tracking-wider">
              {currentUser.role.replace("_", " ")}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 bg-slate-100 text-slate-600 hover:text-red-600 px-3 py-2 border border-slate-200 rounded-lg text-sm font-bold transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {statusMessage && (
        <p className="mb-4 text-emerald-700 text-sm font-semibold bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
          {statusMessage}
        </p>
      )}

      {error && (
        <p className="mb-4 text-red-600 text-sm font-semibold bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {currentUser.role === "super_admin" && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:col-span-3">
            <div className="flex flex-col gap-2 border-b pb-4 mb-6">
              <h3 className="font-bold text-slate-800 text-lg">Developer Master Console</h3>
              <p className="text-sm text-slate-500">
                Control the church brand, live appearance, media identity, and team responsibilities from one place.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <form onSubmit={handleUpdateBranding} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <h4 className="font-bold text-slate-800">Site Identity & Assets</h4>
                  <p className="text-xs text-slate-400 mt-1">Update logo, favicon, footer text, contact details, and hero messaging.</p>
                </div>
                <input
                  type="text"
                  placeholder="Site name"
                  value={brandingDraft.siteName}
                  onChange={(event) => handleBrandingFieldChange("siteName", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Short name / initials"
                  value={brandingDraft.shortName}
                  onChange={(event) => handleBrandingFieldChange("shortName", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Browser tab title suffix"
                  value={brandingDraft.browserTitleSuffix}
                  onChange={(event) => handleBrandingFieldChange("browserTitleSuffix", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Header Logo</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Choose between a text logo using your church name or an uploaded image logo.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogoModeSwitch}
                      className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Use Text Logo
                    </button>
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
                    {brandingDraft.logoUrl ? (
                      <div className="flex items-center gap-3">
                        <img src={brandingDraft.logoUrl} alt="Current church logo" className="h-14 w-14 rounded-xl object-cover border border-slate-200 bg-white" />
                        <div className="text-xs text-slate-500">
                          <p className="font-semibold text-slate-700">Current mode: uploaded logo</p>
                          <p>The image above is what visitors currently see in the header.</p>
                          {logoFile && <p className="mt-1 text-indigo-600">New file selected: {logoFile.name}</p>}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 rounded-xl bg-slate-900 text-white flex items-center justify-center text-lg font-black">
                          {(brandingDraft.shortName || brandingDraft.siteName || "CC").slice(0, 3).toUpperCase()}
                        </div>
                        <div className="text-xs text-slate-500">
                          <p className="font-semibold text-slate-700">Current mode: text logo</p>
                          <p>The site will render your short name instead of an image logo.</p>
                          {logoFile && <p className="mt-1 text-indigo-600">New file selected: {logoFile.name}</p>}
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="block">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Upload logo image</span>
                    <input
                      key={`logo-${brandingAssetInputKey}`}
                      type="file"
                      accept="image/*,.ico"
                      onChange={(event) => setLogoFile(event.target.files?.[0] ?? null)}
                      className="w-full text-xs p-2 border rounded-xl bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-white file:font-bold"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Favicon</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Upload a favicon image or fall back to the generated initials icon automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleFaviconModeSwitch}
                      className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Use Generated Icon
                    </button>
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
                    {brandingDraft.faviconUrl ? (
                      <div className="flex items-center gap-3">
                        <img src={brandingDraft.faviconUrl} alt="Current favicon" className="h-12 w-12 rounded-xl object-cover border border-slate-200 bg-white" />
                        <div className="text-xs text-slate-500">
                          <p className="font-semibold text-slate-700">Current mode: uploaded favicon</p>
                          <p>This icon appears in the browser tab and bookmarks.</p>
                          {faviconFile && <p className="mt-1 text-indigo-600">New file selected: {faviconFile.name}</p>}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-sm font-black">
                          {(brandingDraft.shortName || "CC").slice(0, 3).toUpperCase()}
                        </div>
                        <div className="text-xs text-slate-500">
                          <p className="font-semibold text-slate-700">Current mode: generated initials icon</p>
                          <p>The app will auto-build a favicon from your short name.</p>
                          {faviconFile && <p className="mt-1 text-indigo-600">New file selected: {faviconFile.name}</p>}
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="block">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Upload favicon image</span>
                    <input
                      key={`favicon-${brandingAssetInputKey}`}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/x-icon,image/vnd.microsoft.icon,.ico"
                      onChange={(event) => setFaviconFile(event.target.files?.[0] ?? null)}
                      className="w-full text-xs p-2 border rounded-xl bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-2 file:text-white file:font-bold"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="Hero badge text"
                  value={brandingDraft.heroBadge}
                  onChange={(event) => handleBrandingFieldChange("heroBadge", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Hero title"
                  value={brandingDraft.heroTitle}
                  onChange={(event) => handleBrandingFieldChange("heroTitle", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <textarea
                  placeholder="Hero subtitle"
                  value={brandingDraft.heroSubtitle}
                  onChange={(event) => handleBrandingFieldChange("heroSubtitle", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white h-24 resize-none"
                  required
                />
                <input
                  type="email"
                  placeholder="Primary email"
                  value={brandingDraft.primaryEmail}
                  onChange={(event) => handleBrandingFieldChange("primaryEmail", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Primary phone"
                  value={brandingDraft.primaryPhone}
                  onChange={(event) => handleBrandingFieldChange("primaryPhone", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="url"
                  placeholder="Instagram URL"
                  value={brandingDraft.instagramUrl ?? ""}
                  onChange={(event) => handleBrandingFieldChange("instagramUrl", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                />
                <input
                  type="url"
                  placeholder="Facebook URL"
                  value={brandingDraft.facebookUrl ?? ""}
                  onChange={(event) => handleBrandingFieldChange("facebookUrl", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                />
                <input
                  type="url"
                  placeholder="YouTube URL"
                  value={brandingDraft.youtubeUrl ?? ""}
                  onChange={(event) => handleBrandingFieldChange("youtubeUrl", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                />
                <input
                  type="text"
                  placeholder="Address line 1"
                  value={brandingDraft.addressLine1}
                  onChange={(event) => handleBrandingFieldChange("addressLine1", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Address line 2"
                  value={brandingDraft.addressLine2}
                  onChange={(event) => handleBrandingFieldChange("addressLine2", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Footer line"
                  value={brandingDraft.footerText}
                  onChange={(event) => handleBrandingFieldChange("footerText", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Footer support line"
                  value={brandingDraft.footerSubtext}
                  onChange={(event) => handleBrandingFieldChange("footerSubtext", event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl bg-white"
                  required
                />
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-800">Contact Section Image</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Upload the image used behind the contact invitation panel on the front end.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleContactImageClear}
                      className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Clear Image
                    </button>
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3">
                    {brandingDraft.contactMapImageUrl ? (
                      <div className="space-y-2">
                        <img
                          src={brandingDraft.contactMapImageUrl}
                          alt="Current contact section"
                          className="h-28 w-full rounded-xl object-cover border border-slate-200 bg-white"
                        />
                        <p className="text-xs text-slate-500">
                          {contactImageFile ? (
                            <span className="text-indigo-600">New file selected: {contactImageFile.name}</span>
                          ) : (
                            "This is the image currently used in the contact section."
                          )}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        No contact image is set right now.
                        {contactImageFile && <span className="block mt-1 text-indigo-600">New file selected: {contactImageFile.name}</span>}
                      </p>
                    )}
                  </div>

                  <label className="block">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Upload contact section image</span>
                    <input
                      key={`contact-${brandingAssetInputKey}`}
                      type="file"
                      accept="image/*"
                      onChange={(event) => setContactImageFile(event.target.files?.[0] ?? null)}
                      className="w-full text-xs p-2 border rounded-xl bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-white file:font-bold"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-2 bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white text-sm font-bold rounded-xl"
                >
                  Save Branding
                </button>
              </form>

              <form onSubmit={handleUpdateTheme} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <h4 className="font-bold text-slate-800">Theme & Color System</h4>
                  <p className="text-xs text-slate-400 mt-1">Drive the main app colors, hero gradient, navigation accents, and footer palette.</p>
                </div>

                {([
                  ["appBackground", "App background"],
                  ["navBackground", "Navigation background"],
                  ["navText", "Navigation text"],
                  ["navMutedText", "Navigation muted text"],
                  ["navAccent", "Navigation accent"],
                  ["navAccentSoft", "Navigation soft accent"],
                  ["heroFrom", "Hero gradient start"],
                  ["heroVia", "Hero gradient middle"],
                  ["heroTo", "Hero gradient end"],
                  ["heroText", "Hero text"],
                  ["primaryButton", "Primary button"],
                  ["primaryButtonText", "Primary button text"],
                  ["secondaryButton", "Secondary button"],
                  ["secondaryButtonText", "Secondary button text"],
                  ["footerBackground", "Footer background"],
                  ["footerText", "Footer text"],
                  ["footerMutedText", "Footer muted text"],
                ] as Array<[keyof SiteTheme, string]>).map(([field, label]) => (
                  <label key={field} className="block">
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">{label}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={getColorPickerValue(themeDraft[field])}
                        onChange={(event) => handleThemeFieldChange(field, event.target.value)}
                        className="h-10 w-12 rounded border border-slate-200 bg-white"
                      />
                      <input
                        type="text"
                        value={themeDraft[field]}
                        onChange={(event) => handleThemeFieldChange(field, event.target.value)}
                        className="w-full text-sm p-2 border rounded-xl bg-white"
                      />
                    </div>
                  </label>
                ))}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-bold rounded-xl"
                >
                  Save Theme
                </button>
              </form>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3">
                  <h4 className="font-bold text-slate-800">Responsibilities & Permissions</h4>
                  <p className="text-xs text-slate-400 mt-1">Promote, demote, rename, and reset passwords for team accounts.</p>
                </div>

                <div className="space-y-3 max-h-[980px] overflow-y-auto pr-1">
                  {editableAdmins.map((admin) => {
                    const isCurrentAccount = admin.id === currentUser.id;

                    return (
                      <div key={admin.id} className="rounded-2xl border border-slate-200 bg-white p-3 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{admin.name}</p>
                            <p className="text-xs text-slate-400">{admin.username}</p>
                          </div>
                          <span className="text-[10px] uppercase font-bold px-2 py-1 rounded bg-slate-100 text-slate-600">
                            {admin.role.replace("_", " ")}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={admin.name}
                          onChange={(event) => handleEditableAdminChange(admin.id, "name", event.target.value)}
                          className="w-full text-xs p-2 border rounded-xl"
                          disabled={isCurrentAccount}
                        />
                        <input
                          type="text"
                          value={admin.username}
                          onChange={(event) => handleEditableAdminChange(admin.id, "username", event.target.value)}
                          className="w-full text-xs p-2 border rounded-xl"
                          disabled={isCurrentAccount}
                        />
                        <select
                          value={admin.role}
                          onChange={(event) => handleEditableAdminChange(admin.id, "role", event.target.value as Role)}
                          className="w-full text-xs p-2 border rounded-xl"
                          disabled={isCurrentAccount}
                        >
                          <option value="super_admin">Super Admin / Developer</option>
                          <option value="pastor">Pastor</option>
                          <option value="media_admin">Media Admin</option>
                          <option value="announcement_admin">Announcement Admin</option>
                        </select>
                        <input
                          type="password"
                          placeholder="Optional new password"
                          value={admin.password}
                          onChange={(event) => handleEditableAdminChange(admin.id, "password", event.target.value)}
                          className="w-full text-xs p-2 border rounded-xl"
                          disabled={isCurrentAccount}
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              void handleUpdateAdmin(admin.id);
                            }}
                            disabled={isSaving || isCurrentAccount}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl"
                          >
                            Save Role
                          </button>
                          {!isCurrentAccount && (
                            <button
                              type="button"
                              onClick={() => {
                                void runAction(() => deleteAdmin(admin.id), "Admin account removed.");
                              }}
                              className="px-3 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        {isCurrentAccount && (
                          <p className="text-[11px] text-slate-400">
                            Your signed-in master account stays read-only here so you do not accidentally lock yourself out mid-session.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentUser.role === "super_admin" && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:col-span-1">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
              Manage Administrators
            </h3>
            <form onSubmit={handleAddAdmin} className="space-y-4 mb-6 bg-slate-50 p-4 rounded-xl border">
              <h4 className="font-bold text-slate-700 text-xs uppercase">Add New Team Admin</h4>
              <input
                type="text"
                placeholder="Staff Member Name"
                value={newAdminName}
                onChange={(event) => setNewAdminName(event.target.value)}
                className="w-full text-xs p-2 border rounded bg-white"
                required
              />
              <input
                type="text"
                placeholder="Login Username"
                value={newAdminUsername}
                onChange={(event) => setNewAdminUsername(event.target.value)}
                className="w-full text-xs p-2 border rounded bg-white"
                required
              />
              <input
                type="password"
                placeholder="Temporary Password"
                value={newAdminPassword}
                onChange={(event) => setNewAdminPassword(event.target.value)}
                className="w-full text-xs p-2 border rounded bg-white"
                minLength={8}
                required
              />
              <select
                value={newAdminRole}
                onChange={(event) => setNewAdminRole(event.target.value as Role)}
                className="w-full text-xs p-2 border rounded bg-white"
              >
                <option value="super_admin">Super Admin / Developer</option>
                <option value="announcement_admin">Announcement Admin</option>
                <option value="media_admin">Media Admin</option>
                <option value="pastor">Pastor Access</option>
              </select>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-xs rounded"
              >
                <Plus className="w-3.5 h-3.5" /> Save Admin
              </button>
            </form>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Staff List</h4>
              {users.map((user) => (
                <div key={user.id} className="flex justify-between items-center text-xs p-2.5 bg-slate-50 rounded-lg border">
                  <div>
                    <span className="font-bold text-slate-800">{user.name}</span>
                    <span className="block text-indigo-600 font-medium">{user.role}</span>
                  </div>
                  {user.id !== currentUser.id && (
                    <button
                      type="button"
                      onClick={() => {
                        void runAction(() => deleteAdmin(user.id), "Admin account removed.");
                      }}
                      className="text-red-500 hover:text-red-700"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {(currentUser.role === "super_admin" || currentUser.role === "announcement_admin") && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
              Announcements Management
            </h3>
            <form onSubmit={handleAddAnnouncement} className="space-y-3 mb-6">
              <input
                type="text"
                placeholder="Announcement Title"
                value={annTitle}
                onChange={(event) => setAnnTitle(event.target.value)}
                className="w-full text-sm p-2 border rounded-xl"
                required
              />
              <textarea
                placeholder="Details of updates or weekly calendar schedules..."
                value={annContent}
                onChange={(event) => setAnnContent(event.target.value)}
                className="w-full text-sm p-2 border rounded-xl h-20 resize-none"
                required
              />
              <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                  Upload announcement flyer
                </span>
                <input
                  key={`announcement-flyer-${annFlyerInputKey}`}
                  type="file"
                  accept="image/*"
                  onChange={(event) => setAnnFlyerFile(event.target.files?.[0] ?? null)}
                  className="w-full text-xs p-2 border rounded-xl bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-white file:font-bold"
                />
                <p className="mt-2 text-[11px] text-slate-500">
                  {annFlyerFile ? `Selected flyer: ${annFlyerFile.name}` : "Optional. Add a flyer image to make the announcement more visible on the front page."}
                </p>
              </label>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl"
              >
                <Plus className="w-4 h-4" /> Publish Announcement
              </button>
            </form>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="p-3 bg-slate-50 border rounded-xl relative group">
                  {announcement.imageUrl && (
                    <img
                      src={announcement.imageUrl}
                      alt={announcement.title}
                      className="mb-3 h-32 w-full rounded-lg object-cover border border-slate-200 bg-white"
                    />
                  )}
                  <span className="text-[10px] text-slate-400">{announcement.date}</span>
                  <h5 className="font-bold text-slate-800 text-sm">{announcement.title}</h5>
                  <p className="text-xs text-slate-500 mt-1">{announcement.content}</p>
                  <button
                    type="button"
                    onClick={() => {
                      void runAction(() => deleteAnnouncement(announcement.id), "Announcement removed.");
                    }}
                    className="absolute right-3 top-3 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(currentUser.role === "super_admin" || currentUser.role === "announcement_admin") && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
              Service Schedule Management
            </h3>
            <form onSubmit={handleUpdateServiceSchedule} className="space-y-4">
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {serviceScheduleDraft.map((item, index) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Schedule Item {index + 1}</span>
                      {serviceScheduleDraft.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveServiceScheduleItem(item.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Service title"
                      value={item.title}
                      onChange={(event) => handleServiceScheduleChange(item.id, "title", event.target.value)}
                      className="w-full text-sm p-2 border rounded-xl bg-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Short description"
                      value={item.subtitle ?? ""}
                      onChange={(event) => handleServiceScheduleChange(item.id, "subtitle", event.target.value)}
                      className="w-full text-sm p-2 border rounded-xl bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Time or recurrence"
                      value={item.time}
                      onChange={(event) => handleServiceScheduleChange(item.id, "time", event.target.value)}
                      className="w-full text-sm p-2 border rounded-xl bg-white"
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleAddServiceScheduleItem}
                  className="flex-1 py-2 border border-slate-200 bg-slate-50 text-slate-700 font-bold text-sm rounded-xl"
                >
                  Add Schedule Item
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        )}

        {(currentUser.role === "super_admin" || currentUser.role === "media_admin") && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
            <div>
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
                Media & Livestream Links
              </h3>
              <form onSubmit={handleUpdateLivestream} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700">Go Live Stream Mode:</span>
                  <input
                    type="checkbox"
                    checked={liveStatus}
                    onChange={(event) => setLiveStatus(event.target.checked)}
                    className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500">YouTube Embed Link</label>
                  <input
                    type="text"
                    value={liveUrl}
                    onChange={(event) => setLiveUrl(event.target.value)}
                    className="w-full text-xs p-2 border rounded"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-1.5 text-xs font-bold rounded"
                >
                  Update Stream Status
                </button>
              </form>
            </div>

            <div>
              <h3 className="font-bold text-slate-700 mb-2 text-xs uppercase border-b pb-1">Create Photo Album</h3>
              <form onSubmit={handleAddAlbum} className="space-y-3">
                <input
                  type="text"
                  placeholder="Album Name"
                  value={albumTitle}
                  onChange={(event) => setAlbumTitle(event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl"
                  required
                />
                <textarea
                  placeholder="Album description or event summary..."
                  value={albumDesc}
                  onChange={(event) => setAlbumDesc(event.target.value)}
                  className="w-full text-xs p-2 border rounded-xl h-16 resize-none"
                />
                <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                    Upload album images
                  </span>
                  <input
                    key={`album-${albumInputKey}`}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => setAlbumFiles(Array.from(event.target.files ?? []))}
                    className="w-full text-xs p-2 border rounded-xl bg-white file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-white file:font-bold"
                  />
                  <p className="mt-2 text-[11px] text-slate-500">
                    {albumFiles.length > 0
                      ? `${albumFiles.length} image${albumFiles.length === 1 ? "" : "s"} selected for upload.`
                      : "Choose one or more image files from your computer. No image links needed."}
                  </p>
                </label>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-2 bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2"
                >
                  <Image className="w-3.5 h-3.5" /> Create Album
                </button>
              </form>

              <div className="mt-4 border-t pt-4">
                <h3 className="font-bold text-slate-700 mb-2 text-xs uppercase border-b pb-1">Add Archived Sermon</h3>
                <form onSubmit={handleAddSermon} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Sermon Title"
                    value={sermonTitle}
                    onChange={(event) => setSermonTitle(event.target.value)}
                    className="w-full text-xs p-2 border rounded"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Preacher"
                    value={sermonPreacher}
                    onChange={(event) => setSermonPreacher(event.target.value)}
                    className="w-full text-xs p-2 border rounded"
                    required
                  />
                  <input
                    type="text"
                    placeholder="YouTube Embed URL"
                    value={sermonUrl}
                    onChange={(event) => setSermonUrl(event.target.value)}
                    className="w-full text-xs p-2 border rounded"
                  />
                  <textarea
                    placeholder="Short sermon summary"
                    value={sermonDesc}
                    onChange={(event) => setSermonDesc(event.target.value)}
                    className="w-full text-xs p-2 border rounded h-20 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full bg-slate-800 disabled:bg-slate-300 text-white py-1.5 text-xs font-bold rounded"
                  >
                    Save Sermon
                  </button>
                </form>
              </div>

              <div className="mt-4 border-t pt-2 max-h-40 overflow-y-auto text-xs space-y-2">
                <h4 className="font-bold text-slate-400 uppercase tracking-wider">Manage Saved Albums</h4>
                {albums.map((album) => (
                  <div key={album.id} className="flex justify-between items-center p-1.5 bg-slate-50 border rounded">
                    <span>{album.title}</span>
                    <button
                      type="button"
                      onClick={() => {
                        void runAction(() => deleteAlbum(album.id), "Album deleted.");
                      }}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(currentUser.role === "super_admin" || currentUser.role === "media_admin" || currentUser.role === "pastor") && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
              Today&apos;s Hymn Editor
            </h3>
            <form onSubmit={handleUpdateTodaysHymn} className="space-y-3">
              <input
                type="text"
                placeholder="Hymn title"
                value={hymnTitle}
                onChange={(event) => setHymnTitle(event.target.value)}
                className="w-full text-sm p-2 border rounded-xl"
                required
              />
              <input
                type="text"
                placeholder="Hymn number or theme (optional)"
                value={hymnReference}
                onChange={(event) => setHymnReference(event.target.value)}
                className="w-full text-sm p-2 border rounded-xl"
              />
              <textarea
                placeholder="Short summary for the homepage button"
                value={hymnSummary}
                onChange={(event) => setHymnSummary(event.target.value)}
                className="w-full text-sm p-2 border rounded-xl h-20 resize-none"
              />
              <textarea
                placeholder="Write the hymn text, reflection, or full writeup here..."
                value={hymnContent}
                onChange={(event) => setHymnContent(event.target.value)}
                className="w-full text-sm p-2 border rounded-xl h-40 resize-none"
                required
              />
              <button
                type="submit"
                disabled={isSaving}
                className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl"
              >
                <FileText className="w-4 h-4" /> Save Today&apos;s Hymn
              </button>
              <p className="text-xs text-slate-400">
                This homepage feature can be edited by pastor, media admin, and super admin accounts.
              </p>
            </form>
          </div>
        )}

        {(currentUser.role === "super_admin" || currentUser.role === "pastor") && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:col-span-2">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
              Pastor&apos;s Ministry Post (Daily Messages & Devotionals)
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleAddPastorPost} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Post Format</label>
                  <select
                    value={pType}
                    onChange={(event) => setPType(event.target.value as typeof pType)}
                    className="w-full p-2 border rounded-xl text-sm"
                  >
                    <option value="quote">Inspirational Quote</option>
                    <option value="verse">Verse of the Day</option>
                    <option value="message">Weekly Message</option>
                    <option value="teaching">Biblical Teaching Notes</option>
                    <option value="video">Video Resource</option>
                    <option value="instagram_video">Instagram Reel / Video</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Title or Topic"
                  value={pTitle}
                  onChange={(event) => setPTitle(event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl"
                  required
                />
                <textarea
                  placeholder={pType === "instagram_video" ? "Optional caption or note for this Instagram video..." : "Share your spiritual insights here..."}
                  value={pContent}
                  onChange={(event) => setPContent(event.target.value)}
                  className="w-full text-sm p-2 border rounded-xl h-28 resize-none"
                  required={pType !== "instagram_video"}
                />
                {pType === "verse" && (
                  <input
                    type="text"
                    placeholder="Reference (e.g. Hebrews 11:1 KJV)"
                    value={pRef}
                    onChange={(event) => setPRef(event.target.value)}
                    className="w-full text-sm p-2 border rounded-xl"
                  />
                )}
                {pType === "video" && (
                  <input
                    type="text"
                    placeholder="Resource URL"
                    value={pUrl}
                    onChange={(event) => setPUrl(event.target.value)}
                    className="w-full text-sm p-2 border rounded-xl"
                  />
                )}
                {pType === "instagram_video" && (
                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="Paste Instagram reel or post link"
                      value={pUrl}
                      onChange={(event) => setPUrl(event.target.value)}
                      className="w-full text-sm p-2 border rounded-xl"
                      required
                    />
                    <p className="text-xs text-slate-400">
                      Paste the normal Instagram reel or post URL. The app will convert it into an embedded pastor video automatically.
                    </p>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" /> Publish Spiritual Update
                </button>
              </form>

              <div className="space-y-3 max-h-80 overflow-y-auto">
                <h4 className="text-xs font-bold text-slate-400 uppercase border-b pb-1 tracking-wider">Pastor Posts Archive</h4>
                {pastorPosts.map((post) => (
                  <div key={post.id} className="p-3 bg-amber-50/50 border border-amber-200 rounded-xl relative">
                    <span className="text-[10px] bg-amber-200 text-amber-800 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                      {post.type.replace("_", " ")}
                    </span>
                    <h5 className="font-bold text-slate-800 text-sm mt-1">{post.title}</h5>
                    {post.content ? <p className="text-xs text-slate-600 italic mt-1 font-medium">&quot;{post.content}&quot;</p> : null}
                    {post.reference && <span className="block text-amber-800 text-xs mt-1 font-bold">— {post.reference}</span>}
                    <button
                      type="button"
                      onClick={() => {
                        void runAction(() => deletePastorPost(post.id), "Pastor post deleted.");
                      }}
                      className="absolute right-3 top-3 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(currentUser.role === "super_admin" || currentUser.role === "pastor") && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:col-span-3">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2 text-sm uppercase tracking-wider text-slate-500">
              Prayer Requests & Testimonies
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                <h4 className="text-xs font-bold text-slate-500 uppercase">Submitted Prayer Requests</h4>
                {prayerRequests.length === 0 && (
                  <p className="text-xs text-slate-400 bg-slate-50 border rounded-lg px-3 py-4">No prayer requests have been submitted yet.</p>
                )}
                {prayerRequests.map((prayer) => (
                  <div key={prayer.id} className="p-3 border rounded-lg bg-slate-50 text-xs space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="font-bold text-slate-800">{prayer.name}</span>
                        <span className="block text-slate-400">{prayer.date}</span>
                      </div>
                      <span
                        className={`px-2 py-1 rounded font-bold text-[10px] ${
                          prayer.isPrivate ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {prayer.isPrivate ? "Private" : "Shareable"}
                      </span>
                    </div>
                    {prayer.email && <p className="text-slate-500">{prayer.email}</p>}
                    <p className="text-slate-700 leading-relaxed">{prayer.request}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                <h4 className="text-xs font-bold text-slate-500 uppercase">Submitted Testimonies</h4>
                {testimonies.map((testimony) => (
                  <div key={testimony.id} className="p-3 border rounded-lg bg-slate-50 flex justify-between items-start gap-3 text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{testimony.name}</span>
                      <span className="block text-slate-400">{testimony.date}</span>
                      <p className="text-slate-600 mt-1 italic">&quot;{testimony.content}&quot;</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void runAction(() => toggleTestimonyApproval(testimony.id), "Testimony status updated.");
                      }}
                      className={`px-2 py-1 rounded font-bold text-[10px] ${
                        testimony.approved ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {testimony.approved ? "Approved" : "Pending"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
