export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

// lorsque la ressource n'existe pas :
export class NotFoundError extends DomainError {}

// lorsqu'une regle metier refuse la data
export class ValidationError extends DomainError {}

// lorsqu'il y a conflict
export class ConflictError extends DomainError {}

// lorsqu'il y a un probleme d'authentification
export class AuthenticationError extends DomainError {}

// lorsque le stock est insuffisant pour une commande
export class InsufficientStockError extends DomainError {}
