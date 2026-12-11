import { apiClient } from "../../../api/client";
import type {
  DonorFilters,
  DonorProfile,
  DonorProfilePayload,
  PaginatedResponse,
} from "../types/donors";

export const donorsApi = {
  async getDonors(
    filters: DonorFilters,
  ): Promise<PaginatedResponse<DonorProfile>> {
    const params: Record<string, string | number> = {
      page: filters.page,
    };

    if (filters.blood_group) {
      params.blood_group = filters.blood_group;
    }

    if (filters.city.trim()) {
      params.city = filters.city.trim();
    }

    if (filters.is_available) {
      params.is_available = filters.is_available;
    }

    if (filters.eligible) {
      params.eligible = filters.eligible;
    }

    const response = await apiClient.get<
      PaginatedResponse<DonorProfile>
    >("/donors/", { params });

    return response.data;
  },
    async getMyProfile(): Promise<DonorProfile> {
    const response = await apiClient.get<DonorProfile>("/donors/me/");
    return response.data;
  },

  async saveMyProfile(
    payload: DonorProfilePayload,
  ): Promise<DonorProfile> {
    const response = await apiClient.put<DonorProfile>(
      "/donors/me/",
      payload,
    );
    return response.data;
  },
};