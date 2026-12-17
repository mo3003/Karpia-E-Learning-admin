export interface Student {
  id: number;
  name: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  secondaryEmail?: string;
  phone?: string;
  gender?: string;
  avatarUrl?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentPageResponse {
  content: Student[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
}

export interface StudentApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
}

export interface StudentUpdatePayload {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  gender: string;
}

export interface StudentCreatePayload {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender: string;
}
export interface StudentApiItem {
  id?: number;
  studentId?: number;
  username?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  gender?: string;
  avatarUrl?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentApiPage {
  content?: StudentApiItem[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
}