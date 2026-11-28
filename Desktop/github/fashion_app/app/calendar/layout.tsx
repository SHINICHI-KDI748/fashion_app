import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "コーデカレンダー",
  description: "採点したコーデをカレンダーで振り返り。日別スコアと月間統計でスタイルの成長を確認。",
};

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
