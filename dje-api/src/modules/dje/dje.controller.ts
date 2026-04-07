import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, HttpCode } from '@nestjs/common';
import { DjeService } from './dje.service';
import { DjeAuthService } from './dje.auth.service';

@Controller('dje')
export class DjeController {
  constructor(
    private readonly djeService: DjeService,
    private readonly djeAuthService: DjeAuthService
  ) { }

  @Post('test/auth')
  @HttpCode(HttpStatus.OK)
  async testAuth() {
    try {
      const token = await this.djeAuthService.authenticate();
      return {
        success: true,
        message: 'Authentication successful',
        token: {
          id: token.id,
          accessToken: token.accessToken,
          refreshToken: token.refreshToken,
          expiresAt: token.expiresAt,
          refreshTokenExpiresAt: token.refreshTokenExpiresAt,
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erro ao autenticar',
        error: error.response?.data || error.message,
      };
    }
  }
  
  @Get('web/eu')
  @HttpCode(HttpStatus.OK)
  async getAccountInfo() {
    try {
      const tenantId = await this.djeAuthService.getTenantId();
      return {
        success: true,
        message: 'TenantId obtido com sucesso',
        tenantId: tenantId,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erro ao obter informações da conta',
        error: error.response?.data || error.message,
      };
    }
  }

  @Get('notificacoes')
  @HttpCode(HttpStatus.OK)
  async getNotificacoes() {
    try {
      const tenantId = await this.djeAuthService.getTenantId();
      const notificacoes = await this.djeService.getNotificacoes(tenantId);
      return {
        success: true,
        message: 'Noitficações obtidas com sucesso',
        notificacoes: notificacoes,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erro ao obter notificações',
        error: error.response?.data || error.message,
      };
    }
  }

  @Get('comunicacoes-processuais')
  @HttpCode(HttpStatus.OK)
  async getComunicacoesProcessuais() {
    try {
      const tenantId = await this.djeAuthService.getTenantId();
      const comunicacoes = await this.djeService.getComunicacoesProcessuais(tenantId);

      return {
        success: true,
        message: 'Comunicações processuais obtidas com sucesso',
        comunicacoes: comunicacoes,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erro ao obter comunicações processuais',
        error: error.response?.data || error.message,
      };
    }
  }
}
