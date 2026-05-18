import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSeedState, loadDefaultContent } from "./seedData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultDataFile = path.join(__dirname, "data", "church-data.json");
const defaultTodaysHymn = {
  title: "Great Is Thy Faithfulness",
  summary: "A steady song of gratitude that reminds the church God stays constant through every season.",
  reference: "Morning Hymn Reflection",
  content:
    "Today's hymn invites us to begin with gratitude and trust. As we sing about God's faithfulness, we remember that His mercy is not occasional, it is fresh every morning.\n\nUse this hymn as a personal prayer today: thank God for yesterday's help, ask for strength for today's assignments, and rest in His promise for tomorrow.\n\nAs you worship, let each line draw your heart back to the truth that God's love is dependable, His presence is near, and His grace is enough for every step.",
  updatedAt: "2026-03-12",
  updatedBy: "Pastor John",
};

export const dataFile = path.resolve(process.env.CHURCH_DATA_FILE ?? defaultDataFile);

let writeQueue = Promise.resolve();

const cloneData = (value) => JSON.parse(JSON.stringify(value));

const mergeStateWithDefaults = (state, defaultContent) => ({
  ...defaultContent,
  ...state,
  serviceSchedule: state.serviceSchedule ?? defaultContent.serviceSchedule,
  livestream: {
    ...defaultContent.livestream,
    ...(state.livestream ?? {}),
  },
  branding: {
    ...defaultContent.branding,
    ...(state.branding ?? {}),
  },
  theme: {
    ...defaultContent.theme,
    ...(state.theme ?? {}),
  },
  todaysHymn: {
    ...defaultContent.todaysHymn,
    ...(state.todaysHymn ?? {}),
  },
  prayerRequests: state.prayerRequests ?? [],
  testimonies: state.testimonies ?? defaultContent.testimonies,
  users: state.users ?? [],
});

export const sanitizeUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

export const getPublicState = (state) => ({
  announcements: cloneData(state.announcements),
  serviceSchedule: cloneData(state.serviceSchedule),
  pastorPosts: cloneData(state.pastorPosts),
  albums: cloneData(state.albums),
  sermons: cloneData(state.sermons),
  livestream: cloneData(state.livestream),
  branding: cloneData(state.branding),
  theme: cloneData(state.theme),
  todaysHymn: cloneData(state.todaysHymn ?? defaultTodaysHymn),
  prayerRequests: state.prayerRequests
    .filter((request) => !request.isPrivate)
    .map((request) => cloneData(request)),
  testimonies: state.testimonies.filter((testimony) => testimony.approved).map((testimony) => cloneData(testimony)),
});

export const getAdminStateForUser = (state, role) => {
  const baseState = {
    ...getPublicState(state),
    users: [],
    prayerRequests: [],
  };

  if (role === "super_admin") {
    return {
      ...baseState,
      users: state.users.map(sanitizeUser),
      prayerRequests: cloneData(state.prayerRequests),
      testimonies: cloneData(state.testimonies),
    };
  }

  if (role === "pastor") {
    return {
      ...baseState,
      prayerRequests: cloneData(state.prayerRequests),
      testimonies: cloneData(state.testimonies),
    };
  }

  return baseState;
};

const ensureDataFile = async () => {
  try {
    await fs.access(dataFile);
  } catch {
    const seedState = await createSeedState();
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(seedState, null, 2));
  }
};

export const readState = async () => {
  await ensureDataFile();
  const rawState = await fs.readFile(dataFile, "utf8");
  const parsedState = JSON.parse(rawState);
  const defaultContent = await loadDefaultContent();
  return mergeStateWithDefaults(parsedState, defaultContent);
};

export const writeState = async (state) => {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  writeQueue = writeQueue.then(() => fs.writeFile(dataFile, JSON.stringify(state, null, 2)));
  await writeQueue;
  return state;
};

export const mutateState = async (mutator) => {
  const currentState = await readState();
  const nextState = (await mutator(cloneData(currentState))) ?? currentState;
  return writeState(nextState);
};

export const createId = (prefix = "") => {
  const nextId = crypto.randomUUID();
  return prefix ? `${prefix}-${nextId}` : nextId;
};
