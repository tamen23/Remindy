import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { ICategoryRepository } from '../ports/category.repository.interface';
import { CATEGORY_REPOSITORY } from '../ports/category.repository.interface';
import { Category } from '../../domain/category.entity';

@Injectable()
export class CloneCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(categoryId: string, userId: string): Promise<Category> {
    // Find the source category
    const sourceCategory = await this.categoryRepository.findById(categoryId);

    if (!sourceCategory) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    // Create a new category with the same properties but as a user-owned category
    const clonedCategory = new Category({
      name: sourceCategory.name,
      icon: sourceCategory.icon,
      color: sourceCategory.color,
      userId: userId,
      isSystem: false, // Always false for cloned categories
    });

    return await this.categoryRepository.create(clonedCategory);
  }
}
