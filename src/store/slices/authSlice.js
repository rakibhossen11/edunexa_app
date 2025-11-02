import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Async thunks
export const signup = createAsyncThunk(
    'auth/signup',
    async ({ name, email, password, phone, exam_type }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', {
                name,
                email,
                password,
                phone,
                exam_type
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Signup failed'
            );
        }
    }
);

export const login = createAsyncThunk(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', {
                email,
                password
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Login failed'
            );
        }
    }
);

export const logout = createAsyncThunk(
    'auth/logout',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { auth } = getState();
            if (auth.user) {
                await api.post('/auth/logout');
            }
            return null;
        } catch (error) {
            console.error('Logout error:', error);
            // Still logout locally even if server call fails
            return null;
        }
    }
);

export const getCurrentUser = createAsyncThunk(
    'auth/getCurrentUser',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/auth/me');
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to get user'
            );
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        accessToken: null,
        refreshToken: null,
        isLoading: false,
        error: null,
        isAuthenticated: false
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        initializeAuth: (state) => {
            state.isLoading = true;
        }
    },
    extraReducers: (builder) => {
        builder
            // Signup
            .addCase(signup.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(signup.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.data.user;
                state.accessToken = action.payload.data.accessToken;
                state.refreshToken = action.payload.data.refreshToken;
                state.isAuthenticated = true;
                state.error = null;
                
                // Store tokens and user data
                AsyncStorage.setItem('accessToken', action.payload.data.accessToken);
                AsyncStorage.setItem('refreshToken', action.payload.data.refreshToken);
                AsyncStorage.setItem('user', JSON.stringify(action.payload.data.user));
            })
            .addCase(signup.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Login
            .addCase(login.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.data.user;
                state.accessToken = action.payload.data.accessToken;
                state.refreshToken = action.payload.data.refreshToken;
                state.isAuthenticated = true;
                state.error = null;
                
                // Store tokens and user data
                AsyncStorage.setItem('accessToken', action.payload.data.accessToken);
                AsyncStorage.setItem('refreshToken', action.payload.data.refreshToken);
                AsyncStorage.setItem('user', JSON.stringify(action.payload.data.user));
            })
            .addCase(login.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Logout
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.accessToken = null;
                state.refreshToken = null;
                state.isAuthenticated = false;
                state.error = null;
                
                // Clear storage
                AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
            })
            .addCase(logout.rejected, (state) => {
                // Still clear local state even if server call fails
                state.user = null;
                state.accessToken = null;
                state.refreshToken = null;
                state.isAuthenticated = false;
                AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
            })
            // Get Current User
            .addCase(getCurrentUser.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getCurrentUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.data.user;
                state.isAuthenticated = true;
            })
            .addCase(getCurrentUser.rejected, (state) => {
                state.isLoading = false;
                state.user = null;
                state.isAuthenticated = false;
                AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
            });
    }
});

export const { clearError, initializeAuth } = authSlice.actions;
export default authSlice.reducer;

// // store/slices/authSlice.js
// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import api from '../../services/api';

// // Async thunks
// export const signup = createAsyncThunk(
//     'auth/signup',
//     async ({ name, email, password, phone }, { rejectWithValue }) => {
//         try {
//             const response = await api.post('/auth/signup', {
//                 name,
//                 email,
//                 password,
//                 phone
//             });
//             return response.data;
//         } catch (error) {
//             return rejectWithValue(
//                 error.response?.data?.message || error.response?.data?.error || 'Signup failed'
//             );
//         }
//     }
// );

// export const login = createAsyncThunk(
//     'auth/login',
//     async ({ email, password }, { rejectWithValue }) => {
//         try {
//             const response = await api.post('/auth/login', {
//                 email,
//                 password
//             });
//             return response.data;
//         } catch (error) {
//             return rejectWithValue(
//                 error.response?.data?.message || error.response?.data?.error || 'Login failed'
//             );
//         }
//     }
// );

// export const logout = createAsyncThunk(
//     'auth/logout',
//     async (_, { getState, rejectWithValue }) => {
//         try {
//             const { auth } = getState();
//             if (auth.user) {
//                 await api.post('/auth/logout', { userId: auth.user.id });
//             }
//             return null;
//         } catch (error) {
//             console.error('Logout error:', error);
//             // Still logout locally even if server call fails
//             return null;
//         }
//     }
// );

// // FIX: Add getCurrentUser thunk
// export const getCurrentUser = createAsyncThunk(
//     'auth/getCurrentUser',
//     async (_, { rejectWithValue }) => {
//         try {
//             const response = await api.get('/auth/me');
//             return response.data;
//         } catch (error) {
//             return rejectWithValue(
//                 error.response?.data?.message || 'Failed to get user'
//             );
//         }
//     }
// );

// const authSlice = createSlice({
//     name: 'auth',
//     initialState: {
//         user: null,
//         accessToken: typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null,
//         refreshToken: typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null,
//         isLoading: false,
//         error: null,
//         isAuthenticated: false
//     },
//     reducers: {
//         clearError: (state) => {
//             state.error = null;
//         },
//         setTokens: (state, action) => {
//             state.accessToken = action.payload.accessToken;
//             state.refreshToken = action.payload.refreshToken;
//             if (typeof window !== 'undefined') {
//                 localStorage.setItem('accessToken', action.payload.accessToken);
//                 localStorage.setItem('refreshToken', action.payload.refreshToken);
//             }
//         }
//     },
//     extraReducers: (builder) => {
//         builder
//             // Signup
//             .addCase(signup.pending, (state) => {
//                 state.isLoading = true;
//                 state.error = null;
//             })
//             .addCase(signup.fulfilled, (state, action) => {
//                 state.isLoading = false;
//                 state.user = action.payload.data.user;
//                 state.accessToken = action.payload.data.accessToken;
//                 state.refreshToken = action.payload.data.refreshToken;
//                 state.isAuthenticated = true;
//                 state.error = null;
                
//                 if (typeof window !== 'undefined') {
//                     localStorage.setItem('accessToken', action.payload.data.accessToken);
//                     localStorage.setItem('refreshToken', action.payload.data.refreshToken);
//                 }
//             })
//             .addCase(signup.rejected, (state, action) => {
//                 state.isLoading = false;
//                 state.error = action.payload;
//             })
//             // Login
//             .addCase(login.pending, (state) => {
//                 state.isLoading = true;
//                 state.error = null;
//             })
//             .addCase(login.fulfilled, (state, action) => {
//                 state.isLoading = false;
//                 state.user = action.payload.data.user;
//                 state.accessToken = action.payload.data.accessToken;
//                 state.refreshToken = action.payload.data.refreshToken;
//                 state.isAuthenticated = true;
//                 state.error = null;
                
//                 if (typeof window !== 'undefined') {
//                     localStorage.setItem('accessToken', action.payload.data.accessToken);
//                     localStorage.setItem('refreshToken', action.payload.data.refreshToken);
//                 }
//             })
//             .addCase(login.rejected, (state, action) => {
//                 state.isLoading = false;
//                 state.error = action.payload;
//             })
//             // Logout
//             .addCase(logout.fulfilled, (state) => {
//                 state.user = null;
//                 state.accessToken = null;
//                 state.refreshToken = null;
//                 state.isAuthenticated = false;
//                 state.error = null;
                
//                 if (typeof window !== 'undefined') {
//                     localStorage.removeItem('accessToken');
//                     localStorage.removeItem('refreshToken');
//                 }
//             })
//             .addCase(logout.rejected, (state) => {
//                 // Still clear local state even if server call fails
//                 state.user = null;
//                 state.accessToken = null;
//                 state.refreshToken = null;
//                 state.isAuthenticated = false;
//                 if (typeof window !== 'undefined') {
//                     localStorage.removeItem('accessToken');
//                     localStorage.removeItem('refreshToken');
//                 }
//             })
//             // Get Current User
//             .addCase(getCurrentUser.pending, (state) => {
//                 state.isLoading = true;
//             })
//             .addCase(getCurrentUser.fulfilled, (state, action) => {
//                 state.isLoading = false;
//                 state.user = action.payload.data.user;
//                 state.isAuthenticated = true;
//             })
//             .addCase(getCurrentUser.rejected, (state) => {
//                 state.isLoading = false;
//                 state.user = null;
//                 state.isAuthenticated = false;
//                 if (typeof window !== 'undefined') {
//                     localStorage.removeItem('accessToken');
//                     localStorage.removeItem('refreshToken');
//                 }
//             });
//     }
// });

// export const { clearError, setTokens } = authSlice.actions;
// export default authSlice.reducer;