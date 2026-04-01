import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import type { ICategoryRepository } from '../ports/category.repository.interface';
import { CATEGORY_REPOSITORY } from '../ports/category.repository.interface';
import { Category } from '../../domain/category.entity';
import { UpdateCategoryAppDto } from '../dto/update-category-app.dto';

export interface UpdateCategoryResult {
  category: Category;
  wasCloned: boolean;
}

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateCategoryAppDto,
    userId?: string,
  ): Promise<UpdateCategoryResult> {
    const existingCategory = await this.categoryRepository.findById(id);

    if (!existingCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    // If it's a system category, clone it instead of modifying
    if (existingCategory.isSystemCategory()) {
      if (!userId) {
        throw new ForbiddenException('User ID is required to clone system categories');
      }

      // Create a new user-owned category with the updated values
      const clonedCategory = new Category({
        name: dto.name !== undefined ? dto.name : existingCategory.name,
        icon: dto.icon !== undefined ? dto.icon : existingCategory.icon,
        color: dto.color !== undefined ? dto.color : existingCategory.color,
        userId: userId,
        isSystem: false,
      });

      const savedCategory = await this.categoryRepository.create(clonedCategory);
      return {
        category: savedCategory,
        wasCloned: true,
      };
    }

    // Users can only modify their own categories
    if (userId && !existingCategory.canBeModifiedBy(userId)) {
      throw new ForbiddenException('You can only modify your own categories');
    }

    // Apply updates to user-owned category
    if (dto.name !== undefined) {
      existingCategory.updateName(dto.name);
    }

    if (dto.icon !== undefined) {
      existingCategory.updateIcon(dto.icon);
    }

    if (dto.color !== undefined) {
      existingCategory.updateColor(dto.color);
    }

    const updatedCategory = await this.categoryRepository.update(id, existingCategory);

    if (!updatedCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return {
      category: updatedCategory,
      wasCloned: false,
    };
  }
}
