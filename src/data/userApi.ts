import { apiRequest } from "./api";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export type UserProfileUpdate = Pick<UserProfile, "name" | "email">;

export function fetchMyProfile() {
  return apiRequest<UserProfile>("/users/me");
}

export function updateMyProfile(profile: UserProfileUpdate) {
  return apiRequest<UserProfile>("/users/me", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
}
