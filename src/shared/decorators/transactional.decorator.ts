import { als } from 'src/helpers/async-local-storage';

export function Transactional() {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      // Get the DataSource from the class instance
      const dataSource = this.dataSource;

      if (!dataSource) {
        throw new Error(
          'DataSource not found. Make sure to inject DataSource in the service constructor.',
        );
      }

      // Start a transaction
      const queryRunner = dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // Store the EntityManager in AsyncLocalStorage for the duration of this method
        const entityManager = queryRunner.manager;

        const result = await als.run(entityManager, async () => {
          // Execute the original method
          return await originalMethod.apply(this, args);
        });

        // Commit the transaction only if no errors occurred
        await queryRunner.commitTransaction();

        return result;
      } catch (error) {
        // Rollback the transaction on error
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        // Release the query runner
        await queryRunner.release();
      }
    };

    return descriptor;
  };
}
