// ── GitHub API Type Definitions ──────────────────────────────────────────────

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  watchers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics: string[];
  size: number;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  fork: boolean;
  archived: boolean;
  private: boolean;
  has_issues: boolean;
  default_branch: string;
  license: { name: string } | null;
}

export interface GitHubEvent {
  id: string;
  type: string;
  actor: { login: string; avatar_url: string };
  repo: { name: string };
  payload: {
    commits?: Array<{ sha: string; message: string }>;
    action?: string;
    ref?: string;
    ref_type?: string;
    size?: number;
  };
  created_at: string;
  public: boolean;
}

// ── Derived / App-level types ──────────────────────────────────────────────

export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface DayActivity {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface RepoWithScore extends GitHubRepo {
  impactScore: number;
  complexityLabel: "Low" | "Medium" | "High" | "Critical";
  techStack: string[];
}

export interface WeeklyCommitData {
  week: string;
  commits: number;
  reviews: number;
}

export interface DeveloperProfile {
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  languages: LanguageStat[];
  heatmapData: DayActivity[];
  weeklyData: WeeklyCommitData[];
  totalCommits: number;
  commitStreak: number;
  percentile: number;
  worldRank: number;
  tier: "S+" | "S" | "A+" | "A" | "B" | "C";
}

export type ViewId =
  | "dashboard"
  | "ranking"
  | "repositories"
  | "commits"
  | "insights"
  | "compare";
