export interface ScoreCategory {
  name: string;
  score: number;
  comment: string;
  emoji: string;
}

export interface BrandSuggestion {
  name: string;
  priceRange: string;
  reason: string;
  category: string;
}

export interface ItemSuggestion {
  item: string;
  description: string;
  priority: "high" | "medium" | "low";
}

export interface FashionAnalysis {
  overallScore: number;
  overallComment: string;
  styleKeywords: string[];
  categories: ScoreCategory[];
  strengths: string[];
  improvements: string[];
  brandSuggestions: BrandSuggestion[];
  itemSuggestions: ItemSuggestion[];
  viralComment?: string;
  seasonTrend: string;
  colorPalette: string[];
}
