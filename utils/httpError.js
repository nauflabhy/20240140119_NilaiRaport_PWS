// Error yang pesannya aman ditampilkan ke klien
class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.expose = true;
  }
}

module.exports = HttpError;
