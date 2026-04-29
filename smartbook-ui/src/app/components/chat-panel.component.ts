import { Component, Input, ViewChild, ElementRef, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-chat-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container" [class.open]="isOpen">
      <button class="chat-toggle glass" (click)="toggleChat()">
        <span *ngIf="!isOpen">💬</span>
        <span *ngIf="isOpen">✕</span>
      </button>

      <div class="chat-window glass animate-fade" *ngIf="isOpen">
        <div class="chat-header">
          <div class="status-dot"></div>
          <div class="title">
            <strong>SmartBook AI</strong>
            <small>Online & Ready</small>
          </div>
          <button (click)="clearHistory()" class="btn-clear" title="Clear History">🧹</button>
        </div>

        <div class="chat-messages" #scrollMe>
          <div class="message animate-fade" *ngFor="let m of messages" [class.user]="m.role === 'user'">
            <div class="bubble">{{ m.message }}</div>
          </div>
          <div class="message" *ngIf="isTyping">
            <div class="bubble typing">
              <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            </div>
          </div>
        </div>

        <div class="chat-input">
          <input [(ngModel)]="userInput" (keyup.enter)="sendMessage()" placeholder="Ask about services or bookings..." [disabled]="isTyping">
          <button (click)="sendMessage()" [disabled]="!userInput.trim() || isTyping">🚀</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container { position: fixed; bottom: 30px; right: 30px; z-index: 1000; font-family: 'Inter', sans-serif; }
    .chat-toggle { width: 60px; height: 60px; border-radius: 50%; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 24px; box-shadow: 0 10px 25px rgba(99, 102, 241, 0.4); background: #6366f1; color: white; transition: 0.3s; }
    .chat-toggle:hover { transform: scale(1.1) rotate(5deg); }
    
    .chat-window { position: absolute; bottom: 80px; right: 0; width: 380px; height: 550px; border-radius: 24px; display: flex; flex-direction: column; overflow: hidden; }
    .chat-header { padding: 20px; background: rgba(255,255,255,0.8); display: flex; align-items: center; gap: 12px; border-bottom: 1px solid rgba(0,0,0,0.05); }
    .status-dot { width: 10px; height: 10px; background: #10b981; border-radius: 50%; box-shadow: 0 0 10px #10b981; }
    .title { flex: 1; display: flex; flex-direction: column; }
    .title strong { font-size: 14px; color: #1e293b; }
    .title small { font-size: 11px; color: #64748b; }
    .btn-clear { background: none; border: none; cursor: pointer; font-size: 16px; opacity: 0.6; transition: 0.2s; }
    .btn-clear:hover { opacity: 1; transform: scale(1.1); }

    .chat-messages { flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 15px; scroll-behavior: smooth; background: rgba(255,255,255,0.5); }
    .message { display: flex; width: 100%; }
    .message.user { justify-content: flex-end; }
    .bubble { max-width: 80%; padding: 12px 16px; border-radius: 18px; font-size: 14px; line-height: 1.5; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
    .message:not(.user) .bubble { background: white; color: #1e293b; border-bottom-left-radius: 4px; }
    .message.user .bubble { background: #6366f1; color: white; border-bottom-right-radius: 4px; }
    
    .chat-input { padding: 15px; display: flex; gap: 10px; background: white; border-top: 1px solid rgba(0,0,0,0.05); }
    .chat-input input { flex: 1; border: none; padding: 10px 15px; border-radius: 12px; background: #f1f5f9; font-size: 14px; }
    .chat-input input:focus { outline: none; background: #e2e8f0; }
    .chat-input button { background: #6366f1; color: white; border: none; width: 40px; height: 40px; border-radius: 10px; cursor: pointer; transition: 0.2s; }
    .chat-input button:disabled { opacity: 0.5; }
    
    .typing .dot { display: inline-block; width: 6px; height: 6px; background: #94a3b8; border-radius: 50%; margin: 0 2px; animation: bounce 1s infinite; }
    .typing .dot:nth-child(2) { animation-delay: 0.2s; }
    .typing .dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes bounce { 0%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-5px); } }

    @media (max-width: 480px) {
      .chat-window { width: calc(100vw - 40px); height: calc(100vh - 150px); right: -10px; }
    }
  `]
})
export class ChatPanelComponent implements OnInit {
  @Input() contextData: string = "";
  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  isOpen = false;
  messages: any[] = [];
  userInput = '';
  isTyping = false;
  sessionId = '';

  constructor(private api: ApiService, private auth: AuthService, private cdr: ChangeDetectorRef, private zone: NgZone) {
    this.sessionId = 'session_' + Math.random().toString(36).substring(7);
  }

  ngOnInit() {
    this.api.getChatHistory(this.sessionId).subscribe(res => {
      this.messages = res;
      this.scrollToBottom();
    });
  }

  toggleChat() { this.isOpen = !this.isOpen; if (this.isOpen) this.scrollToBottom(); }

  async sendMessage() {
    if (!this.userInput.trim()) return;

    const userMsg = this.userInput;
    console.log('💬 User message:', userMsg);
    
    this.messages.push({ role: 'user', message: userMsg });
    this.userInput = '';
    this.isTyping = true;
    this.scrollToBottom();

    try {
      const url = `${this.api.fastApiUrl}/ai/chat/stream`;
      console.log('🚀 ATTEMPTING FETCH TO:', url);
      
      const payload = {
        session_id: this.sessionId,
        message: userMsg,
        context_data: this.contextData
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.auth.getToken()}`
        },
        body: JSON.stringify(payload)
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ API Error:', errorData);
        throw new Error(errorData.detail || 'Failed to connect to AI');
      }

      this.isTyping = false;
      this.cdr.detectChanges();

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let aiMsgObj = { role: 'ai', message: '' };
      this.messages.push(aiMsgObj);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          this.zone.run(() => {
            aiMsgObj.message += chunk;
            this.messages = [...this.messages]; // Force change detection trigger
            this.cdr.detectChanges();
            this.scrollToBottom();
          });
        }
      }
    } catch (err: any) {
      console.error('🔥 CRITICAL CHAT ERROR:', err);
      this.isTyping = false;
      this.messages.push({ role: 'ai', message: 'I am currently having trouble connecting: ' + err.message });
    }
  }

  clearHistory() {
    if (confirm('Clear chat history?')) {
      this.messages = [];
      // In a real app, also call backend to clear history
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
      } catch (err) { }
    }, 100);
  }
}
