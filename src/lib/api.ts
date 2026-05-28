import { AdCampaign, AIHookResponse, Creator, VideoSample } from "../types";
import { supabase } from "./supabase";

type VideoRow = {
  id: string;
  title: string;
  category: string | null;
  thumbnail: string;
  retention3s: number | null;
  metadata: {
    videoUrl?: string;
    data?: VideoSample["data"];
  } | null;
};

type CreatorRow = Omit<Creator, "id"> & {
  id: string;
};

type AdRow = Omit<AdCampaign, "id"> & {
  id: string;
  budget?: string;
};

type DiagnosisResponse = {
  grade: "success" | "good" | "warning" | "danger";
  label: string;
  guide: string;
  insight?: string;
  strategy?: string;
};

const assertNoError = (error: unknown, message: string) => {
  if (error) {
    console.error(message, error);
    throw new Error(message);
  }
};

export async function getRandomVideo(): Promise<VideoSample> {
  const { data, error } = await supabase.from("videos").select("*");
  assertNoError(error, "Failed to load videos");

  const videos = (data ?? []) as VideoRow[];
  if (videos.length === 0) {
    throw new Error("No videos found");
  }

  const video = videos[Math.floor(Math.random() * videos.length)];

  return {
    id: video.id,
    title: video.title,
    thumbnail: video.thumbnail,
    data: video.metadata?.data ?? [],
  };
}

export async function diagnoseVideo(input: {
  retention3s: number;
  title: string;
  category?: string;
}): Promise<DiagnosisResponse> {
  const { data, error } = await supabase.functions.invoke("diagnose", {
    body: input,
  });

  assertNoError(error, "Diagnosis failed");
  return data as DiagnosisResponse;
}

export async function generateHooks(input: {
  genre: string;
  keyword: string;
}): Promise<AIHookResponse> {
  const { data, error } = await supabase.functions.invoke("generate-hooks", {
    body: input,
  });

  assertNoError(error, "Hook generation failed");
  return data as AIHookResponse;
}

export async function getDashboardData(): Promise<{
  creators: Creator[];
  ads: AdCampaign[];
}> {
  const [{ data: creatorsData, error: creatorsError }, { data: adsData, error: adsError }] =
    await Promise.all([
      supabase.from("creators").select("*").order("id"),
      supabase.from("ads").select("*").order("id"),
    ]);

  assertNoError(creatorsError, "Failed to load creators");
  assertNoError(adsError, "Failed to load ads");

  return {
    creators: ((creatorsData ?? []) as CreatorRow[]).map((creator) => ({
      ...creator,
      id: Number(creator.id),
    })),
    ads: (adsData ?? []) as AdCampaign[],
  };
}

export function matchAdsForCreator(creator: Creator, ads: AdCampaign[]) {
  return {
    matchedAds: ads.filter((ad) => ad.minRetention <= creator.retention),
    unmatchedAds: ads.filter((ad) => ad.minRetention > creator.retention),
  };
}
