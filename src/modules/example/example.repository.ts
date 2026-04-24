import type { Example, Prisma } from '@prisma/client';
import { BaseRepository, prisma } from '@database/index.js';

class ExampleRepositoryImpl extends BaseRepository<
  Example,
  Prisma.ExampleCreateInput,
  Prisma.ExampleUpdateInput
> {
  protected get delegate() {
    return this.prisma.example;
  }
}

export const exampleRepository = new ExampleRepositoryImpl(prisma);
