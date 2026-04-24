import type { PrismaClient } from '@prisma/client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Prisma delegates have complex generics that don't narrow cleanly; the subclass enforces type safety via its CreateInput/UpdateInput generics.
type PrismaDelegate = Record<string, any>;

export abstract class BaseRepository<
  T,
  CreateInput = Partial<T>,
  UpdateInput = Partial<T>,
> {
  constructor(protected readonly prisma: PrismaClient) {}

  protected abstract get delegate(): PrismaDelegate;

  async findById(id: string): Promise<T | null> {
    return this.delegate.findUnique({ where: { id } });
  }

  async findAll(params?: { skip?: number; take?: number }): Promise<T[]> {
    return this.delegate.findMany(params);
  }

  async count(): Promise<number> {
    return this.delegate.count();
  }

  async create(data: CreateInput): Promise<T> {
    return this.delegate.create({ data });
  }

  async update(id: string, data: UpdateInput): Promise<T> {
    return this.delegate.update({ where: { id }, data });
  }

  async remove(id: string): Promise<T> {
    return this.delegate.delete({ where: { id } });
  }
}
