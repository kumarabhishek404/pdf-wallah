import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AdminGuard, JwtAuthGuard } from '../auth/guards';
import { AdminService } from './admin.service';

class ExamDto {
  @IsString()
  @Length(2, 80)
  name!: string;

  @IsOptional()
  @IsString()
  code?: string;
}

class PatchExamDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sortOrder?: number;
}

class NameDto {
  @IsString()
  @Length(1, 80)
  name!: string;

  @IsOptional()
  @IsUUID()
  groupId?: string;
}

class PatchSubjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;
}

class PatchProductDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pricePaise?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock?: number | null;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;
}

class SettingsDto {
  @IsOptional()
  @IsString()
  deliveryPaise?: string;

  @IsOptional()
  @IsString()
  pdfDownloadLimit?: string;

  @IsOptional()
  @IsString()
  pdfExpiryDays?: string;
}

class FulfillDto {
  @IsIn(['PENDING', 'PROCESSING', 'DISPATCHED', 'DELIVERED'])
  fulfillment!: 'PENDING' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED';
}

const upload = FileInterceptor('file', {
  storage: memoryStorage(),
  limits: { fileSize: 40 * 1024 * 1024 },
});

@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('stats')
  stats() {
    return this.admin.stats();
  }

  @Get('exams')
  exams() {
    return this.admin.exams();
  }

  @Post('exams')
  createExam(@Body() dto: ExamDto) {
    return this.admin.createExam(dto);
  }

  @Patch('exams/:id')
  updateExam(@Param('id') id: string, @Body() dto: PatchExamDto) {
    return this.admin.updateExam(id, dto);
  }

  @Post('exams/:id/groups')
  createGroup(@Param('id') id: string, @Body() dto: NameDto) {
    return this.admin.createGroup(id, dto.name);
  }

  @Post('exams/:id/subjects')
  createSubject(@Param('id') id: string, @Body() dto: NameDto) {
    return this.admin.createSubject(id, dto.name, dto.groupId);
  }

  @Patch('subjects/:id')
  updateSubject(@Param('id') id: string, @Body() dto: PatchSubjectDto) {
    return this.admin.updateSubject(id, dto);
  }

  @Get('products')
  products(@Query('examId') examId?: string, @Query('q') q?: string) {
    return this.admin.products({ examId, q });
  }

  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() dto: PatchProductDto) {
    return this.admin.updateProduct(id, dto);
  }

  @Post('products/:id/cover')
  @UseInterceptors(upload)
  cover(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.admin.upload(id, 'cover', file);
  }

  @Post('products/:id/demo')
  @UseInterceptors(upload)
  demo(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.admin.upload(id, 'demo', file);
  }

  @Post('products/:id/full')
  @UseInterceptors(upload)
  full(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.admin.upload(id, 'full', file);
  }

  @Get('orders')
  orders() {
    return this.admin.orders();
  }

  @Patch('orders/:id/fulfillment')
  fulfill(@Param('id') id: string, @Body() dto: FulfillDto) {
    return this.admin.setFulfillment(id, dto.fulfillment);
  }

  @Get('settings')
  settings() {
    return this.admin.settings();
  }

  @Patch('settings')
  updateSettings(@Body() body: SettingsDto) {
    return this.admin.updateSettings(body as Record<string, string>);
  }
}
