import { PrismaService } from '../../prisma/prisma.service';
import { EmailService } from '../../mail/mail.service';
import { Logger } from '@nestjs/common';

export async function sendReleaseNotification(
  prisma: PrismaService,
  emailService: EmailService,
  movie: any,
): Promise<void> {
  const logger = new Logger('sendReleaseNotification');

  try {
    const users = await prisma.user.findMany({
      where: { id: { not: movie.createdBy } },
      select: { email: true, name: true },
    });

    for (const user of users) {
      await emailService.sendMail(
        user.email,
        `🎬 Novo Lançamento: ${movie.name}`,
        `
          <div style="font-family: Arial, sans-serif; padding: 16px;">
            <h2>Olá ${user.name}!</h2>
            <p>O filme <strong>${movie.name}</strong> será lançado em breve!</p>
            <p><strong>Data de lançamento:</strong> ${new Date(
              movie.releaseDate,
            ).toLocaleDateString('pt-BR')}</p>
            <p><strong>Gênero:</strong> ${movie.genre}</p>
            <p><strong>Descrição:</strong> ${movie.description}</p>
            ${
              movie.trailerUrl
                ? `<p><a href="${movie.trailerUrl}" target="_blank">Assista o trailer</a></p>`
                : ''
            }
            <hr/>
            <small>Enviado automaticamente por Cubos Movies 🎥</small>
          </div>
        `,
      );
    }

    logger.log(`E-mails enviados com sucesso para ${users.length} usuários.`);
  } catch (error) {
    logger.error('Erro ao enviar e-mails de notificação:', error);
  }
}
