import { ApiError } from './errors.js';

// id — додатне ціле (BIGSERIAL); інший вигляд — це помилка запиту, а не «не знайдено»
export function parseId(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{0,15}$/.test(value.trim())) {
    throw new ApiError(400, 'INVALID_ID', 'Ідентифікатор має бути додатним цілим числом');
  }
  return value.trim();
}

export function parseName(value, { required }) {
  if (value === undefined && !required) return undefined;
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(400, 'NAME_REQUIRED', 'Назва речі обов\'язкова');
  }
  if (value.trim().length > 100) throw new ApiError(400, 'NAME_TOO_LONG', 'Назва довша за 100 символів');
  return value.trim();
}

export function parseDescription(value) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw new ApiError(400, 'INVALID_DESCRIPTION', 'Опис має бути рядком');
  if (value.length > 2000) throw new ApiError(400, 'DESCRIPTION_TOO_LONG', 'Опис довший за 2000 символів');
  return value.trim();
}
