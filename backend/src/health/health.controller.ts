import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import Redis from 'ioredis';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../auth/roles.decorator';

@ApiTags('Health')
@Controller()
export class HealthController {
  private redisClient: Redis;

  constructor(
    @InjectConnection() private readonly mongoConnection: Connection,
    private readonly configService: ConfigService,
  ) {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    // Initialize Redis lazily so it doesn't crash the app if Redis is down immediately on boot
    // but the ping will attempt to connect.
    this.redisClient = new Redis(redisUrl, { 
      lazyConnect: false,
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => {
        if (times > 1) {
          return null; // Stop retrying
        }
        return 200;
      }
    });
  }

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Basic health check (DB + Redis)' })
  async checkHealth() {
    let dbStatus = 'down';
    let redisStatus = 'down';

    try {
      // Check Mongo
      if (this.mongoConnection.readyState === 1) {
        dbStatus = 'up';
      }

      // Check Redis
      const redisPing = await this.redisClient.ping();
      if (redisPing === 'PONG') {
        redisStatus = 'up';
      }

      if (dbStatus === 'down' || redisStatus === 'down') {
        throw new Error('One or more dependencies are down');
      }

    } catch (error) {
      throw new HttpException(
        {
          status: 'error',
          error: error.message,
          dependencies: {
            database: dbStatus,
            redis: redisStatus,
          },
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return {
      status: 'ok',
      dependencies: {
        database: dbStatus,
        redis: redisStatus,
      },
    };
  }

  @Public()
  @Get('ready')
  @ApiOperation({ summary: 'Readiness check' })
  async checkReady() {
    try {
      if (this.mongoConnection.readyState !== 1) {
        throw new Error('Database not ready');
      }
      
      const redisPing = await this.redisClient.ping();
      if (redisPing !== 'PONG') {
        throw new Error('Redis not ready');
      }
    } catch (error) {
      throw new HttpException(
        {
          status: 'not_ready',
          error: error.message,
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return {
      status: 'ready',
    };
  }
}
