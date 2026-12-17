export interface Category {
  id: number;
  name: string;
  description?: string;
}
export interface CategoryApiItem {
  id?: number;
  categoryId?: number;
  name?: string;
  categoryName?: string;
  description?: string;
}

export interface CategoryApiResponse {
  data?: CategoryApiItem[] | { content?: CategoryApiItem[]; categories?: CategoryApiItem[] };
  content?: CategoryApiItem[];
}