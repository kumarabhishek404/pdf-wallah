import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsString, Length } from 'class-validator';
import { ChatService } from './chat.service';

class ChatDto {
  @IsString()
  @Length(2, 400)
  message!: string;
}

@Controller('help')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('chat')
  chatMessage(@Body() dto: ChatDto) {
    return this.chat.answer(dto.message);
  }
}
