export type ErrorBody = {
  error: string;
  message: string;
  details?: { path: string; message: string }[];
};
