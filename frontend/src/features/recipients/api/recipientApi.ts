import { apiClient } from "../../../api/client";
import type {
  RecipientProfile,
  RecipientProfilePayload,
} from "../types/recipient";

export const recipientApi = {
  async getMyProfile(): Promise<RecipientProfile> {
    const response = await apiClient.get<RecipientProfile>(
      "/recipients/me/",
    );
    return response.data;
  },

  async saveMyProfile(
    payload: RecipientProfilePayload,
  ): Promise<RecipientProfile> {
    const response = await apiClient.put<RecipientProfile>(
      "/recipients/me/",
      payload,
    );
    return response.data;
  },
};