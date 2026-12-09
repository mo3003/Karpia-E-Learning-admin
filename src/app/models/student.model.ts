export type StudentStatus = 'PENDING' | 'APPROVED' | string;

export interface Student {
  id: number;
  name: string;
  email: string;
  secondaryEmail?: string;
  phone?: string;
  gender?: string;
  position?: string;
  company?: string;
  avatarUrl?: string;
  status: StudentStatus;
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

export interface StudentPayload {
  name: string;
  gender: string;
  email: string;
  secondaryEmail?: string;
  phone?: string;
  position?: string;
  company?: string;
  avatarUrl?: string;
  status?: StudentStatus;
}
