import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class Chat implements OnInit {
  @ViewChild('chatContainer') chatContainer!: ElementRef;
  
  messages: ChatMessage[] = [];
  currentMessage: string = '';
  isLoading: boolean = false;
  private authService = new AuthService();

  ngOnInit() {
    // Add welcome message
    this.messages.push({
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. How can I help you today?',
      timestamp: new Date()
    });
  }

  async sendMessage() {
    if (!this.currentMessage.trim() || this.isLoading) return;

    const userMessage = this.currentMessage.trim();
    this.currentMessage = '';

    // Add user message
    this.messages.push({
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    });

    this.isLoading = true;
    this.scrollToBottom();

    try {
      // Call AI API
      const response = await this.callAI(userMessage);
      
      // Add AI response
      this.messages.push({
        role: 'assistant',
        content: response,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('AI Error:', error);
      this.messages.push({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again later.',
        timestamp: new Date()
      });
    } finally {
      this.isLoading = false;
      this.scrollToBottom();
    }
  }

  async callAI(userMessage: string): Promise<string> {
    // Groq API (Free tier: 14,400 requests/day)
    // Get free API key from: https://console.groq.com/
    // IMPORTANT: Replace with your own API key or use environment variables
    // For production, use environment variables: process.env['GROQ_API_KEY']
    const apiKey = ''; // Add your Groq API key here or use environment variables
    
    try {
      // Build conversation context
      const conversationHistory = this.messages
        .slice(-6) // Last 6 messages for context
        .map(msg => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        }));

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant', // Free, fast model
          messages: [
            {
              role: 'system',
              content: 'You are a helpful AI assistant for a university portal. Help users with questions about fees, profile, payments, and general portal navigation. Keep responses concise and friendly.'
            },
            ...conversationHistory,
            {
              role: 'user',
              content: userMessage
            }
          ],
          temperature: 0.7,
          max_tokens: 512
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || 'API request failed');
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || 'I received your message but had trouble processing it.';
    } catch (error) {
      console.warn('Groq API error, using enhanced mock response:', error);
      return this.getEnhancedMockResponse(userMessage);
    }
  }

  getEnhancedMockResponse(userMessage: string): string {
    // Enhanced mock responses that work without API key
    // This provides a functional chatbot experience for demo purposes
    const lowerMessage = userMessage.toLowerCase().trim();
    
    // Greetings
    if (lowerMessage.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/)) {
      return 'Hello! 👋 I\'m your AI assistant for the university portal. I can help you with questions about fees, payments, profile management, and navigating the portal. What would you like to know?';
    }
    
    // Fees and Payments
    if (lowerMessage.match(/(fee|payment|invoice|tuition|pay|balance|outstanding|due)/)) {
      return 'For fee and payment inquiries:\n\n• View your invoices in the "Student Fees" section\n• Pay invoices using saved payment methods or bank transfer\n• Check payment history to see past transactions\n• Print payment orders before heading to the bank\n\nYou can access all of this from the Student Fees page in the sidebar.';
    }
    
    // Profile
    if (lowerMessage.match(/(profile|account|settings|password|email|picture|photo|avatar)/)) {
      return 'Profile Management:\n\n• Update your personal information in the Profile section\n• Change your password or email address\n• Upload or change your profile picture\n• Manage your saved payment methods\n\nNavigate to Profile from the sidebar to get started.';
    }
    
    // Navigation/Help
    if (lowerMessage.match(/(help|how|what|where|navigate|guide|assist|support)/)) {
      return 'I can help you with:\n\n📚 **Student Services**: View and pay fees, check payment history\n👤 **Profile**: Manage your account settings and payment methods\n💼 **Admin Tools**: Payroll and budget management (admin only)\n\nUse the sidebar to navigate between sections. Feel free to ask me specific questions!';
    }
    
    // Questions
    if (lowerMessage.includes('?')) {
      if (lowerMessage.match(/(how to|how do|how can)/)) {
        return 'I\'d be happy to help! Could you be more specific about what you\'d like to do? For example:\n• "How do I pay my fees?"\n• "How do I change my password?"\n• "How do I view my invoices?"';
      }
      return 'That\'s a great question! For specific help, you can:\n\n1. Check the relevant section in the sidebar\n2. Look for help icons or tooltips\n3. Contact the administration for complex issues\n\nWhat specific feature would you like help with?';
    }
    
    // Thank you
    if (lowerMessage.match(/(thank|thanks|appreciate|grateful)/)) {
      return 'You\'re welcome! 😊 If you need any other assistance with the portal, feel free to ask. Have a great day!';
    }
    
    // Goodbye
    if (lowerMessage.match(/(bye|goodbye|see you|farewell|exit|quit)/)) {
      return 'Goodbye! 👋 Feel free to come back anytime if you need help with the portal.';
    }
    
    // Default response
    return 'I understand you\'re asking about "' + userMessage + '". For the best assistance:\n\n• **Fees/Payments**: Check the Student Fees section\n• **Account Settings**: Visit your Profile page\n• **General Help**: Use the navigation menu in the sidebar\n\nCan you provide more details about what you need help with?';
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}

