import { createApi } from '@reduxjs/toolkit/query/react';
import {
  transformConstructorStandings,
  transformDriverStandings,
  transformDrivers,
  transformRaces,
} from '@/services/api/adapters';
import type {
  ConstructorStanding,
  Driver,
  DriverStanding,
  Race,
} from '@/services/api/types/normalized.types';
import type {
  JolpicaCircuitsResponse,
  JolpicaConstructorsResponse,
  JolpicaDriversResponse,
  JolpicaPitStopsResponse,
  JolpicaRaceResultsResponse,
  JolpicaScheduleResponse,
  JolpicaStandingsResponse,
} from '@/types/jolpica.types';
import { makeResilientBaseQuery } from '@/services/api/resilientBaseQuery';

const JOLPICA_BASE_URL = import.meta.env.VITE_JOLPICA_BASE_URL || 'https://api.jolpi.ca/ergast/f1';

/**
 * Ergast/Jolpica paginates at the API layer with `limit`/`offset` (default
 * limit is 30). We expose both so the SPA can either fetch a complete season
 * (limit=1000) for client-side search/filter/pagination, or page through the
 * API directly. Checklist item: #5 paginate the API results.
 */
export interface JolpicaListArgs {
  year: string;
  limit?: number;
  offset?: number;
}

export interface JolpicaRaceRequest {
  year: string;
  round: string;
}

const buildListQuery = (path: string, args: JolpicaListArgs) => ({
  url: `/${args.year}/${path}.json`,
  params: {
    ...(args.limit != null ? { limit: args.limit } : {}),
    ...(args.offset != null ? { offset: args.offset } : {}),
  },
});

const emptySchedule = (response: JolpicaScheduleResponse): Race[] =>
  transformRaces(response?.MRData?.RaceTable?.Races || []);

const emptyDriverStandings = (response: JolpicaStandingsResponse): DriverStanding[] =>
  transformDriverStandings(
    response?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || []
  );

const emptyConstructorStandings = (response: JolpicaStandingsResponse): ConstructorStanding[] =>
  transformConstructorStandings(
    response?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || []
  );

export const jolpicaService = createApi({
  reducerPath: 'jolpicaService',
  baseQuery: makeResilientBaseQuery({
    baseUrl: JOLPICA_BASE_URL,
    host: 'jolpica',
    timeout: 10_000,
    cacheTtlMs: 5 * 60 * 1000,
    rateLimit: { capacity: 12, refillMs: 1000 },
    breaker: { threshold: 5, resetMs: 30_000 },
  }),
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    getSchedule: builder.query<Race[], string>({
      query: (year) => `/${year}.json`,
      transformResponse: emptySchedule,
    }),
    getDriverStandings: builder.query<DriverStanding[], string>({
      query: (year) => `/${year}/driverStandings.json`,
      transformResponse: emptyDriverStandings,
    }),
    getConstructorStandings: builder.query<ConstructorStanding[], string>({
      query: (year) => `/${year}/constructorStandings.json`,
      transformResponse: emptyConstructorStandings,
    }),
    getRaceResults: builder.query<JolpicaRaceResultsResponse, JolpicaRaceRequest>({
      query: ({ year, round }) => `/${year}/${round}/results.json`,
    }),
    getCircuits: builder.query<JolpicaCircuitsResponse, JolpicaListArgs>({
      query: (args) => buildListQuery('circuits', args),
    }),
    getPitStops: builder.query<JolpicaPitStopsResponse, JolpicaRaceRequest>({
      query: ({ year, round }) => `/${year}/${round}/pitstops.json`,
    }),
    getDrivers: builder.query<Driver[], JolpicaListArgs>({
      query: (args) => buildListQuery('drivers', args),
      transformResponse: (response: JolpicaDriversResponse) =>
        transformDrivers(response?.MRData?.DriverTable?.Drivers || []),
    }),
    getDriverDetails: builder.query<JolpicaDriversResponse, string>({
      query: (driverId) => `/drivers/${driverId}.json`,
    }),
    getDriverResults: builder.query<JolpicaRaceResultsResponse, string>({
      query: (driverId) => `/drivers/${driverId}/results.json`,
    }),
    getConstructors: builder.query<JolpicaConstructorsResponse, JolpicaListArgs>({
      query: (args) => buildListQuery('constructors', args),
    }),
    getConstructorResults: builder.query<
      JolpicaRaceResultsResponse & JolpicaConstructorsResponse,
      string
    >({
      query: (constructorId) => `/constructors/${constructorId}/results.json`,
    }),
    getCircuitResults: builder.query<JolpicaRaceResultsResponse & JolpicaCircuitsResponse, string>({
      query: (circuitId) => `/circuits/${circuitId}/results.json`,
    }),
  }),
});

export const {
  useGetScheduleQuery,
  useGetDriverStandingsQuery,
  useGetConstructorStandingsQuery,
  useGetRaceResultsQuery,
  useGetCircuitsQuery,
  useGetPitStopsQuery,
  useGetDriversQuery,
  useGetDriverDetailsQuery,
  useGetDriverResultsQuery,
  useGetConstructorsQuery,
  useGetConstructorResultsQuery,
  useGetCircuitResultsQuery,
} = jolpicaService;
