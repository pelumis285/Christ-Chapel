import React, { createContext, useContext, useEffect, useState } from "react";
import { createDefaultChurchAdminData, defaultChurchPublicData } from "../defaultChurchState";
import {
  type Announcement,
  type ChurchAdminData,
  type ChurchPublicData,
  type LivestreamConfig,
  type PastorPost,
  type PhotoAlbum,
  type PrayerRequest,
  type Role,
  type Sermon,
  type ServiceScheduleItem,
  type SiteBranding,
  type SiteTheme,
  type Testimony,
  type TodaysHymn,
  type User,
} from "../types";

interface ChurchContextType {
  currentUser: User | null;
  users: User[];
  announcements: Announcement[];
  serviceSchedule: ServiceScheduleItem[];
  pastorPosts: PastorPost[];
  albums: PhotoAlbum[];
  sermons: Sermon[];
  livestream: LivestreamConfig;
  branding: SiteBranding;
  theme: SiteTheme;
  todaysHymn: TodaysHymn;
  prayerRequests: PrayerRequest[];
  testimonies: Testimony[];
  isBootstrapping: boolean;
  isSaving: boolean;
  apiUnavailable: boolean;
  error: string | null;
  clearError: () => void;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  uploadImageAsset: (file: File) => Promise<string>;
  addAdmin: (name: string, username: string, role: Role, password: string) => Promise<void>;
  updateAdmin: (id: string, payload: { name: string; username: string; role: Role; password?: string }) => Promise<void>;
  deleteAdmin: (id: string) => Promise<void>;
  addAnnouncement: (title: string, content: string, author: string, imageUrl?: string) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  updateServiceSchedule: (items: ServiceScheduleItem[]) => Promise<void>;
  addPastorPost: (post: Omit<PastorPost, "id" | "date">) => Promise<void>;
  deletePastorPost: (id: string) => Promise<void>;
  addAlbum: (title: string, description: string, photos: string[]) => Promise<void>;
  deleteAlbum: (id: string) => Promise<void>;
  updateLivestream: (isLive: boolean, videoUrl: string) => Promise<void>;
  updateBranding: (branding: SiteBranding) => Promise<void>;
  updateTheme: (theme: SiteTheme) => Promise<void>;
  updateTodaysHymn: (hymn: Pick<TodaysHymn, "title" | "summary" | "reference" | "content">) => Promise<void>;
  addSermon: (sermon: Omit<Sermon, "id" | "date">) => Promise<void>;
  deleteSermon: (id: string) => Promise<void>;
  submitPrayerRequest: (name: string, email: string, request: string, isPrivate: boolean) => Promise<void>;
  submitTestimony: (name: string, content: string) => Promise<void>;
  toggleTestimonyApproval: (id: string) => Promise<void>;
}

interface PublicDataResponse {
  data: ChurchPublicData;
}

interface AdminDataResponse {
  data: ChurchAdminData;
}

interface LoginResponse extends AdminDataResponse {
  token: string;
  user: User;
}

const ChurchContext = createContext<ChurchContextType | undefined>(undefined);

const CURRENT_USER_STORAGE_KEY = "cc_current_user";
const AUTH_TOKEN_STORAGE_KEY = "cc_auth_token";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const parseStoredUser = (): User | null => {
  const rawUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser) as User;
  } catch {
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    return null;
  }
};

const parseStoredToken = () => localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

const persistSession = (token: string, user: User) => {
  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
};

const clearPersistedSession = () => {
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
};

const buildRequestHeaders = (init: RequestInit, token?: string) => {
  const headers = new Headers(init.headers);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
};

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Unable to read the selected image file."));
    };
    reader.onerror = () => reject(new Error("Unable to read the selected image file."));
    reader.readAsDataURL(file);
  });

const readResponseBody = async (response: Response) => {
  const rawBody = await response.text();
  if (!rawBody) return null;

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    return rawBody;
  }
};

const getApiErrorMessage = (body: unknown, status: number) => {
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
    return body.error;
  }

  if (status === 413) {
    return "The selected image is too large for the current server upload limit. Increase the church nginx upload size or choose a smaller image.";
  }

  return `Request failed with status ${status}.`;
};

const apiRequest = async <T,>(path: string, init: RequestInit = {}, token?: string): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildRequestHeaders(init, token),
  });

  const body = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiError(response.status, getApiErrorMessage(body, response.status));
  }

  return body as T;
};

const createAdminStateFromPublic = (data: ChurchPublicData): ChurchAdminData => ({
  ...createDefaultChurchAdminData(),
  ...data,
});

export const ChurchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => parseStoredUser());
  const [authToken, setAuthToken] = useState<string | null>(() => parseStoredToken());
  const [churchState, setChurchState] = useState<ChurchAdminData>(() => createDefaultChurchAdminData());
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  const applyPublicState = (data: ChurchPublicData) => {
    setChurchState(createAdminStateFromPublic(data));
  };

  const applyAdminState = (data: ChurchAdminData) => {
    setChurchState({
      ...createDefaultChurchAdminData(),
      ...data,
    });
  };

  const loadPublicState = async (preserveError = false) => {
    try {
      const response = await apiRequest<PublicDataResponse>("/api/content");
      applyPublicState(response.data);
      setApiUnavailable(false);

      if (!preserveError) {
        setError(null);
      }
    } catch {
      applyPublicState(defaultChurchPublicData);
      setApiUnavailable(true);

      if (!preserveError) {
        setError(null);
      }
    }
  };

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      setIsBootstrapping(true);

      if (!authToken) {
        await loadPublicState();
        if (!cancelled) {
          setIsBootstrapping(false);
        }
        return;
      }

      try {
        const response = await apiRequest<LoginResponse>("/api/auth/session", {}, authToken);

        if (!cancelled) {
          setCurrentUser(response.user);
          applyAdminState(response.data);
          setApiUnavailable(false);
          setError(null);
        }
      } catch (caughtError) {
        clearPersistedSession();

        if (!cancelled) {
          setCurrentUser(null);
          setAuthToken(null);
        }

        await loadPublicState(caughtError instanceof ApiError && caughtError.status >= 500);

        if (!cancelled && caughtError instanceof ApiError && caughtError.status >= 500) {
          setError("The admin backend could not be reached. Public content is showing fallback data for now.");
        }
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [authToken]);

  const runAdminMutation = async (path: string, init: RequestInit) => {
    if (!authToken) {
      throw new ApiError(401, "Please sign in again to continue.");
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await apiRequest<AdminDataResponse>(path, init, authToken);
      applyAdminState(response.data);
      setApiUnavailable(false);
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
      } else {
        setError("Something went wrong while saving your changes.");
      }
      throw caughtError;
    } finally {
      setIsSaving(false);
    }
  };

  const runPublicMutation = async (path: string, body: Record<string, unknown>) => {
    setIsSaving(true);
    setError(null);

    try {
      await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(body),
      });
      await loadPublicState(true);
      setApiUnavailable(false);
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
      } else {
        setError("Something went wrong while sending your request.");
      }
      throw caughtError;
    } finally {
      setIsSaving(false);
    }
  };

  const login = async (username: string, password: string) => {
    setIsSaving(true);
    setError(null);

    try {
      const response = await apiRequest<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });

      persistSession(response.token, response.user);
      setAuthToken(response.token);
      setCurrentUser(response.user);
      applyAdminState(response.data);
      setApiUnavailable(false);
      return true;
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
      } else {
        setError("Unable to sign in right now.");
      }
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const logout = () => {
    clearPersistedSession();
    setCurrentUser(null);
    setAuthToken(null);
    setChurchState(createDefaultChurchAdminData());
    void loadPublicState();
  };

  const uploadImageAsset = async (file: File) => {
    if (!authToken) {
      throw new ApiError(401, "Please sign in again to continue.");
    }

    setIsSaving(true);
    setError(null);

    try {
      const dataUrl = await fileToDataUrl(file);
      const response = await apiRequest<{ url: string }>(
        "/api/admin/uploads/images",
        {
          method: "POST",
          body: JSON.stringify({
            filename: file.name,
            dataUrl,
          }),
        },
        authToken,
      );

      setApiUnavailable(false);
      return response.url;
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
      } else if (caughtError instanceof Error) {
        setError(caughtError.message);
      } else {
        setError("Unable to upload the selected image.");
      }
      throw caughtError;
    } finally {
      setIsSaving(false);
    }
  };

  const addAdmin = async (name: string, username: string, role: Role, password: string) => {
    await runAdminMutation("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({ name, username, role, password }),
    });
  };

  const deleteAdmin = async (id: string) => {
    await runAdminMutation(`/api/admin/users/${id}`, {
      method: "DELETE",
    });
  };

  const updateAdmin = async (id: string, payload: { name: string; username: string; role: Role; password?: string }) => {
    await runAdminMutation(`/api/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  };

  const addAnnouncement = async (title: string, content: string, author: string, imageUrl?: string) => {
    await runAdminMutation("/api/admin/announcements", {
      method: "POST",
      body: JSON.stringify({ title, content, author, imageUrl }),
    });
  };

  const deleteAnnouncement = async (id: string) => {
    await runAdminMutation(`/api/admin/announcements/${id}`, {
      method: "DELETE",
    });
  };

  const updateServiceSchedule = async (items: ServiceScheduleItem[]) => {
    await runAdminMutation("/api/admin/service-schedule", {
      method: "PUT",
      body: JSON.stringify({ items }),
    });
  };

  const addPastorPost = async (post: Omit<PastorPost, "id" | "date">) => {
    await runAdminMutation("/api/admin/pastor-posts", {
      method: "POST",
      body: JSON.stringify(post),
    });
  };

  const deletePastorPost = async (id: string) => {
    await runAdminMutation(`/api/admin/pastor-posts/${id}`, {
      method: "DELETE",
    });
  };

  const addAlbum = async (title: string, description: string, photos: string[]) => {
    await runAdminMutation("/api/admin/albums", {
      method: "POST",
      body: JSON.stringify({ title, description, photos }),
    });
  };

  const deleteAlbum = async (id: string) => {
    await runAdminMutation(`/api/admin/albums/${id}`, {
      method: "DELETE",
    });
  };

  const updateLivestream = async (isLive: boolean, videoUrl: string) => {
    await runAdminMutation("/api/admin/livestream", {
      method: "PUT",
      body: JSON.stringify({ isLive, videoUrl }),
    });
  };

  const updateBranding = async (branding: SiteBranding) => {
    await runAdminMutation("/api/admin/site-branding", {
      method: "PUT",
      body: JSON.stringify(branding),
    });
  };

  const updateTheme = async (theme: SiteTheme) => {
    await runAdminMutation("/api/admin/site-theme", {
      method: "PUT",
      body: JSON.stringify(theme),
    });
  };

  const updateTodaysHymn = async (hymn: Pick<TodaysHymn, "title" | "summary" | "reference" | "content">) => {
    await runAdminMutation("/api/admin/todays-hymn", {
      method: "PUT",
      body: JSON.stringify(hymn),
    });
  };

  const addSermon = async (sermon: Omit<Sermon, "id" | "date">) => {
    await runAdminMutation("/api/admin/sermons", {
      method: "POST",
      body: JSON.stringify(sermon),
    });
  };

  const deleteSermon = async (id: string) => {
    await runAdminMutation(`/api/admin/sermons/${id}`, {
      method: "DELETE",
    });
  };

  const submitPrayerRequest = async (name: string, email: string, request: string, isPrivate: boolean) => {
    await runPublicMutation("/api/public/prayer-requests", {
      name,
      email,
      request,
      isPrivate,
    });
  };

  const submitTestimony = async (name: string, content: string) => {
    await runPublicMutation("/api/public/testimonies", {
      name,
      content,
    });
  };

  const toggleTestimonyApproval = async (id: string) => {
    await runAdminMutation(`/api/admin/testimonies/${id}/toggle-approval`, {
      method: "PATCH",
    });
  };

  return (
    <ChurchContext.Provider
      value={{
        currentUser,
        users: churchState.users,
        announcements: churchState.announcements,
        serviceSchedule: churchState.serviceSchedule,
        pastorPosts: churchState.pastorPosts,
        albums: churchState.albums,
        sermons: churchState.sermons,
        livestream: churchState.livestream,
        branding: churchState.branding,
        theme: churchState.theme,
        todaysHymn: churchState.todaysHymn,
        prayerRequests: churchState.prayerRequests,
        testimonies: churchState.testimonies,
        isBootstrapping,
        isSaving,
        apiUnavailable,
        error,
        clearError,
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
        deleteSermon,
        submitPrayerRequest,
        submitTestimony,
        toggleTestimonyApproval,
      }}
    >
      {children}
    </ChurchContext.Provider>
  );
};

export const useChurch = () => {
  const context = useContext(ChurchContext);

  if (!context) {
    throw new Error("useChurch must be used within a ChurchProvider");
  }

  return context;
};
