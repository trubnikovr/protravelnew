import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiPaginatedEnvelope,
  ApiEnvelope,
  ApiOkEnvelope,
} from '@core/http/swagger/api-envelope.decorator';
import { AdminPermission } from '@modules/admin';
import { NewsService } from '@modules/content';
import { PaginatedResult } from '@core/http/contracts/api-response.contract';
import { ListNewsRequestDto } from '@entrypoints/dashboard/news/dto/request/list-news.request.dto';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { RequirePermissions } from '../common/decorators/require-permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { AdminNewsApiMapper } from './admin-news-api.mapper';
import {
  CreateAdminNewsRequestDto,
  UpdateAdminNewsRequestDto,
} from './dto/admin-news.request.dto';
import { AdminNewsArticleResponseDto } from './dto/admin-news.response.dto';

@ApiTags('admin/news')
@ApiBearerAuth()
@UseGuards(AdminJwtAuthGuard, PermissionsGuard)
@Controller(['dashboard/news', 'admin/news'])
export class AdminNewsController {
  constructor(private readonly news: NewsService) {}

  /** @see GET /api/v1/dashboard/news */
  @Get()
  @RequirePermissions(AdminPermission.CONTENT_READ)
  @ApiOperation({ summary: 'List news articles' })
  @ApiPaginatedEnvelope(AdminNewsArticleResponseDto)
  async list(@Query() query: ListNewsRequestDto): Promise<PaginatedResult<AdminNewsArticleResponseDto>> {
    const {items, total} = await this.news.listAll(query);
    return new PaginatedResult(items.map((article) => AdminNewsApiMapper.toResponse(article)),
      {page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit)});
  }

  /** @see POST /api/v1/dashboard/news */
  @Post()
  @RequirePermissions(AdminPermission.CONTENT_WRITE)
  @ApiOperation({ summary: 'Create a news article' })
  @ApiEnvelope(AdminNewsArticleResponseDto, HttpStatus.CREATED)
  async create(
    @Body() dto: CreateAdminNewsRequestDto,
  ): Promise<AdminNewsArticleResponseDto> {
    return AdminNewsApiMapper.toResponse(await this.news.create(dto));
  }

  /** @see PATCH /api/v1/dashboard/news/:id */
  @Patch(':id')
  @RequirePermissions(AdminPermission.CONTENT_WRITE)
  @ApiOperation({ summary: 'Update or publish a news article' })
  @ApiOkEnvelope(AdminNewsArticleResponseDto)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminNewsRequestDto,
  ): Promise<AdminNewsArticleResponseDto> {
    const article = await this.news.update(id, dto);
    if (!article) this.notFound();
    return AdminNewsApiMapper.toResponse(article);
  }

  /** @see DELETE /api/v1/dashboard/news/:id */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions(AdminPermission.CONTENT_WRITE)
  @ApiOperation({ summary: 'Delete a news article' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    if (!(await this.news.delete(id))) this.notFound();
  }

  private notFound(): never {
    throw new NotFoundException({
      code: 'NEWS_NOT_FOUND',
      message: 'News article was not found',
    });
  }
}
