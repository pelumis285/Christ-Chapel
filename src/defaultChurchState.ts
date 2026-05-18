import type { ChurchAdminData, ChurchPublicData } from "./types";
import defaultContent from "../shared/defaultContent.json";

const publicContent = defaultContent as ChurchPublicData;

export const defaultChurchPublicData: ChurchPublicData = {
  announcements: [...publicContent.announcements],
  serviceSchedule: [...publicContent.serviceSchedule],
  pastorPosts: [...publicContent.pastorPosts],
  albums: [...publicContent.albums],
  sermons: [...publicContent.sermons],
  livestream: { ...publicContent.livestream },
  branding: { ...publicContent.branding },
  theme: { ...publicContent.theme },
  todaysHymn: { ...publicContent.todaysHymn },
  prayerRequests: [],
  testimonies: [...publicContent.testimonies],
};

export const createDefaultChurchAdminData = (): ChurchAdminData => ({
  ...defaultChurchPublicData,
  users: [],
  prayerRequests: [],
});
