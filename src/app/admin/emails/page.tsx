'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface EmailData {
  to: string;
  name: string;
  subject: string;
  content: string;
}

export default function AdminEmailsPage() {
  const [emails, setEmails] = useState<EmailData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check authentication
    if (typeof window !== 'undefined') {
      const isAuth = localStorage.getItem('admin_auth') === 'true';
      if (!isAuth) {
        router.push('/admin/login');
        return;
      }
    }

    const fetchEmails = async () => {
      try {
        const response = await fetch('/api/admin/emails');
        const data = await response.json();
        
        if (data.error) {
          setError(data.error);
        } else {
          setEmails(data.emails || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch emails');
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [router]);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const exportAsCSV = () => {
    if (emails.length === 0) return;

    const headers = ['To', 'Name', 'Subject'];
    const rows = emails.map(email => [
      email.to,
      email.name,
      email.subject,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'secret-santa-emails.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAsJSON = () => {
    if (emails.length === 0) return;

    const json = JSON.stringify(emails, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'secret-santa-emails.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-4xl"
        >
          🎄
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">🎅 Admin Email Panel</h1>
            <p className="text-white/60">Manage and send Secret Santa assignment emails</p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('admin_auth');
              router.push('/admin/login');
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
          >
            🚪 Logout
          </button>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 text-red-200">
            {error}
          </div>
        )}

        {emails.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-sm rounded-lg p-8 text-center border border-white/10">
            <p className="text-white/60 text-lg">No emails to display. Assignments may not have been created yet.</p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex gap-3">
              <button
                onClick={exportAsCSV}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                📥 Export as CSV
              </button>
              <button
                onClick={exportAsJSON}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                📥 Export as JSON
              </button>
              <span className="text-white/60 flex items-center">
                {emails.length} email{emails.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-sm rounded-lg border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="px-6 py-4 text-left text-white font-semibold">To</th>
                      <th className="px-6 py-4 text-left text-white font-semibold">Name</th>
                      <th className="px-6 py-4 text-left text-white font-semibold">Subject</th>
                      <th className="px-6 py-4 text-center text-white font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emails.map((email, index) => (
                      <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-white/80">{email.to}</td>
                        <td className="px-6 py-4 text-white/80">{email.name}</td>
                        <td className="px-6 py-4 text-white/80">{email.subject}</td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => copyToClipboard(email.subject, index)}
                              className="px-3 py-1 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
                            >
                              {copiedIndex === index ? '✓ Copied' : 'Copy'}
                            </button>
                            <button
                              onClick={() => {
                                const mailtoLink = `mailto:${email.to}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent('View the email content in the admin panel')}`;
                                window.open(mailtoLink);
                              }}
                              className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                            >
                              ✉️ Draft
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-2xl font-bold text-white mb-4">Email Content Preview</h2>
              <div className="space-y-6">
                {emails.map((email, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white/5 backdrop-blur-sm rounded-lg border border-white/10 p-6"
                  >
                    <div className="mb-4">
                      <p className="text-white/60 text-sm mb-1">To:</p>
                      <p className="text-white font-semibold">{email.to}</p>
                    </div>
                    <div className="mb-4">
                      <p className="text-white/60 text-sm mb-1">Subject:</p>
                      <p className="text-white font-semibold">{email.subject}</p>
                    </div>
                    <div className="mb-4">
                      <p className="text-white/60 text-sm mb-2">Content:</p>
                      <div className="bg-white/5 rounded border border-white/10 p-4 max-h-96 overflow-y-auto">
                        <div 
                          dangerouslySetInnerHTML={{ __html: email.content }}
                          className="text-white/80 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => copyToClipboard(email.content, index)}
                        className="px-4 py-2 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
                      >
                        {copiedIndex === index ? '✓ Content Copied' : 'Copy Content'}
                      </button>
                      <button
                        onClick={() => {
                          const mailtoLink = `mailto:${email.to}?subject=${encodeURIComponent(email.subject)}`;
                          window.open(mailtoLink);
                        }}
                        className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                      >
                        ✉️ Open Email Client
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
