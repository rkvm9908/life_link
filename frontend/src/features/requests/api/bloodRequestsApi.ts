import { apiClient } from "../../../api/client";

import type {
  BloodRequest,
  CreateRequestPayload,
  HospitalOption,
  PaginatedResponse,
  RequestFilters,
} from "../types/bloodRequests";

export const bloodRequestsApi = {
  async getRequests(
    filters: RequestFilters,
  ): Promise<PaginatedResponse<BloodRequest>> {
    const params: Record<string, string | number> = {
      page: filters.page,
    };

    if (filters.status) params.status = filters.status;
    if (filters.blood_group) {
      params.blood_group = filters.blood_group;
    }
    if (filters.urgency) params.urgency = filters.urgency;

    const response = await apiClient.get<
      PaginatedResponse<BloodRequest>
    >("/blood-requests/", { params });

    return response.data;
  },

  async getHospitals(): Promise<PaginatedResponse<HospitalOption>> {
    const response = await apiClient.get<
      PaginatedResponse<HospitalOption>
    >("/hospitals/directory/");

    return response.data;
  },

  async createRequest(
    payload: CreateRequestPayload,
  ): Promise<BloodRequest> {
    const response = await apiClient.post<BloodRequest>(
      "/blood-requests/",
      payload,
    );

    return response.data;
  },

  async approveRequest(id: number): Promise<BloodRequest> {
    const response = await apiClient.post<BloodRequest>(
      `/blood-requests/${id}/approve/`,
    );

    return response.data;
  },

  async rejectRequest(
    id: number,
    reason: string,
  ): Promise<BloodRequest> {
    const response = await apiClient.post<BloodRequest>(
      `/blood-requests/${id}/reject/`,
      { reason },
    );

    return response.data;
  },

  async fulfilRequest(id: number): Promise<BloodRequest> {
    const response = await apiClient.post<BloodRequest>(
      `/blood-requests/${id}/fulfil/`,
    );

    return response.data;
  },

  async cancelRequest(id: number): Promise<BloodRequest> {
    const response = await apiClient.post<BloodRequest>(
      `/blood-requests/${id}/cancel/`,
    );

    return response.data;
  },
};