import { Controller, Post, Get, Delete, Body, UseGuards, Req, Logger, Sse } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../schemas/user.schema';
import { Throttle } from '@nestjs/throttler';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { Observable } from 'rxjs';

class QueryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  question: string;
}

@Controller('ai')
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(private readonly aiService: AiService) {}

  @Get('history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.DISPATCHER)
  async getHistory(@Req() req: any) {
    const userId = req.user?.userId;
    return this.aiService.getHistory(userId);
  }

  @Delete('history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.DISPATCHER)
  async clearHistory(@Req() req: any) {
    const userId = req.user?.userId;
    await this.aiService.clearHistory(userId);
    return { success: true };
  }

  @Post('query')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.DISPATCHER)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Sse()
  queryAssistantStream(@Body() queryDto: QueryDto, @Req() req: any): Observable<MessageEvent> {
    const userId = req.user?.userId;
    this.logger.log(`Received streaming query from user ${userId}: "${queryDto.question}"`);
    
    return new Observable((subscriber) => {
      (async () => {
        try {
          const generator = this.aiService.queryAssistantStream(userId, queryDto.question);
          for await (const chunk of generator) {
            subscriber.next({
              data: chunk,
            } as MessageEvent);
          }
        } catch (err) {
          this.logger.error('Error in SSE stream', err);
          subscriber.next({ data: { type: 'error', content: 'Stream interrupted.' } } as MessageEvent);
        } finally {
          subscriber.complete();
        }
      })();
    });
  }

  @Post('test-stream')
  @Sse()
  testStream(@Body() queryDto: QueryDto): Observable<MessageEvent> {
    // using a dummy user id for test
    const userId = "000000000000000000000000";
    return new Observable((subscriber) => {
      (async () => {
        try {
          const generator = this.aiService.queryAssistantStream(userId, queryDto.question);
          for await (const chunk of generator) {
            subscriber.next({ data: chunk } as MessageEvent);
          }
        } finally {
          subscriber.complete();
        }
      })();
    });
  }
}
