export interface User {
  id: number;
  username: string;
  role: 'admin' | 'teacher';
  is_homeroom: boolean;
  is_bk: boolean;
}

export interface ClassItem {
  id: number;
  class_name: string;
  homeroom_teacher_id: number | null;
  homeroom_teacher?: {
    id: number;
    username: string;
  } | null;
  students?: Student[];
}

export interface Student {
  id: number;
  nis: string;
  full_name: string;
  class_id: number;
  parent_access_token?: string;
  parent_fcm_token?: string | null;
  created_at?: string;
  class?: {
    id: number;
    class_name: string;
    homeroom_teacher?: {
      id: number;
      username: string;
    } | null;
  };
}

export interface Device {
  id: number;
  device_name: string;
  android_id: string;
  is_active: boolean;
  created_at?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}
