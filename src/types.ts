export interface RetentionData {
  time: number;
  retention: number;
}

export interface VideoSample {
  id: string;
  title: string;
  thumbnail: string;
  data: RetentionData[];
}

export interface Creator {
  id: number;
  name: string;
  subscribers: number;
  category: string;
  retention: number;
  avatar: string;
}

export interface AdCampaign {
  id: string;
  brand: string;
  category: string;
  minRetention: number;
}

export interface AIHookResponse {
  hooks: string[];
  titles: string[];
  hashtags: string[];
}
