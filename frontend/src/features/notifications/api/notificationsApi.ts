import { apiClient } from "../../../api/client";
import type { InventoryAlertsResponse } from "../types/notifications";

export const notificationsApi = {
  async getAlerts(): Promise<InventoryAlertsResponse> {
    const response = await apiClient.get<InventoryAlertsResponse>(
      "/notifications/alerts/",
    );

    return response.data;
  },
};