export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Conflict detected") {
    super(message, 409);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "Permission denied") {
    super(message, 403);
  }
}
