
import { apiClient } from "../../../api/client";
import type {
  Hospital,
  HospitalListResponse,
  HospitalPayload,
} from "../types/hospitals";

export const hospitalsApi = {
  async getHospitals(): Promise<HospitalListResponse> {
    const response = await apiClient.get<HospitalListResponse>(
      "/hospitals/",
    );
    return response.data;
  },

  async createHospital(payload: HospitalPayload): Promise<Hospital> {
    const response = await apiClient.post<Hospital>(
      "/hospitals/",
      payload,
    );
    return response.data;
  },

  async updateHospital(
    id: number,
    payload: Partial<HospitalPayload>,
  ): Promise<Hospital> {
    const response = await apiClient.patch<Hospital>(
      `/hospitals/${id}/`,
      payload,
    );
    return response.data;
  },
};
