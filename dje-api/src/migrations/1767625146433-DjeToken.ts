import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class DjeToken1767625146433 implements MigrationInterface {
  name = 'DjeToken1767625146433';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'dje_tokens',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'accessToken',
            type: 'text',
          },
          {
            name: 'refreshToken',
            type: 'text',
          },
          {
            name: 'expiresAt',
            type: 'timestamp',
          },
          {
            name: 'refreshTokenExpiresAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'sessionState',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('dje_tokens', true);
  }
}