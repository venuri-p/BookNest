import {
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';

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
    getBooks: builder.query<Book[], void>({
      query: () => ({
        url: '/search.json',
        params: {
          q: 'subject:fiction',
          limit: 20,
          fields:
            'key,title,author_name,cover_i,first_publish_year',
        },
      }),

      transformResponse: (
        response: OpenLibrarySearchResponse,
      ) =>
        response.docs.map((book) => ({
          id: book.key.split('/').pop()!,
          title: book.title,
          authors: book.author_name ?? [],
          coverId: book.cover_i,
          firstPublishYear: book.first_publish_year,
        })),
    }),

    getBookDetails: builder.query<BookDetails, string>({
      query: (id) => `/works/${id}.json`,

      transformResponse: (
        response: OpenLibraryWorkResponse,
      ) => ({
        id: response.key.split('/').pop()!,
        title: response.title,

        description:
          typeof response.description === 'string'
            ? response.description
            : response.description?.value ??
              'No description available.',

        coverId: response.covers?.find(
          (cover) => cover > 0,
        ),

        subjects: response.subjects ?? [],
      }),
    }),
  }),
});

export const {
  useGetBooksQuery,
  useGetBookDetailsQuery,
} = booksApi;