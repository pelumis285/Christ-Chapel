import bcrypt from "bcryptjs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultContentPath = path.join(__dirname, "..", "shared", "defaultContent.json");

const defaultAdminUsers = [
  {
    id: "1",
    username: "superadmin",
    name: "Super Admin",
    role: "super_admin",
    password: "ChangeMeSuperAdmin!",
  },
  {
    id: "2",
    username: "pastorjohn",
    name: "Pastor John",
    role: "pastor",
    password: "ChangeMePastor!",
  },
  {
    id: "3",
    username: "media_team",
    name: "Media Team",
    role: "media_admin",
    password: "ChangeMeMedia!",
  },
  {
    id: "4",
    username: "announcer",
    name: "Announcements",
    role: "announcement_admin",
    password: "ChangeMeAnnouncer!",
  },
];

export const bootstrapCredentials = defaultAdminUsers.map(({ name, role, username, password }) => ({
  name,
  role,
  username,
  password,
}));

export const loadDefaultContent = async () => JSON.parse(await fs.readFile(defaultContentPath, "utf8"));

export const createSeedState = async () => {
  const defaultContent = await loadDefaultContent();

  const users = await Promise.all(
    defaultAdminUsers.map(async ({ password, ...user }) => ({
      ...user,
      passwordHash: await bcrypt.hash(password, 10),
    })),
  );

  return {
    ...defaultContent,
    users,
    prayerRequests: [],
  };
};
