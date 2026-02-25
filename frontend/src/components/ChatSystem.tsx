import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { api } from '../lib/api';
import { echo } from '../lib/echo';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  Send, 
  MessageSquare, 
  Users, 
  Search, 
  MoreVertical,
  Paperclip,
  Smile,
  Circle,
  Plus
} from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

export function ChatSystem() {
  const { organization, user } = useStore();
  const [channels, setChannels] = useState<any[]>([]);
  const [activeChannel, setActiveChannel] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch Channels
  useEffect(() => {
    if (!organization?.id) return;
    const fetchChannels = async () => {
      try {
        const res = await api.get('/chat/channels');
        setChannels(res.data);
        if (res.data.length > 0 && !activeChannel) {
          setActiveChannel(res.data[0]);
        }
      } catch (err) {
        console.error("Fetch channels error:", err);
      }
    };
    fetchChannels();
  }, [organization?.id]);

  // Fetch Messages and Listen for new ones
  useEffect(() => {
    if (!activeChannel?.id) return;

    const fetchMessages = async () => {
      try {
        const res = await api.get(`/chat/channels/${activeChannel.id}/messages`);
        setMessages(res.data);
      } catch (err) {
        console.error("Fetch messages error:", err);
      }
    };

    fetchMessages();

    const channel = echo.private(`channel.${activeChannel.id}`)
      .listen('MessageSent', (e: any) => {
        setMessages(prev => [...prev, e.message]);
      });

    return () => {
      echo.leave(`channel.${activeChannel.id}`);
    };
  }, [activeChannel?.id]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChannel || !user) return;

    const content = newMessage;
    setNewMessage('');

    try {
      const res = await api.post(`/chat/channels/${activeChannel.id}/messages`, { content });
      setMessages(prev => [...prev, res.data]);
    } catch (err) {
      console.error("Message send error:", err);
    }
  };

  return (
    <div className="flex h-[calc(100vh-14rem)] overflow-hidden rounded-2xl border bg-card/50 shadow-sm">
      {/* Sidebar: Channel List */}
      <div className="w-80 border-r flex flex-col bg-muted/20">
        <div className="p-6 border-b space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight">Communications</h2>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input 
              placeholder="Search manifold..." 
              className="pl-9 h-9 text-xs bg-background/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {channels
            .filter(c => c.name?.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((channel) => (
            <button
              key={channel.id}
              onClick={() => setActiveChannel(channel)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group",
                activeChannel?.id === channel.id 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                  : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "h-10 w-10 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors",
                activeChannel?.id === channel.id ? "bg-white/20" : "bg-muted shadow-inner"
              )}>
                {channel.name?.charAt(0).toUpperCase() || '#'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs truncate uppercase tracking-widest">{channel.name}</p>
                <p className={cn(
                  "text-[10px] truncate opacity-70",
                  activeChannel?.id === channel.id ? "text-primary-foreground" : "text-muted-foreground"
                )}>
                  {channel.last_message || 'No recent activity'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main: Chat View */}
      <div className="flex-1 flex flex-col bg-background">
        {activeChannel ? (
          <>
            {/* Header */}
            <div className="h-20 border-b flex items-center justify-between px-8 bg-card/30">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <span className="font-bold text-sm">{activeChannel.name?.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight">{activeChannel.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Circle className="h-2 w-2 fill-emerald-500 text-emerald-500" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Link</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <Users className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth"
            >
              <div className="flex flex-col gap-6">
                {messages.map((msg, idx) => {
                  const isMe = msg.user_id === user?.id;
                  const showHeader = idx === 0 || messages[idx - 1].user_id !== msg.user_id;
                  
                  return (
                    <div key={msg.id} className={cn(
                      "flex flex-col max-w-[80%]",
                      isMe ? "self-end" : "self-start"
                    )}>
                      {showHeader && !isMe && (
                        <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1 ml-1">
                          {msg.user?.first_name} {msg.user?.last_name}
                        </span>
                      )}
                      <div className={cn(
                        "rounded-2xl p-4 text-sm shadow-sm transition-all hover:shadow-md",
                        isMe 
                          ? "bg-primary text-primary-foreground rounded-tr-none" 
                          : "bg-muted/50 border rounded-tl-none"
                      )}>
                        {msg.content}
                      </div>
                      <span className={cn(
                        "text-[8px] font-bold uppercase tracking-wider text-muted-foreground mt-1.5 px-1 opacity-60",
                        isMe ? "text-right" : "text-left"
                      )}>
                        {format(new Date(msg.created_at), 'HH:mm')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Input */}
            <div className="p-6 bg-card/30 border-t">
              <form onSubmit={sendMessage} className="relative group">
                <div className="flex items-center gap-3 bg-background border-2 border-muted/60 focus-within:border-primary/40 rounded-2xl p-2 transition-all shadow-inner">
                  <Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted-foreground hover:text-primary">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Input 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Transmit data to manifold..."
                    className="border-none focus-visible:ring-0 px-0 h-9 bg-transparent"
                  />
                  <div className="flex items-center gap-1 shrink-0 px-2">
                    <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary">
                      <Smile className="h-4 w-4" />
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={!newMessage.trim()}
                      className="h-9 w-9 shrink-0 rounded-xl shadow-lg shadow-primary/20"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </form>
              <p className="text-[9px] text-center mt-3 font-bold uppercase tracking-[0.2em] text-muted-foreground/60 italic">
                Secure end-to-end organizational encrypted channel
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-40">
            <div className="h-24 w-24 rounded-3xl bg-muted flex items-center justify-center mb-6">
              <MessageSquare className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold tracking-tight">Access Link Standby</h3>
            <p className="text-xs uppercase tracking-widest font-bold mt-2 text-muted-foreground">Select a channel from the directory to begin transmission</p>
          </div>
        )}
      </div>
    </div>
  );
}
