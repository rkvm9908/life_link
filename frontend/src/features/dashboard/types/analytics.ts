export interface MonthlyActivity {
  month: string;
  label: string;
  donations: number;
  requests: number;
}

export interface RecentActivity {
  id: string;
  type: "donation" | "request";
  title: string;
  details: string;
  created_at: string;
}

export interface DashboardAnalyticsResponse {
  generated_at: string;
  period_months: number;
  summary: {
    total_donations: number;
    total_requests: number;
  };
  monthly_activity: MonthlyActivity[];
  recent_activity: RecentActivity[];
}