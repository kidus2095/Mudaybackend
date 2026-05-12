import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private resend: Resend;

  constructor() {
    if (!process.env.RESEND_API_KEY) {
      console.error('⚠️ RESEND_API_KEY is not defined in environment variables!');
    }
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async sendWelcomeEmail(to: string, name: string, email: string, password: string, courseTitle: string) {
    try {
      const result = await this.resend.emails.send({
        from: 'Muday Studio <onboarding@resend.dev>',   // ← Test sender
        to: [to],
        subject: 'Welcome to Muday Studio - Your Login Credentials',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #c9a84c;">Welcome to Muday Studio!</h2>
            <p>Dear ${name},</p>
            <p>Your enrollment for <strong>${courseTitle}</strong> has been approved.</p>
            
            <h3>Your Login Credentials:</h3>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
            
            <p style="color: #e24b4a; font-weight: bold;">
              Please change your password after your first login for security.
            </p>
            
            <p>Login here: <a href="https://mudaystudio.com/login">mudaystudio.com/login</a></p>
          </div>
        `,
      });

      console.log('Resend API Response:', result);
      return result;
    } catch (error: any) {
      console.error('Resend Error Details:', {
        message: error.message,
        statusCode: error.statusCode,
        name: error.name,
      });
      throw error;   
    }
  }
}