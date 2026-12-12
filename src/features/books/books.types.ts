export interface Book {
  id: string;
  title: string;
  authors: string[];
  coverId?: number;
  firstPublishYear?: number;
}

export interface BookDetails {
  id: string;
  title: string;
  description: string;
  coverId?: number;
  subjects: string[];
}

export interface OpenLibraryBook {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
}

export interface OpenLibrarySearchResponse {
  docs: OpenLibraryBook[];
  numFound: number;
}

export interface OpenLibraryWorkResponse {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
}