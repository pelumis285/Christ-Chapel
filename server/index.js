import bcrypt from "bcryptjs";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createAuthToken, verifyAuthToken } from "./auth.js";
import { bootstrapCredentials } from "./seedData.js";
import { createId, dataFile, getAdminStateForUser, getPublicState, mutateState, readState, sanitizeUser } from "./store.js";

export const app = express();
const port = Number(process.env.CHURCH_API_PORT ?? 3001);
const isDirectRun = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
const uploadsDir = process.env.CHURCH_UPLOADS_DIR
  ? path.resolve(process.env.CHURCH_UPLOADS_DIR)
  : fileURLToPath(new URL("./uploads", import.meta.url));

const roles = new Set(["super_admin", "announcement_admin", "media_admin", "pastor"]);
const pastorPostTypes = new Set(["quote", "verse", "message", "teaching", "video", "instagram_video"]);
const uploadMimeToExtension = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/x-icon": ".ico",
  "image/vnd.microsoft.icon": ".ico",
};

app.use(express.json({ limit: "20mb" }));
app.use("/api/uploads", express.static(uploadsDir, { maxAge: "7d" }));

const sendError = (res, status, message) => {
  res.status(status).json({ error: message });
};

const requireText = (value, fieldName) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${fieldName} is required.`);
  }

  return value.trim();
};

const optionalText = (value) => (typeof value === "string" ? value.trim() : "");

const sanitizeFileStem = (value) => optionalText(value).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

const parseImageDataUrl = (dataUrl) => {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) {
    throw new Error("Please choose a valid image file.");
  }

  const [header, base64Payload] = dataUrl.split(",", 2);
  const mimeType = header.match(/^data:([^;]+);base64$/)?.[1];

  if (!mimeType || !(mimeType in uploadMimeToExtension) || !base64Payload) {
    throw new Error("Only PNG, JPG, WEBP, GIF, SVG, and ICO image uploads are supported.");
  }

  return {
    mimeType,
    extension: uploadMimeToExtension[mimeType],
    buffer: Buffer.from(base64Payload, "base64"),
  };
};

const normalizeInstagramEmbedUrl = (value) => {
  const rawValue = requireText(value, "Instagram link");
  let parsedUrl;

  try {
    parsedUrl = new URL(rawValue);
  } catch {
    throw new Error("Please paste a valid Instagram reel or post link.");
  }

  const host = parsedUrl.hostname.replace(/^www\./, "").toLowerCase();
  if (!["instagram.com", "instagr.am"].includes(host)) {
    throw new Error("Please use a valid Instagram reel or post link.");
  }

  const parts = parsedUrl.pathname.split("/").filter(Boolean);
  const type = parts[0];
  const slug = parts[1];

  if (!type || !slug || !["reel", "p", "tv"].includes(type)) {
    throw new Error("Instagram videos must use a reel or post URL.");
  }

  return `https://www.instagram.com/${type}/${slug}/embed`;
};

const requireRole = (role) => {
  if (!roles.has(role)) {
    throw new Error("Please choose a valid role.");
  }

  return role;
};

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    sendError(res, 401, "Authentication is required.");
    return;
  }

  try {
    const token = authHeader.slice("Bearer ".length).trim();
    const decodedToken = verifyAuthToken(token);
    const state = await readState();
    const user = state.users.find((item) => item.id === decodedToken.sub);

    if (!user) {
      sendError(res, 401, "Your session is no longer valid. Please sign in again.");
      return;
    }

    req.authUser = user;
    next();
  } catch {
    sendError(res, 401, "Your session is invalid or expired. Please sign in again.");
  }
};

const requireAnyRole = (...allowedRoles) => (req, res, next) => {
  if (!req.authUser || !allowedRoles.includes(req.authUser.role)) {
    sendError(res, 403, "You do not have permission to perform this action.");
    return;
  }

  next();
};

const sendAdminState = (res, state, user) => {
  res.json({
    data: getAdminStateForUser(state, user.role),
  });
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/content", async (_req, res) => {
  const state = await readState();
  res.json({ data: getPublicState(state) });
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const username = requireText(req.body?.username, "Username").toLowerCase();
    const password = requireText(req.body?.password, "Password");

    const state = await readState();
    const matchingUsers = state.users.filter((item) => item.username.toLowerCase() === username);

    if (matchingUsers.length === 0) {
      sendError(res, 401, "Invalid username or password.");
      return;
    }

    if (matchingUsers.length > 1) {
      sendError(res, 409, "This username is assigned to multiple roles. Please contact the site developer to resolve the duplicate account.");
      return;
    }

    const [user] = matchingUsers;

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      sendError(res, 401, "Invalid username or password.");
      return;
    }

    res.json({
      token: createAuthToken(user),
      user: sanitizeUser(user),
      data: getAdminStateForUser(state, user.role),
    });
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to sign in.");
  }
});

app.get("/api/auth/session", requireAuth, async (req, res) => {
  const state = await readState();
  res.json({
    token: createAuthToken(req.authUser),
    user: sanitizeUser(req.authUser),
    data: getAdminStateForUser(state, req.authUser.role),
  });
});

app.post("/api/public/prayer-requests", async (req, res) => {
  try {
    const name = requireText(req.body?.name, "Name");
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const request = requireText(req.body?.request, "Prayer request");
    const isPrivate = Boolean(req.body?.isPrivate);

    await mutateState((state) => {
      state.prayerRequests.unshift({
        id: createId("prayer"),
        name,
        email,
        request,
        isPrivate,
        date: new Date().toISOString().split("T")[0],
      });

      return state;
    });

    res.status(201).json({ ok: true });
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to save the prayer request.");
  }
});

app.post("/api/public/testimonies", async (req, res) => {
  try {
    const name = requireText(req.body?.name, "Name");
    const content = requireText(req.body?.content, "Testimony");

    await mutateState((state) => {
      state.testimonies.unshift({
        id: createId("testimony"),
        name,
        content,
        approved: false,
        date: new Date().toISOString().split("T")[0],
      });

      return state;
    });

    res.status(201).json({ ok: true });
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to save the testimony.");
  }
});

app.post("/api/admin/uploads/images", requireAuth, requireAnyRole("super_admin", "media_admin", "announcement_admin"), async (req, res) => {
  try {
    const { extension, buffer } = parseImageDataUrl(req.body?.dataUrl);
    const originalName = sanitizeFileStem(req.body?.filename ?? "upload");
    const finalName = `${originalName || "image"}-${createId("asset")}${extension}`;

    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, finalName), buffer);

    res.status(201).json({
      url: `/api/uploads/${finalName}`,
    });
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to upload the image.");
  }
});

app.post("/api/admin/users", requireAuth, requireAnyRole("super_admin"), async (req, res) => {
  try {
    const name = requireText(req.body?.name, "Name");
    const username = requireText(req.body?.username, "Username").toLowerCase();
    const role = requireRole(req.body?.role);
    const password = requireText(req.body?.password, "Password");

    if (password.length < 8) {
      throw new Error("New admin passwords must be at least 8 characters long.");
    }

    const nextState = await mutateState(async (state) => {
      const duplicate = state.users.some((user) => user.username.toLowerCase() === username);
      if (duplicate) {
        throw new Error("That username is already in use.");
      }

      state.users.push({
        id: createId("user"),
        name,
        username,
        role,
        passwordHash: await bcrypt.hash(password, 10),
      });

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to create the admin user.");
  }
});

app.patch("/api/admin/users/:id", requireAuth, requireAnyRole("super_admin"), async (req, res) => {
  try {
    const name = requireText(req.body?.name, "Name");
    const username = requireText(req.body?.username, "Username").toLowerCase();
    const role = requireRole(req.body?.role);
    const password = optionalText(req.body?.password);

    const nextState = await mutateState(async (state) => {
      const targetUser = state.users.find((user) => user.id === req.params.id);
      if (!targetUser) {
        throw new Error("That admin account could not be found.");
      }

      if (targetUser.id === req.authUser.id) {
        throw new Error("Edit another team account here. Keep your signed-in account unchanged during this session.");
      }

      const duplicate = state.users.some((user) => user.id !== req.params.id && user.username.toLowerCase() === username);
      if (duplicate) {
        throw new Error("That username is already in use.");
      }

      if (targetUser.role === "super_admin" && role !== "super_admin") {
        const superAdminCount = state.users.filter((user) => user.role === "super_admin").length;
        if (superAdminCount <= 1) {
          throw new Error("You must keep at least one super admin account.");
        }
      }

      targetUser.name = name;
      targetUser.username = username;
      targetUser.role = role;

      if (password) {
        if (password.length < 8) {
          throw new Error("New admin passwords must be at least 8 characters long.");
        }

        targetUser.passwordHash = await bcrypt.hash(password, 10);
      }

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update the admin user.");
  }
});

app.delete("/api/admin/users/:id", requireAuth, requireAnyRole("super_admin"), async (req, res) => {
  try {
    const nextState = await mutateState((state) => {
      const targetUser = state.users.find((user) => user.id === req.params.id);
      if (!targetUser) {
        throw new Error("That admin account could not be found.");
      }

      if (targetUser.id === req.authUser.id) {
        throw new Error("You cannot delete the account you are currently signed in with.");
      }

      if (targetUser.role === "super_admin") {
        const superAdminCount = state.users.filter((user) => user.role === "super_admin").length;
        if (superAdminCount <= 1) {
          throw new Error("You must keep at least one super admin account.");
        }
      }

      state.users = state.users.filter((user) => user.id !== req.params.id);
      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to delete the admin user.");
  }
});

app.post("/api/admin/announcements", requireAuth, requireAnyRole("super_admin", "announcement_admin"), async (req, res) => {
  try {
    const title = requireText(req.body?.title, "Title");
    const content = requireText(req.body?.content, "Content");
    const author = requireText(req.body?.author, "Author");
    const imageUrl = optionalText(req.body?.imageUrl);

    const nextState = await mutateState((state) => {
      state.announcements.unshift({
        id: createId("announcement"),
        title,
        content,
        author,
        imageUrl: imageUrl || undefined,
        date: new Date().toISOString().split("T")[0],
      });

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to publish the announcement.");
  }
});

app.delete("/api/admin/announcements/:id", requireAuth, requireAnyRole("super_admin", "announcement_admin"), async (req, res) => {
  const nextState = await mutateState((state) => {
    state.announcements = state.announcements.filter((announcement) => announcement.id !== req.params.id);
    return state;
  });

  sendAdminState(res, nextState, req.authUser);
});

app.put("/api/admin/service-schedule", requireAuth, requireAnyRole("super_admin", "announcement_admin"), async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];

    if (items.length === 0) {
      throw new Error("Please add at least one schedule item.");
    }

    const normalizedItems = items.map((item, index) => ({
      id: typeof item?.id === "string" && item.id.trim() ? item.id.trim() : createId("schedule"),
      title: requireText(item?.title, `Schedule title ${index + 1}`),
      subtitle: optionalText(item?.subtitle) || undefined,
      time: requireText(item?.time, `Schedule time ${index + 1}`),
    }));

    const nextState = await mutateState((state) => {
      state.serviceSchedule = normalizedItems;
      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update the service schedule.");
  }
});

app.post("/api/admin/pastor-posts", requireAuth, requireAnyRole("super_admin", "pastor"), async (req, res) => {
  try {
    const type = req.body?.type;
    const title = requireText(req.body?.title, "Title");
    const content = type === "instagram_video" ? optionalText(req.body?.content) : requireText(req.body?.content, "Content");
    const reference = typeof req.body?.reference === "string" ? req.body.reference.trim() : "";
    const rawUrl = typeof req.body?.url === "string" ? req.body.url.trim() : "";

    if (!pastorPostTypes.has(type)) {
      throw new Error("Please choose a valid pastor post type.");
    }

    const url = type === "instagram_video" ? normalizeInstagramEmbedUrl(rawUrl) : rawUrl || undefined;

    const nextState = await mutateState((state) => {
      state.pastorPosts.unshift({
        id: createId("post"),
        type,
        title,
        content,
        reference: reference || undefined,
        url,
        date: new Date().toISOString().split("T")[0],
      });

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to publish the pastor post.");
  }
});

app.delete("/api/admin/pastor-posts/:id", requireAuth, requireAnyRole("super_admin", "pastor"), async (req, res) => {
  const nextState = await mutateState((state) => {
    state.pastorPosts = state.pastorPosts.filter((post) => post.id !== req.params.id);
    return state;
  });

  sendAdminState(res, nextState, req.authUser);
});

app.post("/api/admin/albums", requireAuth, requireAnyRole("super_admin", "media_admin"), async (req, res) => {
  try {
    const title = requireText(req.body?.title, "Title");
    const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
    const photos = Array.isArray(req.body?.photos)
      ? req.body.photos.filter((photo) => typeof photo === "string" && photo.trim()).map((photo) => photo.trim())
      : [];

    const nextState = await mutateState((state) => {
      state.albums.unshift({
        id: createId("album"),
        title,
        description,
        photos,
        date: new Date().toISOString().split("T")[0],
      });

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to create the album.");
  }
});

app.delete("/api/admin/albums/:id", requireAuth, requireAnyRole("super_admin", "media_admin"), async (req, res) => {
  const nextState = await mutateState((state) => {
    state.albums = state.albums.filter((album) => album.id !== req.params.id);
    return state;
  });

  sendAdminState(res, nextState, req.authUser);
});

app.put("/api/admin/livestream", requireAuth, requireAnyRole("super_admin", "media_admin"), async (req, res) => {
  try {
    const videoUrl = requireText(req.body?.videoUrl, "Video URL");
    const isLive = Boolean(req.body?.isLive);

    const nextState = await mutateState((state) => {
      state.livestream = {
        isLive,
        videoUrl,
      };

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update the livestream.");
  }
});

app.put("/api/admin/site-branding", requireAuth, requireAnyRole("super_admin"), async (req, res) => {
  try {
    const siteName = requireText(req.body?.siteName, "Site name");
    const shortName = requireText(req.body?.shortName, "Short name");
    const browserTitleSuffix = requireText(req.body?.browserTitleSuffix, "Browser title suffix");
    const heroBadge = requireText(req.body?.heroBadge, "Hero badge");
    const heroTitle = requireText(req.body?.heroTitle, "Hero title");
    const heroSubtitle = requireText(req.body?.heroSubtitle, "Hero subtitle");
    const primaryEmail = requireText(req.body?.primaryEmail, "Primary email");
    const primaryPhone = requireText(req.body?.primaryPhone, "Primary phone");
    const addressLine1 = requireText(req.body?.addressLine1, "Address line 1");
    const addressLine2 = requireText(req.body?.addressLine2, "Address line 2");
    const footerText = requireText(req.body?.footerText, "Footer text");
    const footerSubtext = requireText(req.body?.footerSubtext, "Footer subtext");
    const instagramUrl = optionalText(req.body?.instagramUrl);
    const facebookUrl = optionalText(req.body?.facebookUrl);
    const youtubeUrl = optionalText(req.body?.youtubeUrl);
    const logoUrl = optionalText(req.body?.logoUrl);
    const faviconUrl = optionalText(req.body?.faviconUrl);
    const contactMapImageUrl = optionalText(req.body?.contactMapImageUrl);

    const nextState = await mutateState((state) => {
      state.branding = {
        siteName,
        shortName,
        browserTitleSuffix,
        heroBadge,
        heroTitle,
        heroSubtitle,
        primaryEmail,
        primaryPhone,
        addressLine1,
        addressLine2,
        footerText,
        footerSubtext,
        instagramUrl: instagramUrl || "",
        facebookUrl: facebookUrl || "",
        youtubeUrl: youtubeUrl || "",
        logoUrl: logoUrl || "",
        faviconUrl: faviconUrl || "",
        contactMapImageUrl: contactMapImageUrl || "",
      };

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update the site branding.");
  }
});

app.put("/api/admin/site-theme", requireAuth, requireAnyRole("super_admin"), async (req, res) => {
  try {
    const theme = {
      appBackground: requireText(req.body?.appBackground, "App background"),
      navBackground: requireText(req.body?.navBackground, "Navigation background"),
      navText: requireText(req.body?.navText, "Navigation text"),
      navMutedText: requireText(req.body?.navMutedText, "Navigation muted text"),
      navAccent: requireText(req.body?.navAccent, "Navigation accent"),
      navAccentSoft: requireText(req.body?.navAccentSoft, "Navigation accent soft"),
      heroFrom: requireText(req.body?.heroFrom, "Hero color 1"),
      heroVia: requireText(req.body?.heroVia, "Hero color 2"),
      heroTo: requireText(req.body?.heroTo, "Hero color 3"),
      heroText: requireText(req.body?.heroText, "Hero text"),
      primaryButton: requireText(req.body?.primaryButton, "Primary button"),
      primaryButtonText: requireText(req.body?.primaryButtonText, "Primary button text"),
      secondaryButton: requireText(req.body?.secondaryButton, "Secondary button"),
      secondaryButtonText: requireText(req.body?.secondaryButtonText, "Secondary button text"),
      footerBackground: requireText(req.body?.footerBackground, "Footer background"),
      footerText: requireText(req.body?.footerText, "Footer text"),
      footerMutedText: requireText(req.body?.footerMutedText, "Footer muted text"),
    };

    const nextState = await mutateState((state) => {
      state.theme = theme;
      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update the site theme.");
  }
});

app.put("/api/admin/todays-hymn", requireAuth, requireAnyRole("super_admin", "media_admin", "pastor"), async (req, res) => {
  try {
    const title = requireText(req.body?.title, "Hymn title");
    const content = requireText(req.body?.content, "Hymn writeup");
    const summary = typeof req.body?.summary === "string" ? req.body.summary.trim() : "";
    const reference = typeof req.body?.reference === "string" ? req.body.reference.trim() : "";

    const nextState = await mutateState((state) => {
      state.todaysHymn = {
        title,
        content,
        summary: summary || undefined,
        reference: reference || undefined,
        updatedAt: new Date().toISOString().split("T")[0],
        updatedBy: req.authUser.name,
      };

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update today's hymn.");
  }
});

app.post("/api/admin/sermons", requireAuth, requireAnyRole("super_admin", "media_admin"), async (req, res) => {
  try {
    const title = requireText(req.body?.title, "Title");
    const preacher = requireText(req.body?.preacher, "Preacher");
    const videoUrl = requireText(req.body?.videoUrl, "Video URL");
    const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";

    const nextState = await mutateState((state) => {
      state.sermons.unshift({
        id: createId("sermon"),
        title,
        preacher,
        videoUrl,
        description,
        date: new Date().toISOString().split("T")[0],
      });

      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to save the sermon.");
  }
});

app.delete("/api/admin/sermons/:id", requireAuth, requireAnyRole("super_admin", "media_admin"), async (req, res) => {
  const nextState = await mutateState((state) => {
    state.sermons = state.sermons.filter((sermon) => sermon.id !== req.params.id);
    return state;
  });

  sendAdminState(res, nextState, req.authUser);
});

app.patch("/api/admin/testimonies/:id/toggle-approval", requireAuth, requireAnyRole("super_admin", "pastor"), async (req, res) => {
  try {
    const nextState = await mutateState((state) => {
      const testimony = state.testimonies.find((item) => item.id === req.params.id);

      if (!testimony) {
        throw new Error("That testimony could not be found.");
      }

      testimony.approved = !testimony.approved;
      return state;
    });

    sendAdminState(res, nextState, req.authUser);
  } catch (caughtError) {
    sendError(res, 400, caughtError instanceof Error ? caughtError.message : "Unable to update the testimony.");
  }
});

app.use((error, _req, res, _next) => {
  console.error("[church-api] Unhandled error", error);
  sendError(res, 500, "An unexpected server error occurred.");
});

if (isDirectRun) {
  app.listen(port, () => {
    console.log(`[church-api] Listening on http://127.0.0.1:${port}`);
    console.log(`[church-api] Data file: ${dataFile}`);
    console.log("[church-api] Default admin credentials:");
    bootstrapCredentials.forEach((credential) => {
      console.log(`  - ${credential.username} (${credential.role}) / ${credential.password}`);
    });
  });
}
