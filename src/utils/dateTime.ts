import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

const DEFAULT_TIMEZONE = process.env.DEFAULT_TIMEZONE || 'UTC';
const DEFAULT_LOCALE = process.env.DEFAULT_LOCALE || 'en';

export const formatDate = (
  date: Date | string,
  format: string = 'YYYY-MM-DD',
  timezone?: string
): string => {
  return dayjs(date).tz(timezone || DEFAULT_TIMEZONE).format(format);
};

export const formatTime = (
  date: Date | string,
  format: string = 'HH:mm:ss',
  timezone?: string
): string => {
  return dayjs(date).tz(timezone || DEFAULT_TIMEZONE).format(format);
};

export const formatDateTime = (
  date: Date | string,
  format: string = 'YYYY-MM-DD HH:mm:ss',
  timezone?: string
): string => {
  return dayjs(date).tz(timezone || DEFAULT_TIMEZONE).format(format);
};

export const getCurrentDate = (timezone?: string): Date => {
  return dayjs().tz(timezone || DEFAULT_TIMEZONE).toDate();
};

export const parseDate = (dateString: string, format?: string): Date => {
  return format ? dayjs(dateString, format).toDate() : dayjs(dateString).toDate();
};

export default {
  formatDate,
  formatTime,
  formatDateTime,
  getCurrentDate,
  parseDate,
};

