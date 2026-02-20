import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateStoreDto } from './dto/create-store.dto';
import { ListQueryDto } from './dto/list-query.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AdminService {
  private readonly userSortableFields = new Set([
    'name',
    'email',
    'address',
    'role',
    'createdAt',
  ]);
  private readonly storeSortableFields = new Set([
    'name',
    'email',
    'address',
    'createdAt',
  ]);

  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.store.count(),
      this.prisma.rating.count(),
    ]);

    return { totalUsers, totalStores, totalRatings };
  }

  async createUser(dto: CreateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new BadRequestException('Email is already registered.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email: dto.email.toLowerCase(),
        address: dto.address.trim(),
        passwordHash,
        role: dto.role,
      },
    });

    return this.sanitizeUser(user);
  }

  async createStore(dto: CreateStoreDto) {
    if (dto.ownerId) {
      const owner = await this.prisma.user.findUnique({ where: { id: dto.ownerId } });
      if (!owner || owner.role !== Role.STORE_OWNER) {
        throw new BadRequestException('ownerId must belong to a STORE_OWNER user.');
      }
    }

    return this.prisma.store.create({
      data: {
        name: dto.name.trim(),
        email: dto.email.toLowerCase(),
        address: dto.address.trim(),
        ownerId: dto.ownerId,
      },
    });
  }

  async listUsers(query: ListQueryDto) {
    const nameFilter = query.name?.trim();
    const emailFilter = query.email?.trim();
    const addressFilter = query.address?.trim();
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;
    const sortBy = this.resolveSortField(query.sortBy, this.userSortableFields, 'createdAt');
    const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';

    const where = {
      name: nameFilter ? { contains: nameFilter } : undefined,
      email: emailFilter ? { contains: emailFilter } : undefined,
      address: addressFilter ? { contains: addressFilter } : undefined,
      role: query.role,
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
        include: {
          ownedStore: {
            include: {
              ratings: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    const items = users.map((user) => {
      const safeUser = this.sanitizeUser(user);
      const ownerRatings = user.ownedStore?.ratings ?? [];
      const ownerAverageRating = ownerRatings.length
        ? ownerRatings.reduce((acc, rating) => acc + rating.value, 0) /
          ownerRatings.length
        : null;

      return {
        ...safeUser,
        ownerAverageRating:
          user.role === Role.STORE_OWNER ? ownerAverageRating : undefined,
      };
    });

    return { items, total, page, limit };
  }

  async listStores(query: ListQueryDto) {
    const nameFilter = query.name?.trim();
    const emailFilter = query.email?.trim();
    const addressFilter = query.address?.trim();
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;
    const sortBy = this.resolveSortField(query.sortBy, this.storeSortableFields, 'createdAt');
    const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';

    const where = {
      name: nameFilter ? { contains: nameFilter } : undefined,
      email: emailFilter ? { contains: emailFilter } : undefined,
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
      const avgRating = store.ratings.length
        ? store.ratings.reduce((acc, rating) => acc + rating.value, 0) /
          store.ratings.length
        : null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        rating: avgRating,
      };
    });

    return { items, total, page, limit };
  }

  async getUserDetails(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        ownedStore: {
          include: {
            ratings: true,
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    const safeUser = this.sanitizeUser(user);
    const ownerRatings = user.ownedStore?.ratings ?? [];
    const ownerAverageRating = ownerRatings.length
      ? ownerRatings.reduce((acc, rating) => acc + rating.value, 0) /
        ownerRatings.length
      : null;

    return {
      ...safeUser,
      ownerAverageRating: user.role === Role.STORE_OWNER ? ownerAverageRating : undefined,
    };
  }

  async listStoreOwners() {
    return this.prisma.user.findMany({
      where: { role: Role.STORE_OWNER },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
  }

  private resolveSortField(
    field: string | undefined,
    allowedFields: Set<string>,
    fallback: string,
  ): string {
    if (!field || !allowedFields.has(field)) {
      return fallback;
    }
    return field;
  }

  private sanitizeUser<T extends { passwordHash: string }>(user: T) {
    const { passwordHash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }
}
