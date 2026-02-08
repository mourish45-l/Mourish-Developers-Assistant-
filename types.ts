
export interface WebsiteInfo {
  name: string;
  url: string;
  contactEmail: string;
  pricing: string;
  techStack: string;
  publishedDate: string;
  description: string;
  additionalInfo: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface GeminiResponse {
  text: string;
}
