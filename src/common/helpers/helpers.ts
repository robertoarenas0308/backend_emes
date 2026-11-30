import { PaginateDto } from "../dto/pagination.dto.js";
import slugify from 'slugify';

export const calculatePagination = (
  paginationDto: PaginateDto,
): { currentPage: number; currentLimit: number; skip: number } => {
  const { page, limit } = paginationDto;
  const currentPage = Number(page) > 0 ? Number(page) : 1;
  const currentLimit = Number(limit) > 0 ? Number(limit) : 10;
  const skip = (currentPage - 1) * currentLimit;
  return { currentPage, currentLimit, skip };
};

export const slugNames = (slug: string) => {
  return slugify(slug, {
    replacement: '_',
    lower: true,
    strict: true,
    trim: true,
  });
};