'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function NewsletterForm() {
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [messageType, setMessageType] = React.useState<'success' | 'error' | ''>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage('🎉 Thank you for subscribing! Please check your email for confirmation.');
        setMessageType('success');
        setEmail('');
      } else {
        setMessage(data.error || 'Failed to subscribe. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          className="flex-1 px-6 py-4 rounded-xl border border-input bg-background/80 backdrop-blur text-lg focus:ring-2 focus:ring-primary/20"
          required
        />
        <Button
          type="submit"
          size="lg"
          className="px-8 py-4 text-lg whitespace-nowrap"
          disabled={loading}
        >
          {loading ? 'Subscribing...' : 'Subscribe Now'}
          {!loading && <ArrowRight className="ml-2 h-5 w-5" />}
        </Button>
      </div>

      {message && (
        <div className={`text-center text-sm ${messageType === 'success' ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        No spam, unsubscribe at any time. We respect your privacy.
      </p>
    </form>
  );
}