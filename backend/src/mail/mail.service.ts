import { Injectable, Logger } from '@nestjs/common';
import sgMail from '@sendgrid/mail';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('SENDGRID_API_KEY');
    const fromEmail = this.config.get<string>('SENDGRID_FROM_EMAIL');

    if (!apiKey) {
      throw new Error('SENDGRID_API_KEY não configurada no arquivo .env');
    }
    if (!fromEmail) {
      throw new Error('SENDGRID_FROM_EMAIL não configurado no arquivo .env');
    }

    sgMail.setApiKey(apiKey);
    this.logger.log(`SendGrid configurado com o e-mail remetente: ${fromEmail}`);
  }

  async sendMail(to: string, subject: string, html: string): Promise<void> {
    const fromEmail = this.config.get<string>('SENDGRID_FROM_EMAIL')!;
    const msg = {
      to,
      from: fromEmail,
      subject,
      html,
    };

    try {
      await sgMail.send(msg);
      this.logger.log(`E-mail enviado com sucesso para ${to}`);
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail para ${to}`,
        error.response?.body || error,
      );
    }
  }
}
