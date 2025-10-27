import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
  Query,
  ParseIntPipe,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movies.dto';
import { S3Service } from '../aws/s3.service';
import { AuthGuard } from 'src/auth/auth.guard';


@Controller('movies')
export class MoviesController {
  constructor(
    private readonly moviesService: MoviesService,
    private readonly s3Service: S3Service,
  ) {}

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @UploadedFile() file: any,
    @Body() body: CreateMovieDto,
    @Req() req: any,
  ) {
    const userId = req.user.sub; 

    let s3ImageId: string | null = null;
    let imageUrl: string | null = null;

    if (file) {
      const { key, url } = await this.s3Service.uploadFile(file);
      s3ImageId = key;
      imageUrl = url;
    }


    return this.moviesService.create(body, userId, s3ImageId, imageUrl);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: any,
    @Body() body: UpdateMovieDto,
    @Req() req: any,
  ) {
    const userId = req.user.sub; 

    let s3ImageId: string | null = null;
    let imageUrl: string | null = null;

    if (file) {
      const { key, url } = await this.s3Service.uploadFile(file);
      s3ImageId = key;
      imageUrl = url;
    }

    return this.moviesService.update(id, body, userId, s3ImageId, imageUrl);
  }

@Get()
async findAll(
  @Query('name') name?: string,
  @Query('genre') genre?: string,
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
  @Query('page') page: string = '1',
  @Query('limit') limit: string = '10',
) {
  const pageNumber = Math.max(Number(page), 1);
  const limitNumber = Math.max(Number(limit), 1);

  return this.moviesService.findAll(name, genre, startDate, endDate, pageNumber, limitNumber);
}


  @UseGuards(AuthGuard)
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.sub;
    return this.moviesService.findById(id, userId);
  }

  @UseGuards(AuthGuard)
  @Delete(":id")
  async delete(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.sub;
    return this.moviesService.deleteById(id, userId);
  }
}
