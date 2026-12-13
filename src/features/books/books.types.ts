export interface Book {
  id: string;
  title: string;
  authors: string[];
  authorKeys?: string[];
  coverId?: number;
  firstPublishYear?: number;
  pageCount?: number;
  rating?: number;
}

export interface ReadingEntry {
  book: Book;
  currentPage: number;
  totalPages: number;
  status: 'reading' | 'completed';
  updatedAt: string;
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
  author_key?: string[];
  cover_i?: number;
  first_publish_year?: number;
  number_of_pages_median?: number;
  ratings_average?: number;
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
