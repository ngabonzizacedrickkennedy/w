"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail, Clock, CheckCircle2 } from "lucide-react";
import { contactService } from "@/services/contactService";
import type { ContactMessage } from "@/services/contactService";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatDistanceToNow } from "date-fns";

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    loadMessages();
  }, [filter]);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const data = filter === "unread" 
        ? await contactService.getUnreadMessages()
        : await contactService.getAllMessages();
      setMessages(data);
    } catch (error) {
      console.error("Failed to load messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await contactService.markMessageAsRead(id);
      loadMessages();
      if (selectedMessage?.id === id) {
        setSelectedMessage({ ...selectedMessage, isRead: true });
      }
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Contact Messages</h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            Manage messages from users via contact form
          </p>
        </div>
        <Badge variant={unreadCount > 0 ? "destructive" : "secondary"}>
          {unreadCount} Unread
        </Badge>
      </div>

      <div className="flex gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
        >
          All Messages ({messages.length})
        </Button>
        <Button
          variant={filter === "unread" ? "default" : "outline"}
          onClick={() => setFilter("unread")}
        >
          Unread ({unreadCount})
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : messages.length === 0 ? (
        <Alert>
          <MessageSquare className="h-4 w-4" />
          <AlertDescription>
            {filter === "unread" ? "No unread messages" : "No messages yet"}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {messages.map((message) => (
              <Card
                key={message.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedMessage?.id === message.id
                    ? "ring-2 ring-primary"
                    : ""
                } ${!message.isRead ? "bg-blue-50 dark:bg-blue-950/20" : ""}`}
                onClick={() => setSelectedMessage(message)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                      <span className="font-semibold">{message.name}</span>
                    </div>
                    {!message.isRead && (
                      <Badge variant="destructive" className="text-xs">
                        New
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium mb-1">{message.subject}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2">{message.email}</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 line-clamp-2">
                    {message.message}
                  </p>
                  <div className="flex items-center gap-2 mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(message.createdAt), {
                      addSuffix: true,
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div>
            {selectedMessage ? (
              <Card className="sticky top-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Message Details</CardTitle>
                    {!selectedMessage.isRead && (
                      <Button
                        size="sm"
                        onClick={() => handleMarkAsRead(selectedMessage.id)}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Mark as Read
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                      From
                    </label>
                    <p className="font-semibold">{selectedMessage.name}</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-300">
                      {selectedMessage.email}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                      Subject
                    </label>
                    <p className="font-semibold">{selectedMessage.subject}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                      Message
                    </label>
                    <p className="text-sm whitespace-pre-wrap mt-2 text-neutral-700 dark:text-neutral-200">
                      {selectedMessage.message}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                      Received
                    </label>
                    <p className="text-sm">
                      {new Date(selectedMessage.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {selectedMessage.readAt && (
                    <div>
                      <label className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                        Read At
                      </label>
                      <p className="text-sm">
                        {new Date(selectedMessage.readAt).toLocaleString()}
                      </p>
                    </div>
                  )}

                  <Button
                    className="w-full"
                    onClick={() =>
                      window.open(`mailto:${selectedMessage.email}`)
                    }
                  >
                    Reply via Email
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center text-neutral-500 dark:text-neutral-400">
                    <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Select a message to view details</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}