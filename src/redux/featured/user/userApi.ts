import { baseApi } from "@/redux/api/baseApi";

export interface User {
  _id?: string;
  name: string;
  email: string;
  password: string;
  status?: string;
  orders?: number;
  walletPoint?: number;
  createdAt?: string;
  role?: string;
  address?: {
    type: "billing" | "shipping";
    title: string;
    country: string;
    city: string;
    state: string;
    "zip-code": string;
    street: string;
    isDefault?: boolean;
  }[];
}

const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query<User[], void>({
      query: () => ({
        url: "/user",
        method: "GET",
      }),
      transformResponse: (response: { data: User[] }) => response.data,
    }),
    getSingleUser: builder.query<User, string>({
      query: (id) => ({
        url: `/user/${id}`,
        method: "GET",
      }),
      transformResponse: (response: { data: User }) => response.data,
      providesTags: ["User"],
    }),
    updateUser: builder.mutation<
      Partial<User>,
      { id: string; userData: Partial<User> }
    >({
      query: ({ id, userData }) => ({
        url: `/user/${id}`,
        method: "PATCH",
        body: userData,
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetSingleUserQuery,
  useUpdateUserMutation,
} = userApi;
