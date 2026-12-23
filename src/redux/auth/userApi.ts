import { IPlan, IsActive, IUser, Role } from "@/src/components/shared/types";
import { baseApi } from "../baseApi";
import { setUser, clearUser } from "./userSlice"; // ⚠️ tomar slice er actual path/naam
import { IMeta } from "../design/designApi";

interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
}

interface UpdateUserPayload {
  name?: string;
  phone?: string;
  address?: string;
  picture?: string;
  isDeleted?: boolean;
  isActive?: IsActive;
  isVerified?: boolean;
  role: Role;
}

interface UpdateUserRequest {
  userId: string;
  data: UpdateUserPayload;
}

interface UserResponse {
  success: boolean;
  message: string;
  data: IUser;
}

export interface IUserQueryParams {
  searchTerm?: string;
  isActive?: IsActive;
  plan?: `${IPlan}`; // "FREE" | "PREMIUM"
  page?: number;
  limit?: number;
}

// UsersResponse-e meta add koro
export interface UsersResponse {
  success: boolean;
  message: string;
  data: IUser[];
  meta: IMeta;
}

interface DeleteUserResponse {
  success: boolean;
  message: string;
}

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
   getAllUsers: builder.query<UsersResponse, IUserQueryParams | void>({
  query: (params) => {
    // faka value bad dao, jate backend-e faltu key na jay
    const cleaned = Object.fromEntries(
      Object.entries(params ?? {}).filter(
        ([, v]) => v !== "" && v !== undefined && v !== null
      )
    );
    return { url: "/user/all-users", method: "GET", params: cleaned };
  },
  providesTags: ["User"], // tomar tag-er naam ja ache
}),

    getSingleUser: builder.query<UserResponse, string>({
      query: (slug) => ({
        url: `/user/${slug}`,
        method: "GET",
      }),
      providesTags: ["User"],
    }),

    // ---------------- CURRENT LOGGED-IN USER ----------------
  getMyProfile: builder.query<UserResponse, void>({
  query: () => ({ url: "/user/me", method: "GET" }),
  providesTags: ["User"],
  async onQueryStarted(_, { dispatch, queryFulfilled }) {
    try {
      const { data } = await queryFulfilled;
      dispatch(setUser(data.data));
    } catch {
      dispatch(clearUser());
    }
  },
}),

    createUser: builder.mutation<UserResponse, CreateUserPayload>({
      query: (data) => ({
        url: "/user/create",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

   updateUserStatus: builder.mutation<{ success: boolean; message: string; data: IUser },{ id: string; isActive: IsActive }>({
  query: ({ id, isActive }) => ({
    url: `/user/update-user/${id}`,
    method: "PATCH",
    body: { isActive },
  }),
  invalidatesTags: ["User"], // table nijei refetch korbe
}),

   deleteUser: builder.mutation<{ success: boolean; message: string; data: null },string>({
  query: (id) => ({
    url: `/user/${id}`,
    method: "DELETE",
  }),
  invalidatesTags: ["User"], // table nijei refetch korbe
}),

  }),
});

export const {
  useGetAllUsersQuery,
  useGetSingleUserQuery,
  useGetMyProfileQuery,
  useLazyGetMyProfileQuery,
  useCreateUserMutation,
 
  useDeleteUserMutation,
  useUpdateUserStatusMutation,
} = userApi;

export default userApi;