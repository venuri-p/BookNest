import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type {
  Book,
  BookDetails,
  OpenLibrarySearchResponse,
  OpenLibraryWorkResponse,
} from '../features/books/books.types';

export const booksApi = createApi({
  reducerPath: 'booksApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org',
    timeout: 15000,
  }),

  endpoints: (builder) => ({
    getBooks: builder.query<Book[], string | void>({
      query: (searchTerm) => ({
        url: '/search.json',
        params: {
          q: searchTerm && searchTerm.trim().length > 0 ? searchTerm.trim() : 'subject:fiction',
          limit: 20,
          fields:
            'key,title,author_name,author_key,cover_i,first_publish_year,number_of_pages_median,ratings_average',
        },
      }),

      transformResponse: (response: OpenLibrarySearchResponse) =>
        response.docs.map((book) => ({
          id: book.key.split('/').pop()!,
          title: book.title,
          authors: book.author_name ?? [],
          authorKeys: book.author_key,
          coverId: book.cover_i,
          firstPublishYear: book.first_publish_year,
          pageCount: book.number_of_pages_median,
          rating: book.ratings_average,
        })),
    }),

    getBookDetails: builder.query<BookDetails, string>({
      query: (id) => `/works/${id}.json`,

      transformResponse: (response: OpenLibraryWorkResponse) => ({
        id: response.key.split('/').pop()!,
        title: response.title,

        description:
          typeof response.description === 'string'
            ? response.description
            : (response.description?.value ?? 'No description available.'),

        coverId: response.covers?.find((cover) => cover > 0),

        subjects: response.subjects ?? [],
      }),
    }),
  }),
});

export const { useGetBooksQuery, useGetBookDetailsQuery } = booksApi;
