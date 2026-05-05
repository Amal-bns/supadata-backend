import { Component, OnInit } from '@angular/core';
import { ChatService } from '../service/chat.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {
  messages: { sender: string; text: string }[] = [];
  messageInput: string = '';
  name: string = '';
  email: string = '';

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    this.messages.push({
      sender: 'AI',
      text: 'Bonjour! Comment puis-je vous aider ?'
    });
  }

  sendMessage(): void {
    if (!this.name.trim() || !this.email.trim()) {
      alert('Veuillez remplir nom et email');
      return;
    }

    const trimmedMessage = this.messageInput.trim();
    if (!trimmedMessage) {
      return;
    }

    this.messages.push({
      sender: 'USER',
      text: trimmedMessage
    });

    const payload = {
      message: trimmedMessage,
      name: this.name.trim(),
      email: this.email.trim()
    };

    this.chatService.sendMessage(payload).subscribe({
      next: (res: any) => {
        this.messages.push({
          sender: 'AI',
          text: res?.response || 'Aucune reponse recue du serveur.'
        });
      },
      error: () => {
        this.messages.push({
          sender: 'AI',
          text: 'Le serveur est indisponible pour le moment.'
        });
      }
    });

    this.messageInput = '';
  }
}
