import { IsNotEmpty, IsString } from 'class-validator';

export class TokenDto {
  @IsString({ message: 'O refresh_token deve ser uma string' })
  @IsNotEmpty({ message: 'O campo refresh_token é obrigatório' })
  refresh_token: string;
}
