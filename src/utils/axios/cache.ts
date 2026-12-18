import Axios from 'axios';
import { buildMemoryStorage, setupCache } from 'axios-cache-interceptor';

const HTTP_CACHE_MAX_ENTRIES = 2000;

export const axiosInstance = Axios.create();

export const axiosCache = setupCache(Axios.create(), {
  staleIfError: 5 * 60 * 1000,
  methods: ['get'],
  storage: buildMemoryStorage(false, false, HTTP_CACHE_MAX_ENTRIES),
  debug: (x) => console.log(x),
});

export const axiosLibraryCache = setupCache(Axios.create(), {
  staleIfError: 5 * 60 * 1000,
  methods: ['get'],
  storage: buildMemoryStorage(false, false, HTTP_CACHE_MAX_ENTRIES),
  debug: (x) => console.log(x),
});

export async function clearHttpCache(): Promise<void> {
  await axiosLibraryCache.storage.clear?.();
}
