import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { DjeToken } from '../../entities/dje-token.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class DjeAuthService {
    private readonly logger = new Logger(DjeAuthService.name);
    private readonly tokenCache = new Map<number, string>();

    constructor(
        private readonly httpService: HttpService,
        @InjectRepository(DjeToken)
        private readonly tokenRepository: Repository<DjeToken>,
        private readonly configService: ConfigService,
    ) { }

    async authenticate(): Promise<DjeToken> {
        const tokenEndpoint = this.configService.get<string>('DJE_TOKEN_ENDPOINT');
        const clientId = this.configService.get<string>('DJE_CLIENT_ID');
        const clientSecret = this.configService.get<string>('DJE_CLIENT_SECRET');

        const params = new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: clientId,
            client_secret: clientSecret,

        });

        try {
            const response = await firstValueFrom(
                this.httpService.post(tokenEndpoint, params.toString(), {
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                }),
            );

            const { access_token, expires_in, refresh_expires_in, refresh_token } = response.data;

            await this.tokenRepository.clear();
            this.tokenCache.clear();
           
            const hashedAccessToken = await bcrypt.hash(access_token, 10);

            const token = this.tokenRepository.create({
                accessToken: hashedAccessToken,
                expiresAt: new Date(Date.now() + expires_in * 1000),
                refreshTokenExpiresAt: refresh_expires_in ? new Date(Date.now() + refresh_expires_in * 1000) : null,
                refreshToken: refresh_token,
            });

            const savedToken = await this.tokenRepository.save(token);
            
            this.tokenCache.set(savedToken.id, access_token);

            return savedToken;
        } catch (error) {
            this.logger.error('Erro ao autenticar no DJE', {
                message: error.message,
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                endpoint: tokenEndpoint,
            });
            throw new UnauthorizedException('Falha na autenticação com DJE');
        }
    }

    async getValidAccessToken(): Promise<string> {
        const token = await this.tokenRepository.find({
            order: { createdAt: 'DESC' },
            take: 1,
        });

        if (!token) {
            throw new UnauthorizedException('Token não encontrado. Faça login primeiro.');
        }

        if (new Date() < token[0].expiresAt) {
            const originalToken = this.tokenCache.get(token[0].id);
            if (!originalToken) {
                
                this.logger.warn('Token não encontrado no cache. Autenticando novamente...');
                await this.authenticate();

                const newToken = await this.tokenRepository.findOne({
                    order: { createdAt: 'DESC' },
                });
                const cachedToken = this.tokenCache.get(newToken.id);
                if (!cachedToken) {
                    throw new UnauthorizedException('Erro ao recuperar token após autenticação.');
                }
                return cachedToken;
            }
            return originalToken;
        }

        this.logger.log('Access token expirado...');
        throw new UnauthorizedException('Token expirado. Renove o token.');
    }

    async getTenantId(): Promise<string> {
        const accessToken = await this.getValidAccessToken();
        const djeGatewayUrl = this.configService.get<string>('DJE_GATEWAY_URL');
        const fullUrl = `${djeGatewayUrl}/domicilio-eletronico/api/v1/eu`;

        const headers = {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        }

        try {
            const response = await firstValueFrom(
                this.httpService.get(fullUrl, { headers, responseType: 'json' }),
            );
            
            
            return response.data.pessoa?.tenantId || response.data.perfis?.[0]?.tenantId;
        } catch (error) {
            this.logger.error('Erro ao obter tenantId', error);
            throw new UnauthorizedException('Falha ao obter tenantId');
        }
    }

    async makeAuthenticatedRequest(
        method: 'get' | 'post' | 'put' | 'patch' | 'delete',
        endpoint: string,
        tenantId?: string,
        data?: any,
        cpfUser?: string,
    ): Promise<any> {
        const accessToken = await this.getValidAccessToken();
        const djeGatewayUrl = this.configService.get<string>('DJE_GATEWAY_URL');
        const fullUrl = `${djeGatewayUrl}${endpoint}`;

        const headers = {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'TenantId': tenantId,
        }

        try {
            let response;
            if (method === 'get' || method === 'delete') {
                response = await firstValueFrom(
                    this.httpService[method](fullUrl, { headers }),
                );
            } else {
                response = await firstValueFrom(
                    this.httpService[method](fullUrl, data, { headers }),
                );
            }
            return response.data;
        } catch (error) {
            if (error.response?.status === 401) {
                this.logger.log('Token inválido, renovando e tentando novamente...');
                const newAccessToken = await this.getValidAccessToken();
                const retryHeaders = {
                    Authorization: `Bearer ${newAccessToken}`,
                    'Content-Type': 'application/json',
                    'TenantId': tenantId,
                }
                let retryResponse;
                if (method === 'get' || method === 'delete') {
                    retryResponse = await firstValueFrom(
                        this.httpService[method](fullUrl, { headers: { ...headers, ...retryHeaders } }),
                    );
                } else {
                    retryResponse = await firstValueFrom(
                        this.httpService[method](fullUrl, data, { headers: { ...headers, ...retryHeaders } }),
                    );
                }
                return retryResponse.data;
            }
            throw error;
        }
    }


    async clearTokens(): Promise<void> {
        await this.tokenRepository.delete({});
        this.tokenCache.clear();
    }
}