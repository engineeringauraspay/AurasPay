import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import Layout from '../components/Layout';
import {
  HelpCircle,
  Plus,
  Send,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronLeft,
  Filter,
  Mail,
  Book,
  LogIn,
  UserPlus
} from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  OPEN: 'bg-green-500/10 text-green-400 border border-green-500/20',
  IN_PROGRESS: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  RESOLVED: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  CLOSED: 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
};

const STATUS_ICONS = {
  OPEN: AlertCircle,
  IN_PROGRESS: Clock,
  RESOLVED: CheckCircle,
  CLOSED: XCircle
};

const PRIORITY_COLORS = {
  LOW: 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
  MEDIUM: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  HIGH: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  URGENT: 'bg-red-500/10 text-red-400 border border-red-500/20'
};

export default function HelpPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeView, setActiveView] = useState('list'); // 'list', 'create', 'detail'
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [priority, setPriority] = useState('MEDIUM');
  const [replyMessage, setReplyMessage] = useState('');

  // Filter state
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchTickets();

    // Check if we need to open a specific ticket
    const ticketId = searchParams.get('ticket');
    if (ticketId) {
      fetchTicketDetails(ticketId);
    }
  }, []);

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = statusFilter
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets?status=${statusFilter}`
        : `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTickets(data.data.tickets);
      } else {
        toast.error('Failed to load tickets');
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Error loading tickets');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTicketDetails = async (ticketId) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets/${ticketId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSelectedTicket(data.data.ticket);
        setActiveView('detail');
      } else {
        toast.error('Failed to load ticket details');
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
      toast.error('Error loading ticket');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            subject,
            description,
            category,
            priority
          })
        }
      );

      if (response.ok) {
        toast.success('Ticket created successfully!');
        setSubject('');
        setDescription('');
        setCategory('GENERAL');
        setPriority('MEDIUM');
        setActiveView('list');
        fetchTickets();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to create ticket');
      }
    } catch (error) {
      console.error('Error creating ticket:', error);
      toast.error('Error creating ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets/${selectedTicket.id}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ message: replyMessage })
        }
      );

      if (response.ok) {
        toast.success('Reply sent!');
        setReplyMessage('');
        fetchTicketDetails(selectedTicket.id);
      } else {
        toast.error('Failed to send reply');
      }
    } catch (error) {
      console.error('Error sending reply:', error);
      toast.error('Error sending reply');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!window.confirm('Are you sure you want to close this ticket?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets/${selectedTicket.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'CLOSED' })
        }
      );

      if (response.ok) {
        toast.success('Ticket closed');
        fetchTicketDetails(selectedTicket.id);
        fetchTickets();
      } else {
        toast.error('Failed to close ticket');
      }
    } catch (error) {
      console.error('Error closing ticket:', error);
      toast.error('Error closing ticket');
    }
  };

  const renderTicketList = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">{t('dashboard.help_page.title')}</h1>
          <p className="text-gray-400 mt-1">{t('dashboard.help_page.subtitle')}</p>
        </div>
        <button
          onClick={() => setActiveView('create')}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          {t('dashboard.help_page.new_ticket')}
        </button>
      </div>

      {/* Filter */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setTimeout(fetchTickets, 100);
            }}
            className="px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">{t('dashboard.help_page.filters.all_status')}</option>
            <option value="OPEN">{t('dashboard.help_page.filters.open')}</option>
            <option value="IN_PROGRESS">{t('dashboard.help_page.filters.in_progress')}</option>
            <option value="RESOLVED">{t('dashboard.help_page.filters.resolved')}</option>
            <option value="CLOSED">{t('dashboard.help_page.filters.closed')}</option>
          </select>
        </div>
      </div>

      {/* Tickets list */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-400">{t('dashboard.help_page.loading') || 'Loading tickets...'}</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12 bg-gray-900 rounded-lg shadow border border-gray-800">
          <HelpCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">{t('dashboard.help_page.no_tickets.title')}</h3>
          <p className="text-gray-400 mb-6">{t('dashboard.help_page.no_tickets.message')}</p>
          <button
            onClick={() => setActiveView('create')}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            {t('dashboard.help_page.no_tickets.action')}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => {
            const StatusIcon = STATUS_ICONS[ticket.status];
            return (
              <div
                key={ticket.id}
                onClick={() => fetchTicketDetails(ticket.id)}
                className="bg-gray-900 p-6 rounded-lg shadow border border-gray-800 hover:border-gray-700 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-white">{ticket.subject}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[ticket.status]}`}>
                        <StatusIcon className="w-3 h-3 inline mr-1" />
                        {ticket.status.replace('_', ' ')}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[ticket.priority]}`}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-3 line-clamp-2">{ticket.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-4 h-4" />
                        {ticket.messageCount || 0} {ticket.messageCount === 1 ? 'reply' : 'replies'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-gray-500">•</span>
                      <span>{ticket.category}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderCreateTicket = () => (
    <div>
      <button
        onClick={() => setActiveView('list')}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
      >
        <ChevronLeft className="w-5 h-5" />
        {t('dashboard.help_page.back_to_tickets') || 'Back to tickets'}
      </button>

      <div className="bg-gray-900 rounded-lg shadow border border-gray-800 p-8">
        <h2 className="text-2xl font-bold text-white mb-6">{t('dashboard.help_page.create_ticket.title')}</h2>

        <form onSubmit={handleCreateTicket} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t('dashboard.help_page.create_ticket.subject_label')}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              maxLength={200}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder={t('dashboard.help_page.create_ticket.subject_placeholder')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t('dashboard.help_page.create_ticket.category_label')}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="GENERAL">{t('dashboard.help_page.create_ticket.categories.general')}</option>
              <option value="BILLING">{t('dashboard.help_page.create_ticket.categories.billing')}</option>
              <option value="TECHNICAL">{t('dashboard.help_page.create_ticket.categories.technical')}</option>
              <option value="PAYMENT">{t('dashboard.help_page.create_ticket.categories.payment')}</option>
              <option value="ACCOUNT">{t('dashboard.help_page.create_ticket.categories.account')}</option>
              <option value="OTHER">{t('dashboard.help_page.create_ticket.categories.other')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t('dashboard.help_page.create_ticket.priority_label')}
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="LOW">{t('dashboard.help_page.create_ticket.priorities.low')}</option>
              <option value="MEDIUM">{t('dashboard.help_page.create_ticket.priorities.medium')}</option>
              <option value="HIGH">{t('dashboard.help_page.create_ticket.priorities.high')}</option>
              <option value="URGENT">{t('dashboard.help_page.create_ticket.priorities.urgent')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t('dashboard.help_page.create_ticket.description_label')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={5000}
              rows={8}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder={t('dashboard.help_page.create_ticket.description_placeholder')}
            />
            <p className="text-sm text-gray-400 mt-1">
              {t('dashboard.help_page.create_ticket.character_count').replace('{count}', description.length)}
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {isSubmitting ? t('dashboard.help_page.create_ticket.creating') : t('dashboard.help_page.create_ticket.submit')}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('list')}
              className="px-6 py-3 border border-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-800/50 transition-colors"
            >
              {t('dashboard.help_page.create_ticket.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderTicketDetail = () => {
    if (!selectedTicket) return null;

    const StatusIcon = STATUS_ICONS[selectedTicket.status];

    return (
      <div>
        <button
          onClick={() => {
            setActiveView('list');
            setSelectedTicket(null);
            searchParams.delete('ticket');
            setSearchParams(searchParams);
          }}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to tickets
        </button>

        {/* Ticket header */}
        <div className="bg-gray-900 rounded-lg shadow border border-gray-800 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-white">{selectedTicket.subject}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[selectedTicket.status]}`}>
                  <StatusIcon className="w-3 h-3 inline mr-1" />
                  {selectedTicket.status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span>Ticket #{selectedTicket.id.substring(0, 8)}</span>
                <span>•</span>
                <span>{selectedTicket.category}</span>
                <span>•</span>
                <span className={`px-2 py-1 rounded text-xs ${PRIORITY_COLORS[selectedTicket.priority]}`}>
                  {selectedTicket.priority} Priority
                </span>
                <span>•</span>
                <span>Created {new Date(selectedTicket.createdAt).toLocaleString()}</span>
              </div>
            </div>
            {selectedTicket.status !== 'CLOSED' && (
              <button
                onClick={handleCloseTicket}
                className="px-4 py-2 border border-gray-700/50 text-gray-300 rounded-lg hover:bg-gray-800/50 transition-colors"
              >
                {t('dashboard.help_page.ticket_detail.close_ticket')}
              </button>
            )}
          </div>

          <div className="mt-6 bg-gray-800/50 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-2">{t('dashboard.help_page.ticket_detail.original_description')}:</p>
            <p className="text-white">{selectedTicket.description}</p>
          </div>
        </div>

        {/* Messages */}
        <div className="bg-gray-900 rounded-lg shadow border border-gray-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">{t('dashboard.help_page.ticket_detail.messages') || 'Messages'}</h2>

          {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
            <div className="space-y-4">
              {selectedTicket.messages.map((reply, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg ${
                    reply.isAdminReply
                      ? 'bg-purple-900/20 border border-purple-700/30'
                      : 'bg-gray-800/50 border border-gray-700/30'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm font-medium text-white">
                      {reply.isAdminReply ? t('dashboard.help_page.ticket_detail.support_team') : t('dashboard.help_page.ticket_detail.you')}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(reply.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-300">{reply.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">
              {t('dashboard.help_page.ticket_detail.no_replies')}
            </p>
          )}
        </div>

        {/* Reply form */}
        {selectedTicket.status !== 'CLOSED' && (
          <div className="bg-gray-900 rounded-lg shadow border border-gray-800 p-6">
            <h2 className="text-xl font-semibold text-white mb-4">{t('dashboard.help_page.ticket_detail.add_reply')}</h2>
            <form onSubmit={handleSendReply} className="space-y-4">
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                required
                rows={4}
                className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t('dashboard.help_page.ticket_detail.reply_placeholder')}
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isSubmitting ? t('dashboard.help_page.ticket_detail.sending') : t('dashboard.help_page.ticket_detail.send_reply')}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  };

  const renderPublicHelp = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-8 h-8 text-purple-600" />
              <h1 className="text-3xl font-bold text-gray-900">AURAS Pay Help Center</h1>
            </div>
            <div className="flex gap-3">
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-purple-600 transition-colors"
              >
                <LogIn className="w-5 h-5" />
                Login
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <UserPlus className="w-5 h-5" />
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">How can we help you?</h2>
          <p className="text-xl text-gray-600">Get support for your AURAS Pay account</p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-purple-100 hover:border-purple-300 transition-all">
            <MessageSquare className="w-12 h-12 text-purple-600 mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Create a Support Ticket</h3>
            <p className="text-gray-600 mb-6">
              Have a question or issue? Our support team is here to help. Login to create a support ticket and get personalized assistance.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Login to Submit Ticket
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-blue-100 hover:border-blue-300 transition-all">
            <Book className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-3">API Documentation</h3>
            <p className="text-gray-600 mb-6">
              Looking for technical documentation? Check out our comprehensive API docs to integrate AURAS Pay into your application.
            </p>
            <Link
              to="/api-docs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              View API Docs
            </Link>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h3>
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">What is AURAS Pay?</h4>
              <p className="text-gray-600">
                AURAS Pay is a decentralized cryptocurrency payment gateway built on the Solana blockchain.
                We enable merchants to accept crypto payments easily and securely.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Which cryptocurrencies do you support?</h4>
              <p className="text-gray-600">
                We support Solana (SOL), USDC, Ethereum (ETH), Bitcoin (BTC), and various SPL and ERC-20 tokens.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">How do credits work?</h4>
              <p className="text-gray-600">
                Each payment link requires 1 credit. New users get 5 free credits to start.
                You can purchase more credits or subscribe to a plan for monthly credits.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Is AURAS Pay secure?</h4>
              <p className="text-gray-600">
                Yes! AURAS Pay is non-custodial, meaning we never hold your private keys or funds.
                Payments go directly from customer to your wallet.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">How do I get started?</h4>
              <p className="text-gray-600">
                Simply sign up for a free account, set up your wallet address, and start creating payment links.
                It takes less than 5 minutes to get started!
              </p>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-8 text-white text-center">
          <Mail className="w-12 h-12 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3">Still need help?</h3>
          <p className="text-lg mb-6">
            Our support team is here for you. Login to create a support ticket or email us directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="px-6 py-3 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              Login to Get Support
            </Link>
            <a
              href="mailto:support@auraspay.com"
              className="px-6 py-3 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition-colors font-medium border-2 border-white"
            >
              Email: support@auraspay.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  // If user is not logged in, show public help page
  if (!user) {
    return renderPublicHelp();
  }

  // If user is logged in, show full ticket system
  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {activeView === 'list' && renderTicketList()}
        {activeView === 'create' && renderCreateTicket()}
        {activeView === 'detail' && renderTicketDetail()}
      </div>
    </Layout>
  );
}
