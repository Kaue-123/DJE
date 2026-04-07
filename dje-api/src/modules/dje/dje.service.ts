import { Injectable } from '@nestjs/common';
import { CreateDjeDto } from './dto/create-dje.dto';
import { UpdateDjeDto } from './dto/update-dje.dto';
import { DjeAuthService } from './dje.auth.service';

@Injectable()
export class DjeService {

  constructor(private readonly djeAuthService: DjeAuthService) {}

  async getAccountInfo(tenantId: string, cpfUser?: string) { 
    return this.djeAuthService.makeAuthenticatedRequest(
      'get', '/domicilio-eletronico/api/v1/eu',
      tenantId,
      undefined,
      cpfUser
    );
  }

  async getNotificacoes(tenantId: string, cpfUser?: string) {
    return this.djeAuthService.makeAuthenticatedRequest(
      'get','/domicilio-eletronico/api/v1/notificacoes',
      tenantId,
      undefined,
      cpfUser
    );
  }

  async getComunicacoesProcessuais(tenantId: string, cpfUser?: string, initialDate?: string, finalDate?: string) { 
    const queryParams = new URLSearchParams();
    if (initialDate) {
      queryParams.append('initialDate', initialDate);
    }
    if (finalDate) {
      queryParams.append('finalDate', finalDate);
    }
    return this.djeAuthService.makeAuthenticatedRequest(
      'get', '/domicilio-eletronico/web/comunicacoes/qtd-em-curso',
      tenantId,
      undefined,
      cpfUser
    );
  }

  create(createDjeDto: CreateDjeDto) {
    return 'This action adds a new dje';
  }

  findAll() {
    return `This action returns all dje`;
  }

  findOne(id: number) {
    return `This action returns a #${id} dje`;
  }

  update(id: number, updateDjeDto: UpdateDjeDto) {
    return `This action updates a #${id} dje`;
  }

  remove(id: number) {
    return `This action removes a #${id} dje`;
  }
}
