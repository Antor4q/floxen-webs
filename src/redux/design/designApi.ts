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

export interface IDesignStats {
  total: number;
  PUBLISHED: number;
  DRAFT: number;
  ARCHIVED: number;
  totalViews: number;
}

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
  prompt?: string;
}

export interface IMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: IMeta;
}

export interface IDesignQueryParams {
  searchTerm?: string;
  category?: DesignCategory | "";
  status?: DesignStatus | "";
  isFree?: "true" | "false" | "";
  sort?: string; // "-createdAt" | "createdAt" | "title" | "-title"
  page?: number;
  limit?: number;
}

export const designApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createDesign: builder.mutation<ApiResponse<IDesign>, FormData>({
      query: (body) => ({
        url: "/design/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Design"],
    }),

    getAllAdminDesigns: builder.query<
      ApiResponse<IDesign[]>,
      IDesignQueryParams | void
    >({
      query: (params) => {
        // empty / undefined value gula bad dewa, jate backend filter() e faltu key na jay
        const cleaned = Object.fromEntries(
          Object.entries(params ?? {}).filter(
            ([, v]) => v !== "" && v !== undefined && v !== null
          )
        );

        return {
          url: "/design/admin/all-design",
          method: "GET",
          params: cleaned,
        };
      },
      providesTags: ["Design"],
    }),
    updateDesign: builder.mutation<ApiResponse<IDesign>, { id: string; body: FormData }>({
  query: ({ id, body }) => ({
    url: `/design/update-design/${id}`,
    method: "PATCH", // backend-e PUT hole PUT dio
    body,
  }),
  invalidatesTags: ["Design"],
}),
deleteDesign: builder.mutation<ApiResponse<null>, string>({
  query: (id) => ({
    url: `/design/delete-design/${id}`,
    method: "DELETE",
  }),
  invalidatesTags: ["Design"], // delete hole table nijei refetch korbe
}),

getDesignStats: builder.query<ApiResponse<IDesignStats>, void>({
  query: () => "/design/admin/stats",
  providesTags: ["Design"],
}),

  }),
});

export const { 
  useCreateDesignMutation, 
  useGetAllAdminDesignsQuery, 
  useUpdateDesignMutation ,
  useDeleteDesignMutation,
  useGetDesignStatsQuery
} =
  designApi;