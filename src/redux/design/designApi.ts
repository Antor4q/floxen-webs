import { baseApi } from "../baseApi";


export enum DesignCategory {
  TEMPLATE = "TEMPLATE",
  SCENE_3D = "SCENE_3D",
  SHADER = "SHADER",
  BACKGROUND = "BACKGROUND",
}

export enum DesignStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  ARCHIVED = "ARCHIVED",
}

export const CATEGORY_LABELS: Record<DesignCategory, string> = {
  TEMPLATE: "Template",
  SCENE_3D: "3D Scene",
  SHADER: "Shader",
  BACKGROUND: "Background",
};

export interface IFileAsset {
  url: string;
  key: string;
  size?: number;
}

export interface IDesign {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: DesignCategory;
  thumbnail: IFileAsset;
  previewVideo: IFileAsset;
  tags: string[];
  technologies: string[];
  isFree: boolean;
  status: DesignStatus;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const designApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createDesign: builder.mutation<ApiResponse<IDesign>, FormData>({
      query: (body) => ({
        url: "/design/create", // tomar router prefix onujayi change koro
        method: "POST",
        body, // FormData dile Content-Type header manually set korbe na
      }),
      invalidatesTags: ["Design"],
    }),
  }),
});

export const { useCreateDesignMutation } = designApi;