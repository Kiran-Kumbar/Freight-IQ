import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Shipment } from '../schemas/shipment.schema';
import { Truck } from '../schemas/truck.schema';
import { AiConversation } from '../schemas/ai-conversation.schema';
import { AnalyticsService } from '../analytics/analytics.service';
import { GoogleGenerativeAI, FunctionDeclaration, SchemaType } from '@google/generative-ai';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;

  constructor(
    @InjectModel(Shipment.name) private shipmentModel: Model<Shipment>,
    @InjectModel(Truck.name) private truckModel: Model<Truck>,
    @InjectModel(AiConversation.name) private aiConversationModel: Model<AiConversation>,
    private readonly analyticsService: AnalyticsService,
    private readonly configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY is not defined. AI functionality will fail.');
    }
    this.genAI = new GoogleGenerativeAI(apiKey || '');
  }

  // ── History Management ──────────────────────────────────────

  async getHistory(userId: string) {
    let convo = await this.aiConversationModel.findOne({ user: userId }).lean();
    return convo?.messages || [];
  }

  async clearHistory(userId: string) {
    await this.aiConversationModel.deleteOne({ user: userId });
  }

  // ── Tool Implementations ──────────────────────────────────────

  private async getIdleTrucks() {
    const trucks = await this.truckModel.find({ status: 'AVAILABLE' }).lean();
    return trucks.map(t => ({
      truckId: t._id,
      registrationNumber: t.registrationNumber,
      make: t.make,
      model: t.model,
      currentLocation: t.currentLocation
    }));
  }

  private async getDelayedShipments() {
    const now = new Date();
    const shipments = await this.shipmentModel.find({
      status: { $nin: ['DELIVERED', 'INVOICED', 'PAID', 'PENDING_ASSIGNMENT'] },
      estimatedDelivery: { $lt: now }
    }).lean();
    
    return shipments.map(s => ({
      shipmentId: s._id,
      shipmentNumber: s.shipmentNumber,
      status: s.status,
      originCity: s.origin?.city,
      destinationCity: s.destination?.city,
      estimatedDelivery: s.estimatedDelivery
    }));
  }

  private async getTopRoutes(limit: number = 5) {
    return this.analyticsService.getTopRoutes(limit);
  }

  private async getRevenueSummary() {
    return this.analyticsService.getRevenueSummary();
  }

  private async getDriverPerformance(limit: number = 3) {
    return this.analyticsService.getDriverPerformance(limit);
  }

  // ── Gemini Schema Definitions ─────────────────────────────────

  private getToolDeclarations(): FunctionDeclaration[] {
    return [
      {
        name: 'getIdleTrucks',
        description: 'Finds all currently idle or available trucks.',
        parameters: { type: SchemaType.OBJECT, properties: {} }
      },
      {
        name: 'getDelayedShipments',
        description: 'Finds active shipments that are delayed.',
        parameters: { type: SchemaType.OBJECT, properties: {} }
      },
      {
        name: 'getTopRoutes',
        description: 'Retrieves the top performing freight routes.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            limit: { type: SchemaType.INTEGER, description: 'Max number of routes.' }
          }
        }
      },
      {
        name: 'getRevenueSummary',
        description: 'Retrieves the all-time total revenue and growth.',
        parameters: { type: SchemaType.OBJECT, properties: {} }
      },
      {
        name: 'getDriverPerformance',
        description: 'Retrieves performance metrics for top drivers.',
        parameters: {
          type: SchemaType.OBJECT,
          properties: {
            limit: { type: SchemaType.INTEGER, description: 'Max number of drivers.' }
          }
        }
      }
    ];
  }

  // ── Main Query Execution ──────────────────────────────────────

  async *queryAssistantStream(userId: string, question: string) {
    const startTime = Date.now();
    this.logger.log(`[Timing] (a) Request received at 0ms`);
    
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 15000);
    
    try {
      let convo = await this.aiConversationModel.findOne({ user: userId });
      if (!convo) {
        convo = new this.aiConversationModel({ user: userId, messages: [] });
      }
      
      const history = convo.messages.slice(-10).map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const model = this.genAI.getGenerativeModel({ 
        model: 'gemini-3.5-flash',
        systemInstruction: "You are an AI Ops-Assistant for Freight-IQ. Fetch real data with tools. DO NOT make up data.",
        tools: [{ functionDeclarations: this.getToolDeclarations() }],
        generationConfig: { maxOutputTokens: 500 }
      });

      const chat = model.startChat({ history });

      this.logger.log(`[Timing] (b) First Gemini call started at ${Date.now() - startTime}ms`);
      const initialResult = await chat.sendMessageStream(question, { signal: abortController.signal });
      
      let fullText = '';
      let toolCall = null;
      let toolData = null;
      let firstTokenSent = false;

      for await (const chunk of initialResult.stream) {
        const calls = chunk.functionCalls && chunk.functionCalls();
        if (calls && calls.length > 0) {
          toolCall = calls[0];
          this.logger.log(`[Timing] (c) Function call detected (${toolCall.name}) at ${Date.now() - startTime}ms`);
        }
        const text = chunk.text();
        if (text) {
          fullText += text;
          if (!firstTokenSent) {
            this.logger.log(`[Timing] (f) First streamed token sent to client at ${Date.now() - startTime}ms`);
            firstTokenSent = true;
          }
          yield { type: 'text', content: text };
        }
      }

      if (toolCall) {
        const toolStart = Date.now();
        if (toolCall.name === 'getIdleTrucks') toolData = await this.getIdleTrucks();
        else if (toolCall.name === 'getDelayedShipments') toolData = await this.getDelayedShipments();
        else if (toolCall.name === 'getTopRoutes') toolData = await this.getTopRoutes((toolCall.args as any)?.limit || 5);
        else if (toolCall.name === 'getRevenueSummary') toolData = await this.getRevenueSummary();
        else if (toolCall.name === 'getDriverPerformance') toolData = await this.getDriverPerformance((toolCall.args as any)?.limit || 3);
        else {
          yield { type: 'error', content: 'Unknown tool requested.' };
          clearTimeout(timeoutId);
          return;
        }
        
        this.logger.log(`[Timing] (d) MongoDB tool query completed at ${Date.now() - startTime}ms (Took ${Date.now() - toolStart}ms)`);
        yield { type: 'data', data: toolData, toolUsed: toolCall.name };

        this.logger.log(`[Timing] (e) Second Gemini call (final narration) started at ${Date.now() - startTime}ms`);
        const followUpResult = await chat.sendMessageStream([{
          functionResponse: { name: toolCall.name, response: { result: toolData } }
        }], { signal: abortController.signal });

        for await (const chunk of followUpResult.stream) {
          const text = chunk.text();
          if (text) {
            fullText += text;
            if (!firstTokenSent) {
              this.logger.log(`[Timing] (f) First streamed token sent to client at ${Date.now() - startTime}ms`);
              firstTokenSent = true;
            }
            yield { type: 'text', content: text };
          }
        }
      }

      convo.messages.push({ role: 'user', text: question, timestamp: new Date() });
      convo.messages.push({
        role: 'model',
        text: fullText || '(Data table returned)',
        toolUsed: toolCall ? toolCall.name : null,
        data: toolData,
        timestamp: new Date()
      });
      await convo.save();

      this.logger.log(`[Timing] (g) Request fully complete at ${Date.now() - startTime}ms`);
    } catch (error: any) {
      this.logger.error(`Error during AI query: ${error.message}`, error.stack);
      if (error.name === 'AbortError') yield { type: 'error', content: 'Request timed out after 15 seconds.' };
      else yield { type: 'error', content: "I'm sorry, I encountered an error while processing your request." };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
