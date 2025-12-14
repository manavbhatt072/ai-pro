export class HttpError<TDetails = unknown> extends Error {
  statusCode: number;
  details?: TDetails;

  constructor(statusCode: number, message: string, details?: TDetails) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
