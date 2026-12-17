import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { DesignCategory, DesignStatus, IDesign } from "./designApi";

interface DeleteTarget {
  id: string;
  title: string;
}

interface DesignState {
  // Create modal
  createModalOpen: boolean;

  // Edit: null mane edit bondho, design thakle oi design edit hocche
  editingDesign: IDesign | null;

  // Delete confirm: null mane bondho
  deleteTarget: DeleteTarget | null;

  // List filters
  filters: {
    search: string;
    category: DesignCategory | "ALL";
    status: DesignStatus | "ALL";
    page: number;
  };
}

const initialState: DesignState = {
  createModalOpen: false,
  editingDesign: null,
  deleteTarget: null,
  filters: { search: "", category: "ALL", status: "ALL", page: 1 },
};

const designSlice = createSlice({
  name: "design",
  initialState,
  reducers: {
    openCreateModal: (state) => {
      state.createModalOpen = true;
      state.editingDesign = null;
    },
    closeCreateModal: (state) => {
      state.createModalOpen = false;
    },

    openEditModal: (state, action: PayloadAction<IDesign>) => {
      state.editingDesign = action.payload;
      state.createModalOpen = false;
    },
    closeEditModal: (state) => {
      state.editingDesign = null;
    },

    openDeleteModal: (state, action: PayloadAction<DeleteTarget>) => {
      state.deleteTarget = action.payload;
    },
    closeDeleteModal: (state) => {
      state.deleteTarget = null;
    },

    setSearch: (state, action: PayloadAction<string>) => {
      state.filters.search = action.payload;
      state.filters.page = 1;
    },
    setCategoryFilter: (
      state,
      action: PayloadAction<DesignState["filters"]["category"]>
    ) => {
      state.filters.category = action.payload;
      state.filters.page = 1;
    },
    setStatusFilter: (
      state,
      action: PayloadAction<DesignState["filters"]["status"]>
    ) => {
      state.filters.status = action.payload;
      state.filters.page = 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
});

export const {
  openCreateModal,
  closeCreateModal,
  openEditModal,
  closeEditModal,
  openDeleteModal,
  closeDeleteModal,
  setSearch,
  setCategoryFilter,
  setStatusFilter,
  setPage,
  resetFilters,
} = designSlice.actions;

export default designSlice.reducer;