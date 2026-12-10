import { env } from "@/config/env";
import { httpService } from "./httpService";
import { mockService } from "@/mocks/mockService";
import type { DataService } from "./types";

export const dataService: DataService = env.seedEnabled
  ? mockService
  : httpService;

export { ApiError, errorMessage } from "./errors";
export type { DataService } from "./types";
