/* eslint-disable max-classes-per-file -- the two auth error types belong together */
export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export class SessionExpiredError extends ApiError {
  constructor() {
    super(401, 'Your session has expired. Please log in again.');
    this.name = 'SessionExpiredError';
  }
}
