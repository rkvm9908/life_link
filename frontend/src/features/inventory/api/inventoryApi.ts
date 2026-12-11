import { apiClient } from "../../../api/client";

import type {
  BloodUnit,
  BloodUnitStatus,
  CreateBloodUnitPayload,
  InventoryFilters,
  InventoryPageResponse,
  InventoryStock,
} from "../types/bloodInventory";

export const inventoryApi = {
  async getUnits(
    filters: InventoryFilters,
  ): Promise<InventoryPageResponse<BloodUnit>> {
    const params: Record<string, string | number> = {
      page: filters.page,
    };

    if (filters.blood_group) {
      params.blood_group = filters.blood_group;
    }

    if (filters.component) {
      params.component = filters.component;
    }

    if (filters.status) {
      params.status = filters.status;
    }

    if (filters.expires_before) {
      params.expires_before = filters.expires_before;
    }

    if (filters.expires_after) {
      params.expires_after = filters.expires_after;
    }

    const response = await apiClient.get<
      InventoryPageResponse<BloodUnit>
    >("/inventory/units/", { params });

    return response.data;
  },

  async getStock(): Promise<InventoryStock> {
    const response = await apiClient.get<InventoryStock>(
      "/inventory/stock/",
    );

    return response.data;
  },

  async getExpiringUnits(
    days = 7,
  ): Promise<InventoryPageResponse<BloodUnit>> {
    const response = await apiClient.get<
      InventoryPageResponse<BloodUnit>
    >("/inventory/expiring/", {
      params: { days },
    });

    return response.data;
  },

  async createUnit(
    payload: CreateBloodUnitPayload,
  ): Promise<BloodUnit> {
    const response = await apiClient.post<BloodUnit>(
      "/inventory/units/",
      payload,
    );

    return response.data;
  },

  async updateStatus(
    id: number,
    status: BloodUnitStatus,
  ): Promise<{ status: BloodUnitStatus }> {
    const response = await apiClient.patch<{ status: BloodUnitStatus }>(
      `/inventory/units/${id}/`,
      { status },
    );

    return response.data;
  },
};