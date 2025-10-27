import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movies.dto';
import { EmailService } from 'src/mail/mail.service';
import { isOnOrAfterToday } from 'src/movies/helpers/validateReleseDate';
import { sendReleaseNotification } from './helpers/emailRelese';

@Injectable()
export class MoviesService {
  private readonly logger = new Logger(MoviesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async create(
    dto: CreateMovieDto,
    userId: number,
    s3ImageId: string | null,
    imageUrl: string | null,
  ) {
    const releaseDate = new Date(dto.releaseDate);

    if (isNaN(releaseDate.getTime())) {
      throw new BadRequestException('Data de lançamento inválida');
    }

    //não deixa criar filmes com nomes duplicados e mesma data de lançamento
    const existing = await this.prisma.movie.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        releaseDate: releaseDate,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Já existe um filme chamado "${dto.name}" com a mesma data de lançamento.`,
      );
    }

    const profit =
      dto.budget && dto.revenue ? dto.revenue - dto.budget : null;

    const movie = await this.prisma.movie.create({
      data: {
        ...dto,
        releaseDate,
        profit,
        createdBy: userId,
        s3ImageId,
        imageUrl,
      },
    });

    if (isOnOrAfterToday(releaseDate)) {
      await sendReleaseNotification(this.prisma, this.emailService, movie);
    }

    return movie;
  }

async update(
  id: number,
  dto: UpdateMovieDto,
  userId: number,
  s3ImageId?: string | null,
  imageUrl?: string | null,
) {
  const existingMovie = await this.prisma.movie.findUnique({ where: { id } });
  if (!existingMovie) throw new NotFoundException('Filme não encontrado');

  if (existingMovie.createdBy !== userId) {
    throw new ForbiddenException('Você não tem permissão para editar este filme.');
  }

  const releaseDate = dto.releaseDate
    ? new Date(dto.releaseDate)
    : new Date(existingMovie.releaseDate);

  if (isNaN(releaseDate.getTime())) {
    throw new BadRequestException('Data de lançamento inválida');
  }


  //não deixa filmes com nomes duplicados e mesma data de lançamento
  if (dto.name && dto.name.trim().toLowerCase() !== existingMovie.name.toLowerCase()) {
    const duplicateName = await this.prisma.movie.findFirst({
      where: {
        name: { equals: dto.name.trim(), mode: 'insensitive' },
      },
    });

    if (duplicateName) {
      throw new BadRequestException(
        `Já existe um filme chamado "${dto.name.trim()}".`,
      );
    }
  }

  const profit =
    dto.budget && dto.revenue ? dto.revenue - dto.budget : existingMovie.profit;

  const updatedMovie = await this.prisma.movie.update({
    where: { id },
    data: {
      ...dto,
      profit,
      releaseDate,
      ...(s3ImageId && { s3ImageId }),
      ...(imageUrl && { imageUrl }),
    },
  });

  if (isOnOrAfterToday(releaseDate)) {
    await sendReleaseNotification(this.prisma, this.emailService, updatedMovie);
  }

  return updatedMovie;
}


async findAll(
  name?: string,
  genre?: string,
  startDate?: string,
  endDate?: string,
  page: number = 1,
  limit: number = 10,
) {
  const filters: any = {};

  if (name) filters.name = { contains: name, mode: 'insensitive' };
  if (genre) filters.genre = { equals: genre, mode: 'insensitive' };
  if (startDate && endDate)
    filters.releaseDate = { gte: new Date(startDate), lte: new Date(endDate) };

  const skip = (page - 1) * limit;

  const [movies, total] = await this.prisma.$transaction([
    this.prisma.movie.findMany({
      where: filters,
      orderBy: { releaseDate: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        genre: true,
        rating: true,
        imageUrl: true,
      },
    }),
    this.prisma.movie.count({ where: filters }),
  ]);

  return {
    data: movies,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}



  async findById(id: number, userId: number) {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Filme não encontrado');

    const isOwner = movie.createdBy === userId;
    return { ...movie, isOwner };
  }

  async deleteById(id: number, userId: number) {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Filme não encontrado');

    if (movie.createdBy !== userId) {
      throw new ForbiddenException('Você não tem permissão para deletar este filme.');
    }

    await this.prisma.movie.delete({ where: { id } });
    return { message: 'Filme deletado com sucesso' };
  }


}



