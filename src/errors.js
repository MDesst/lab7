// Помилка з кодом стану і машинним кодом; у відповідь її перетворює лише app.js
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
