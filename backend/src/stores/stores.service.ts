import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StoresService {
  private readonly sortableFields = new Set(['name', 'address', 'createdAt']);

  constructor(private readonly prisma: PrismaService) {}

  async listForUser(
    userId: string,
    query: {
      name?: string;
      address?: string;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    },
  ) {
    const nameFilter = query.name?.trim();
    const addressFilter = query.address?.trim();
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;
    const sortBy = this.resolveSortField(query.sortBy, 'createdAt');
    const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';

    const where = {
      name: nameFilter ? { contains: nameFilter } : undefined,
      address: addressFilter ? { contains: addressFilter } : undefined,
    };

    const [stores, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
        include: {
          ratings: true,
        },
      }),
      this.prisma.store.count({ where }),
    ]);

    const items = stores.map((store) => {
      const overallRating = store.ratings.length
        ? store.ratings.reduce((acc, rating) => acc + rating.value, 0) /
          store.ratings.length
        : null;
      const myRating = store.ratings.find((rating) => rating.userId === userId)?.value;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating,
        submittedRating: myRating ?? null,
      };
    });

    return { items, total, page, limit };
  }

  async ownerDashboard(ownerUserId: string) {
    const store = await this.prisma.store.findFirst({
      where: { ownerId: ownerUserId },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!store) {
      throw new BadRequestException('No store found for this owner.');
    }

    const averageRating = store.ratings.length
      ? store.ratings.reduce((acc, rating) => acc + rating.value, 0) /
        store.ratings.length
      : null;

    return {
      storeId: store.id,
      storeName: store.name,
      averageRating,
      ratings: store.ratings.map((rating) => ({
        ratingId: rating.id,
        value: rating.value,
        user: rating.user,
      })),
    };
  }

  private resolveSortField(field: string | undefined, fallback: string): string {
    if (!field || !this.sortableFields.has(field)) {
      return fallback;
    }
    return field;
  }
}
