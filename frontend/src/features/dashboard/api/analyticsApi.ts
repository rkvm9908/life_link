import { apiClient } from "../../../api/client";
import type { DashboardAnalyticsResponse } from "../types/analytics";

export const analyticsApi = {
  async getDashboardAnalytics(): Promise<DashboardAnalyticsResponse> {
    const response = await apiClient.get<DashboardAnalyticsResponse>(
      "/analytics/dashboard/",
    );

    return response.data;
  },
};