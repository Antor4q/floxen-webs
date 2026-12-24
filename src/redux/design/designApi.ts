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
  prompt?: string; // public response-e ashbe na, admin-e ashbe
  tags: string[];
  technologies: string[];
  isFree: boolean;
  views?: number;
  status: DesignStatus;
  createdAt: string;
}

export interface IMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface IDesignStats {
  total: number;
  PUBLISHED: number;
  DRAFT: number;
  ARCHIVED: number;
  totalViews: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: IMeta;
}

/* Admin list */
export interface IDesignQueryParams {
  searchTerm?: string;
  category?: DesignCategory | "";
  status?: DesignStatus | "";
  isFree?: "true" | "false" | "";
  sort?: string; // "-createdAt" | "createdAt" | "title" | "-title"
  page?: number;
  limit?: number;
}

/* Public list: sort holo "popular" | "recent" */
export interface IPublicDesignParams {
  searchTerm?: string;
  category?: DesignCategory | "";
  isFree?: "true" | "false" | "";
  sort?: string;
  page?: number;
  limit?: number;
}

/* empty / undefined value gula bad dewa, jate backend e faltu key na jay */
const clean = (params: object) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== undefined && v !== null
    )
  );

export const designApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ---------- Admin ---------- */
    createDesign: builder.mutation<ApiResponse<IDesign>, FormData>({
      query: (body) => ({
        url: "/design/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Design"],
    }),

    updateDesign: builder.mutation<ApiResponse<IDesign>,{ id: string; body: FormData }>({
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
      invalidatesTags: ["Design"],
    }),

    getAllAdminDesigns: builder.query<ApiResponse<IDesign[]>,IDesignQueryParams | void>({
      query: (params) => ({
        url: "/design/admin/all-design",
        method: "GET",
        params: clean(params ?? {}),
      }),
      providesTags: ["Design"],
    }),

    getDesignStats: builder.query<ApiResponse<IDesignStats>, void>({
      query: () => "/design/admin/stats",
      providesTags: ["Design"],
    }),

    /* ---------- Public (infinite scroll) ---------- */
    getPublicDesigns: builder.query<ApiResponse<IDesign[]>,IPublicDesignParams>({
      query: (params) => ({
        url: "/design/all-designs",
        method: "GET",
        params: clean(params),
      }),

      // page chhara baki arg same hole ek-i cache entry, jate page bartei data jog hoy
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { page, ...rest } = queryArgs;
        return `${endpointName}-${JSON.stringify(rest)}`;
      },

      merge: (current, incoming, { arg }) => {
        if ((arg.page ?? 1) === 1) {
          current.data = incoming.data;
        } else {
          // duplicate ei rokhe: notun design add hole ager page-er item shift hoy
          const ids = new Set(current.data.map((d) => d._id));
          current.data.push(...incoming.data.filter((d) => !ids.has(d._id)));
        }
        current.meta = incoming.meta;
      },

      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page,

      // component unmount hole cache muche jabe, tai filter bodlale purono page dekhabe na
      keepUnusedDataFor: 0,

      providesTags: ["Design"],
    }),
  }),
});

export const {
  useCreateDesignMutation,
  useUpdateDesignMutation,
  useDeleteDesignMutation,
  useGetAllAdminDesignsQuery,
  useGetDesignStatsQuery,
  useGetPublicDesignsQuery,
} = designApi;