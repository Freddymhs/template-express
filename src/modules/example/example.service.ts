import { NotFoundError } from '@common/index.js';
import { exampleRepository } from './example.repository.js';
import type { CreateExampleInput } from './dto/create-example.dto.js';
import type { UpdateExampleInput } from './dto/update-example.dto.js';

const RESOURCE_NAME = 'Example';

class ExampleServiceImpl {
  async findAll(offset: number, limit: number) {
    const [data, total] = await Promise.all([
      exampleRepository.findAll({ skip: offset, take: limit }),
      exampleRepository.count(),
    ]);
    return { data, total };
  }

  async findOne(id: string) {
    const example = await exampleRepository.findById(id);
    if (!example) {
      throw new NotFoundError(RESOURCE_NAME);
    }
    return example;
  }

  async create(dto: CreateExampleInput) {
    return exampleRepository.create(dto);
  }

  async update(id: string, dto: UpdateExampleInput) {
    await this.findOne(id);
    return exampleRepository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return exampleRepository.remove(id);
  }
}

export const exampleService = new ExampleServiceImpl();
