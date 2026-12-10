import { apiClient } from "./client";
import type {
  DonorFilters,
  DonorProfile,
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
};