import { AsyncLocalStorage } from 'async_hooks';
import { EntityManager } from 'typeorm';

// This ALS instance will store the transactional EntityManager for the current execution context.
export const als = new AsyncLocalStorage<EntityManager>();

/**
 * Gets the current EntityManager from AsyncLocalStorage if available,
 * otherwise returns null to use the default EntityManager
 */
export function getCurrentEntityManager(): EntityManager | null {
  return als.getStore() || null;
}
