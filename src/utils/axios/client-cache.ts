import Axios from 'axios';
import {
  buildMemoryStorage,
  buildWebStorage,
  setupCache,
} from 'axios-cache-interceptor';
import type { AxiosCacheInstance } from 'axios-cache-interceptor';

const HTTP_CACHE_MAX_ENTRIES = 2000;

export const axiosInstance = Axios.create();

let sessionCache: AxiosCacheInstance | undefined = undefined;

function createStorage() {
  if (typeof sessionStorage === 'undefined') {
    return buildMemoryStorage(false, false, HTTP_CACHE_MAX_ENTRIES);
  }
  return buildWebStorage(sessionStorage);
}

export const axiosSessionCache = () => {
  if (sessionCache) {
    return sessionCache;
  }
  sessionCache = setupCache(Axios.create(), {
    staleIfError: 5 * 60 * 1000,
    methods: ['get'],
    storage: createStorage(),
    debug: (x) => console.log(x),
  });
  return sessionCache;
};

export async function clearSessionCache(): Promise<void> {
  await sessionCache?.storage.clear?.();
}
