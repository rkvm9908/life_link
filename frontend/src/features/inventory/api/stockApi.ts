import { apiClient } from "../../../api/client";
import type { PublicStockResponse } from "../types/inventory";

export const stockApi = {
  async getPublicStock(): Promise<PublicStockResponse> {
    const response = await apiClient.get<PublicStockResponse>(
      "/inventory/stock/public/",
    );

    return response.data;
  },
};