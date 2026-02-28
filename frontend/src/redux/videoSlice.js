import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { videoAPI, interactionAPI } from "../api";

export const fetchVideos = createAsyncThunk(
  "videos/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await videoAPI.getAll();
      return response.data.data.videos;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch videos"
      );
    }
  }
);

const videoSlice = createSlice({
  name: "videos",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {
    // Optimistic like toggle
    optimisticLike(state, action) {
      const video = state.list.find((v) => v.id === action.payload);
      if (video) {
        video.liked = !video.liked;
        video.like_count = video.liked
          ? video.like_count + 1
          : video.like_count - 1;
      }
    },
    // Optimistic bookmark toggle
    optimisticBookmark(state, action) {
      const video = state.list.find((v) => v.id === action.payload);
      if (video) {
        video.bookmarked = !video.bookmarked;
      }
    },
    // Revert optimistic like on failure
    revertLike(state, action) {
      const video = state.list.find((v) => v.id === action.payload);
      if (video) {
        video.liked = !video.liked;
        video.like_count = video.liked
          ? video.like_count + 1
          : video.like_count - 1;
      }
    },
    // Revert optimistic bookmark on failure
    revertBookmark(state, action) {
      const video = state.list.find((v) => v.id === action.payload);
      if (video) {
        video.bookmarked = !video.bookmarked;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVideos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { optimisticLike, optimisticBookmark, revertLike, revertBookmark } =
  videoSlice.actions;
export default videoSlice.reducer;
