// Error na may HTTP status; ginagamit ng lahat ng Services para sa malinaw na mensahe.
export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
