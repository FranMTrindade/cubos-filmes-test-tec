import { Module } from '@nestjs/common';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AwsModule } from '../aws/aws.module';
import { AuthModule } from '../auth/auth.module';
import { EmailModule } from 'src/mail/mail.module';

@Module({
  imports: [PrismaModule, AwsModule, AuthModule, EmailModule],
  controllers: [MoviesController],
  providers: [MoviesService],
})
export class MoviesModule {}
