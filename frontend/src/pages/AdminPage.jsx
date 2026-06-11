import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { adminAPI } from '../services/api';
import Layout from '../components/Layout';
import {
  Users,
  CreditCard,
  TrendingUp,
  DollarSign,
  Search,
  Edit,
  AlertCircle,
  Plus,
  Minus,
  Shield,
  Trash2,
  UserPlus,
  Eye,
  X,
  Package,
  Settings,
  Star,
  MessageSquare,
  Send,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    totalPayments: 0,
    totalCreditsIssued: 0,
    totalRevenue: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [usersPagination, setUsersPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0
  });
  const [editingUser, setEditingUser] = useState(null);
  const [creditAdjustment, setCreditAdjustment] = useState('');
  const [reason, setReason] = useState('');
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    walletAddress: '',
    isAdmin: false,
    transactionCredits: 5
  });
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [showEditPlan, setShowEditPlan] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [newPlan, setNewPlan] = useState({
    name: '',
    displayName: '',
    description: '',
    credits: 100,
    price: 10.00,
    currency: 'USD',
    features: [''],
    isActive: true,
    sortOrder: 0
  });

  // Credit Pricing state
  const [creditPricing, setCreditPricing] = useState([]);
  const [showCreatePricing, setShowCreatePricing] = useState(false);
  const [showEditPricing, setShowEditPricing] = useState(false);
  const [selectedPricing, setSelectedPricing] = useState(null);
  const [newPricing, setNewPricing] = useState({
    name: '',
    displayName: '',
    description: '',
    pricePerCredit: 1.00,
    minCredits: 5,
    maxCredits: 1000,
    allowedFor: 'ALL',
    subscriptionTier: null,
    isActive: true
  });

  // Tickets state
  const [tickets, setTickets] = useState([]);
  const [ticketStats, setTicketStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    closedTickets: 0,
    urgentTickets: 0
  });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketReply, setTicketReply] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState('');
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState('');

  // Wallet Tickets state (public, no auth)
  const [walletTickets, setWalletTickets] = useState([]);
  const [walletTicketStats, setWalletTicketStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    closedTickets: 0,
    urgentTickets: 0
  });
  const [selectedWalletTicket, setSelectedWalletTicket] = useState(null);
  const [walletTicketReply, setWalletTicketReply] = useState('');
  const [walletTicketStatusFilter, setWalletTicketStatusFilter] = useState('');
  const [walletTicketPriorityFilter, setWalletTicketPriorityFilter] = useState('');

  // Check if user is admin - use the isAdmin field with fallback to old logic
  const isAdmin = user?.isAdmin || user?.email === 'admin@aurasepay.com' || user?.email?.includes('admin') || user?.id === 1;

  console.log('Admin check:', { 
    userIsAdmin: user?.isAdmin, 
    userEmail: user?.email, 
    userId: user?.id, 
    finalIsAdmin: isAdmin 
  });

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && activeTab === 'tickets') {
      fetchTickets();
      fetchTicketStats();
    }
  }, [isAdmin, activeTab, ticketStatusFilter, ticketPriorityFilter]);

  useEffect(() => {
    if (isAdmin && activeTab === 'walletTickets') {
      fetchWalletTickets();
      fetchWalletTicketStats();
    }
  }, [isAdmin, activeTab, walletTicketStatusFilter, walletTicketPriorityFilter]);

  const fetchAdminData = async (page = 1) => {
    setIsLoading(true);
    try {
      const [usersResponse, analyticsResponse, plansResponse, pricingResponse] = await Promise.all([
        adminAPI.getUsers({ search: searchTerm, page, limit: 50 }),
        adminAPI.getAnalytics(),
        adminAPI.getSubscriptionPlans(),
        adminAPI.getCreditPricing()
      ]);

      if (usersResponse.data.success) {
        setUsers(usersResponse.data.data.users);
        if (usersResponse.data.data.pagination) {
          setUsersPagination(usersResponse.data.data.pagination);
        }
      }

      if (analyticsResponse.data.success) {
        setAnalytics(analyticsResponse.data.data);
      }

      if (plansResponse.data.success) {
        setSubscriptionPlans(plansResponse.data.data.plans);
      }

      if (pricingResponse.data.success) {
        setCreditPricing(pricingResponse.data.data.pricings);
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      toast.error('Failed to load admin data. You may need to login as admin.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsersPage = async (page) => {
    try {
      const usersResponse = await adminAPI.getUsers({ search: searchTerm, page, limit: 50 });
      if (usersResponse.data.success) {
        setUsers(usersResponse.data.data.users);
        if (usersResponse.data.data.pagination) {
          setUsersPagination(usersResponse.data.data.pagination);
        }
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    }
  };

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('token');
      let url = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/tickets?limit=50`;

      if (ticketStatusFilter) url += `&status=${ticketStatusFilter}`;
      if (ticketPriorityFilter) url += `&priority=${ticketPriorityFilter}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setTickets(data.data.tickets);
      }
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
      toast.error('Failed to load tickets');
    }
  };

  const fetchTicketStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/tickets/stats`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTicketStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch ticket stats:', error);
    }
  };

  const fetchTicketDetails = async (ticketId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/tickets/${ticketId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSelectedTicket(data.data.ticket);
      }
    } catch (error) {
      console.error('Failed to fetch ticket details:', error);
      toast.error('Failed to load ticket');
    }
  };

  const handleTicketReply = async (e) => {
    e.preventDefault();
    if (!ticketReply.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/tickets/${selectedTicket.id}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ message: ticketReply })
        }
      );

      if (response.ok) {
        toast.success('Reply sent successfully');
        setTicketReply('');
        fetchTicketDetails(selectedTicket.id);
        fetchTickets();
      } else {
        toast.error('Failed to send reply');
      }
    } catch (error) {
      console.error('Failed to send reply:', error);
      toast.error('Failed to send reply');
    }
  };

  const handleUpdateTicketStatus = async (ticketId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/tickets/${ticketId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      if (response.ok) {
        toast.success(`Ticket ${status.toLowerCase()}`);
        fetchTicketDetails(ticketId);
        fetchTickets();
        fetchTicketStats();
      } else {
        toast.error('Failed to update ticket');
      }
    } catch (error) {
      console.error('Failed to update ticket:', error);
      toast.error('Failed to update ticket');
    }
  };

  const handleUpdateTicketPriority = async (ticketId, priority) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/tickets/${ticketId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ priority })
        }
      );

      if (response.ok) {
        toast.success('Priority updated');
        fetchTicketDetails(ticketId);
        fetchTickets();
      } else {
        toast.error('Failed to update priority');
      }
    } catch (error) {
      console.error('Failed to update priority:', error);
      toast.error('Failed to update priority');
    }
  };

  // Wallet Tickets Functions
  const fetchWalletTickets = async () => {
    try {
      const token = localStorage.getItem('token');
      let url = `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/wallet-tickets?limit=50`;

      if (walletTicketStatusFilter) url += `&status=${walletTicketStatusFilter}`;
      if (walletTicketPriorityFilter) url += `&priority=${walletTicketPriorityFilter}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setWalletTickets(data.data.tickets);
      }
    } catch (error) {
      console.error('Failed to fetch wallet tickets:', error);
      toast.error('Failed to load wallet tickets');
    }
  };

  const fetchWalletTicketStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/wallet-tickets/stats`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setWalletTicketStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch wallet ticket stats:', error);
    }
  };

  const fetchWalletTicketDetails = async (ticketId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/wallet-tickets/${ticketId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSelectedWalletTicket(data.data.ticket);
      }
    } catch (error) {
      console.error('Failed to fetch wallet ticket details:', error);
      toast.error('Failed to load ticket details');
    }
  };

  const handleWalletTicketReply = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/wallet-tickets/${selectedWalletTicket.id}/reply`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ message: walletTicketReply })
        }
      );

      if (response.ok) {
        toast.success('Reply sent successfully');
        setWalletTicketReply('');
        fetchWalletTicketDetails(selectedWalletTicket.id);
        fetchWalletTickets();
      } else {
        toast.error('Failed to send reply');
      }
    } catch (error) {
      console.error('Failed to send reply:', error);
      toast.error('Failed to send reply');
    }
  };

  const handleUpdateWalletTicketStatus = async (ticketId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/wallet-tickets/${ticketId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      if (response.ok) {
        toast.success(`Ticket ${status.toLowerCase()}`);
        fetchWalletTicketDetails(ticketId);
        fetchWalletTickets();
        fetchWalletTicketStats();
      } else {
        toast.error('Failed to update ticket');
      }
    } catch (error) {
      console.error('Failed to update ticket:', error);
      toast.error('Failed to update ticket');
    }
  };

  const handleUpdateWalletTicketPriority = async (ticketId, priority) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/admin/wallet-tickets/${ticketId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ priority })
        }
      );

      if (response.ok) {
        toast.success('Priority updated');
        fetchWalletTicketDetails(ticketId);
        fetchWalletTickets();
      } else {
        toast.error('Failed to update priority');
      }
    } catch (error) {
      console.error('Failed to update priority:', error);
      toast.error('Failed to update priority');
    }
  };

  const handleCreditAdjustment = async (userId, adjustment) => {
    if (!adjustment || isNaN(adjustment)) {
      toast.error('Please enter a valid number');
      return;
    }

    try {
      const response = await adminAPI.adjustCredits(userId, parseInt(adjustment), reason || 'Manual admin adjustment');
      
      if (response.data.success) {
        // Update local state
        setUsers(users.map(u => 
          u.id === userId 
            ? { ...u, transactionCredits: response.data.data.user.transactionCredits }
            : u
        ));
        
        toast.success(`Credits ${adjustment > 0 ? 'added' : 'deducted'} successfully`);
        setEditingUser(null);
        setCreditAdjustment('');
        setReason('');
      }
    } catch (error) {
      console.error('Failed to adjust credits:', error);
      toast.error(error.response?.data?.error || 'Failed to adjust credits');
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.password) {
      toast.error('Email and password are required');
      return;
    }

    try {
      const response = await adminAPI.createUser(newUser);
      
      if (response.data.success) {
        setUsers([response.data.data.user, ...users]);
        toast.success('User created successfully');
        setShowCreateUser(false);
        setNewUser({
          email: '',
          password: '',
          walletAddress: '',
          isAdmin: false,
          transactionCredits: 5
        });
      }
    } catch (error) {
      console.error('Failed to create user:', error);
      toast.error(error.response?.data?.error || 'Failed to create user');
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    try {
      // Prepare update data - remove fields that shouldn't be updated
      const updateData = {
        email: selectedUser.email,
        status: selectedUser.status,
        isAdmin: selectedUser.isAdmin,
        transactionCredits: selectedUser.transactionCredits
      };

      // Include wallet addresses if not empty
      if (selectedUser.walletAddress !== undefined) {
        updateData.walletAddress = selectedUser.walletAddress ? selectedUser.walletAddress.trim() : null;
      }
      if (selectedUser.btcAddress !== undefined) {
        updateData.btcAddress = selectedUser.btcAddress ? selectedUser.btcAddress.trim() : null;
      }
      if (selectedUser.ethAddress !== undefined) {
        updateData.ethAddress = selectedUser.ethAddress ? selectedUser.ethAddress.trim() : null;
      }
      if (selectedUser.bnbAddress !== undefined) {
        updateData.bnbAddress = selectedUser.bnbAddress ? selectedUser.bnbAddress.trim() : null;
      }

      // Include profile fields if not empty
      if (selectedUser.name !== undefined) {
        updateData.name = selectedUser.name ? selectedUser.name.trim() : null;
      }
      // Old onboarding fields (kept for backward compatibility)
      if (selectedUser.companyName !== undefined) {
        updateData.companyName = selectedUser.companyName ? selectedUser.companyName.trim() : null;
      }
      if (selectedUser.position !== undefined) {
        updateData.position = selectedUser.position ? selectedUser.position.trim() : null;
      }
      if (selectedUser.location !== undefined) {
        updateData.location = selectedUser.location ? selectedUser.location.trim() : null;
      }

      // New onboarding fields - Company Information
      if (selectedUser.legalTradeName !== undefined) {
        updateData.legalTradeName = selectedUser.legalTradeName ? selectedUser.legalTradeName.trim() : null;
      }
      if (selectedUser.registeredAddress !== undefined) {
        updateData.registeredAddress = selectedUser.registeredAddress ? selectedUser.registeredAddress.trim() : null;
      }
      if (selectedUser.companyMobile !== undefined) {
        updateData.companyMobile = selectedUser.companyMobile ? selectedUser.companyMobile.trim() : null;
      }
      if (selectedUser.taxNumber !== undefined) {
        updateData.taxNumber = selectedUser.taxNumber ? selectedUser.taxNumber.trim() : null;
      }

      const response = await adminAPI.updateUser(selectedUser.id, updateData);

      if (response.data.success) {
        setUsers(users.map(u =>
          u.id === selectedUser.id ? response.data.data.user : u
        ));
        toast.success('User updated successfully');
        setShowEditUser(false);
        setSelectedUser(null);
      }
    } catch (error) {
      console.error('Failed to update user:', error);
      toast.error(error.response?.data?.error || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (userId, userEmail) => {
    if (!confirm(`Are you sure you want to delete user ${userEmail}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await adminAPI.deleteUser(userId);
      
      if (response.data.success) {
        setUsers(users.filter(u => u.id !== userId));
        toast.success('User deleted successfully');
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error(error.response?.data?.error || 'Failed to delete user');
    }
  };

  // Subscription Plan Management Functions
  const handleCreatePlan = async () => {
    if (!newPlan.name || !newPlan.displayName || !newPlan.description) {
      toast.error('Name, display name, and description are required');
      return;
    }

    try {
      const planData = {
        ...newPlan,
        features: newPlan.features.filter(f => f.trim() !== '')
      };

      const response = await adminAPI.createSubscriptionPlan(planData);
      
      if (response.data.success) {
        setSubscriptionPlans([...subscriptionPlans, response.data.data.plan]);
        toast.success('Subscription plan created successfully');
        setShowCreatePlan(false);
        setNewPlan({
          name: '',
          displayName: '',
          description: '',
          credits: 100,
          price: 10.00,
          currency: 'USD',
          features: [''],
          isActive: true,
          sortOrder: 0
        });
      }
    } catch (error) {
      console.error('Failed to create plan:', error);
      toast.error(error.response?.data?.error || 'Failed to create plan');
    }
  };

  const handleUpdatePlan = async () => {
    if (!selectedPlan) return;

    try {
      const planData = {
        ...selectedPlan,
        features: selectedPlan.features.filter(f => f.trim() !== '')
      };

      const response = await adminAPI.updateSubscriptionPlan(selectedPlan.id, planData);
      
      if (response.data.success) {
        setSubscriptionPlans(subscriptionPlans.map(p => 
          p.id === selectedPlan.id ? response.data.data.plan : p
        ));
        toast.success('Subscription plan updated successfully');
        setShowEditPlan(false);
        setSelectedPlan(null);
      }
    } catch (error) {
      console.error('Failed to update plan:', error);
      toast.error(error.response?.data?.error || 'Failed to update plan');
    }
  };

  const handleDeletePlan = async (planId, planName) => {
    if (!confirm(`Are you sure you want to delete the "${planName}" plan? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await adminAPI.deleteSubscriptionPlan(planId);
      
      if (response.data.success) {
        setSubscriptionPlans(subscriptionPlans.filter(p => p.id !== planId));
        toast.success('Subscription plan deleted successfully');
      }
    } catch (error) {
      console.error('Failed to delete plan:', error);
      toast.error(error.response?.data?.error || 'Failed to delete plan');
    }
  };

  const addFeature = (isNewPlan = true) => {
    if (isNewPlan) {
      setNewPlan({...newPlan, features: [...newPlan.features, '']});
    } else {
      setSelectedPlan({...selectedPlan, features: [...selectedPlan.features, '']});
    }
  };

  const removeFeature = (index, isNewPlan = true) => {
    if (isNewPlan) {
      setNewPlan({...newPlan, features: newPlan.features.filter((_, i) => i !== index)});
    } else {
      setSelectedPlan({...selectedPlan, features: selectedPlan.features.filter((_, i) => i !== index)});
    }
  };

  const updateFeature = (index, value, isNewPlan = true) => {
    if (isNewPlan) {
      const updatedFeatures = [...newPlan.features];
      updatedFeatures[index] = value;
      setNewPlan({...newPlan, features: updatedFeatures});
    } else {
      const updatedFeatures = [...selectedPlan.features];
      updatedFeatures[index] = value;
      setSelectedPlan({...selectedPlan, features: updatedFeatures});
    }
  };

  // Credit Pricing Management Functions
  const handleCreatePricing = async () => {
    if (!newPricing.name || !newPricing.displayName) {
      toast.error('Name and display name are required');
      return;
    }

    try {
      const pricingData = {
        ...newPricing,
        subscriptionTier: newPricing.subscriptionTier === 'null' ? null : newPricing.subscriptionTier
      };

      const response = await adminAPI.createCreditPricing(pricingData);

      if (response.data.success) {
        setCreditPricing([...creditPricing, response.data.data.pricing]);
        toast.success('Credit pricing created successfully');
        setShowCreatePricing(false);
        setNewPricing({
          name: '',
          displayName: '',
          description: '',
          pricePerCredit: 1.00,
          minCredits: 5,
          maxCredits: 1000,
          allowedFor: 'ALL',
          subscriptionTier: null,
          isActive: true
        });
      }
    } catch (error) {
      console.error('Failed to create pricing:', error);
      toast.error(error.response?.data?.error || 'Failed to create pricing');
    }
  };

  const handleUpdatePricing = async () => {
    if (!selectedPricing) return;

    try {
      const pricingData = {
        ...selectedPricing,
        subscriptionTier: selectedPricing.subscriptionTier === 'null' ? null : selectedPricing.subscriptionTier
      };

      const response = await adminAPI.updateCreditPricing(selectedPricing.id, pricingData);

      if (response.data.success) {
        setCreditPricing(creditPricing.map(p =>
          p.id === selectedPricing.id ? response.data.data.pricing : p
        ));
        toast.success('Credit pricing updated successfully');
        setShowEditPricing(false);
        setSelectedPricing(null);
      }
    } catch (error) {
      console.error('Failed to update pricing:', error);
      toast.error(error.response?.data?.error || 'Failed to update pricing');
    }
  };

  const handleDeletePricing = async (pricingId, pricingName) => {
    if (!confirm(`Are you sure you want to delete "${pricingName}" pricing? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await adminAPI.deleteCreditPricing(pricingId);

      if (response.data.success) {
        setCreditPricing(creditPricing.filter(p => p.id !== pricingId));
        toast.success('Credit pricing deleted successfully');
      }
    } catch (error) {
      console.error('Failed to delete pricing:', error);
      toast.error(error.response?.data?.error || 'Failed to delete pricing');
    }
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAdmin) {
        fetchAdminData();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, isAdmin]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-4xl mx-auto text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading admin panel...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="max-w-4xl mx-auto text-center py-12">
            <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
            <p className="text-gray-300 mb-4">You don't have permission to access the admin panel.</p>
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
              <p className="text-sm text-gray-400">Admin email: admin@aurasepay.com</p>
              <p className="text-sm text-gray-400">Current user: {user?.email || 'Not logged in'}</p>
              <p className="text-sm text-gray-400">Is Admin: {user?.isAdmin ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl">
                  <Shield className="h-6 w-6 md:h-8 md:w-8 text-white" />
                </div>
                Admin Dashboard
            </h1>
              <p className="text-sm md:text-base text-gray-300 mt-2">Manage users, credits, and view platform analytics</p>
          </div>
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg px-4 py-2 border border-gray-700">
              <span className="text-sm text-gray-400">Logged in as: </span>
              <span className="font-medium text-purple-400 break-all">{user?.email}</span>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 hover:bg-gray-800/70 transition-all duration-300">
            <div className="flex items-center">
                <div className="p-3 bg-blue-600/20 rounded-lg">
                  <Users className="h-8 w-8 text-blue-400" />
                </div>
              <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Total Users</p>
                  <p className="text-2xl font-bold text-white">{analytics.totalUsers || 0}</p>
              </div>
            </div>
          </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 hover:bg-gray-800/70 transition-all duration-300">
            <div className="flex items-center">
                <div className="p-3 bg-green-600/20 rounded-lg">
                  <CreditCard className="h-8 w-8 text-green-400" />
                </div>
              <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Total Payments</p>
                  <p className="text-2xl font-bold text-white">{analytics.totalPayments || 0}</p>
              </div>
            </div>
          </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 hover:bg-gray-800/70 transition-all duration-300">
            <div className="flex items-center">
                <div className="p-3 bg-purple-600/20 rounded-lg">
                  <TrendingUp className="h-8 w-8 text-purple-400" />
                </div>
              <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Credits Issued</p>
                  <p className="text-2xl font-bold text-white">{analytics.totalCreditsIssued || 0}</p>
              </div>
            </div>
          </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 hover:bg-gray-800/70 transition-all duration-300">
            <div className="flex items-center">
                <div className="p-3 bg-yellow-600/20 rounded-lg">
                  <DollarSign className="h-8 w-8 text-yellow-400" />
                </div>
              <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Total Revenue</p>
                  <p className="text-2xl font-bold text-white">${analytics.totalRevenue || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-3 md:p-6 overflow-x-auto">
          <div className="flex gap-1 bg-gray-700/50 rounded-lg p-1 min-w-max md:min-w-0">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 flex items-center justify-center gap-2 px-2 md:px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs md:text-sm whitespace-nowrap ${
                activeTab === 'users'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white hover:bg-gray-600/50'
              }`}
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">User Management</span>
              <span className="sm:hidden">Users</span>
            </button>
            <button
              onClick={() => setActiveTab('plans')}
              className={`flex-1 flex items-center justify-center gap-2 px-2 md:px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs md:text-sm whitespace-nowrap ${
                activeTab === 'plans'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white hover:bg-gray-600/50'
              }`}
            >
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Subscription Plans</span>
              <span className="sm:hidden">Plans</span>
            </button>
            <button
              onClick={() => setActiveTab('pricing')}
              className={`flex-1 flex items-center justify-center gap-2 px-2 md:px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs md:text-sm whitespace-nowrap ${
                activeTab === 'pricing'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white hover:bg-gray-600/50'
              }`}
            >
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Credit Pricing</span>
              <span className="sm:hidden">Pricing</span>
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`flex-1 flex items-center justify-center gap-2 px-2 md:px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs md:text-sm whitespace-nowrap ${
                activeTab === 'tickets'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white hover:bg-gray-600/50'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Support Tickets</span>
              <span className="sm:hidden">Support</span>
            </button>
            <button
              onClick={() => setActiveTab('walletTickets')}
              className={`flex-1 flex items-center justify-center gap-2 px-2 md:px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs md:text-sm whitespace-nowrap ${
                activeTab === 'walletTickets'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white hover:bg-gray-600/50'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Wallet Tickets</span>
              <span className="sm:hidden">Wallet</span>
            </button>
          </div>
        </div>

        {/* Users Management */}
        {activeTab === 'users' && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-lg md:text-xl font-semibold text-white flex items-center gap-2">
                <Users className="h-5 w-5 md:h-6 md:w-6 text-purple-400" />
                User Management
              </h2>
              <button
                onClick={() => setShowCreateUser(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" />
                Add User
              </button>
            </div>
          
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users by email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 transition-all duration-300"
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-700/50">
                <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    User
                  </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Wallet
                  </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Credits
                  </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Customer Links
                  </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Credit Purchases
                  </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Joined
                  </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
                <tbody className="bg-gray-800/30 divide-y divide-gray-700">
                {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-700/30 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                            <div className="text-sm font-medium text-white flex items-center gap-2">
                            {user.email}
                              {user.isAdmin && (
                                <div className="p-1 bg-purple-600/20 rounded">
                                  <Shield className="h-4 w-4 text-purple-400" />
                                </div>
                              )}
                          </div>
                            <div className="text-sm text-gray-400">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="space-y-1">
                          {user.walletAddress && (
                            <div className="font-mono text-xs bg-purple-900/30 px-2 py-1 rounded border border-purple-700 inline-block mr-1 mb-1">
                              <span className="text-purple-400 font-semibold mr-1">SOL:</span>
                              {user.walletAddress.substring(0, 6)}...{user.walletAddress.substring(user.walletAddress.length - 6)}
                            </div>
                          )}
                          {user.btcAddress && (
                            <div className="font-mono text-xs bg-orange-900/30 px-2 py-1 rounded border border-orange-700 inline-block mr-1 mb-1">
                              <span className="text-orange-400 font-semibold mr-1">BTC:</span>
                              {user.btcAddress.substring(0, 6)}...{user.btcAddress.substring(user.btcAddress.length - 6)}
                            </div>
                          )}
                          {user.ethAddress && (
                            <div className="font-mono text-xs bg-blue-900/30 px-2 py-1 rounded border border-blue-700 inline-block mr-1 mb-1">
                              <span className="text-blue-400 font-semibold mr-1">ETH:</span>
                              {user.ethAddress.substring(0, 6)}...{user.ethAddress.substring(user.ethAddress.length - 6)}
                            </div>
                          )}
                          {user.bnbAddress && (
                            <div className="font-mono text-xs bg-yellow-900/30 px-2 py-1 rounded border border-yellow-700 inline-block mr-1 mb-1">
                              <span className="text-yellow-400 font-semibold mr-1">BNB:</span>
                              {user.bnbAddress.substring(0, 6)}...{user.bnbAddress.substring(user.bnbAddress.length - 6)}
                            </div>
                          )}
                          {!user.walletAddress && !user.btcAddress && !user.ethAddress && !user.bnbAddress && (
                            <span className="text-gray-500 text-xs">No wallets</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-600/20 text-green-400 border border-green-600/30">
                        {user.transactionCredits} credits
                      </span>
                    </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-600/20 text-blue-400 border border-blue-600/30">
                          {user.customerPayments || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-600/20 text-purple-400 border border-purple-600/30">
                          {user.creditPurchases || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowEditUser(true);
                          }}
                          className="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-blue-600/20 transition-all duration-200"
                          title="Edit User"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {!user.isAdmin && (
                          <>
                            <button
                              onClick={() => setEditingUser(user)}
                              className="text-purple-400 hover:text-purple-300 p-1 rounded hover:bg-purple-600/20 transition-all duration-200"
                              title="Adjust Credits"
                            >
                              <CreditCard className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user.id, user.email)}
                              className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-600/20 transition-all duration-200"
                              title="Delete User"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                No users found
              </div>
            )}
          </div>

          {/* Pagination */}
          {usersPagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-700">
              <div className="text-sm text-gray-400">
                Showing {users.length} of {usersPagination.totalUsers} users (Page {usersPagination.currentPage} of {usersPagination.totalPages})
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchUsersPage(1)}
                  disabled={usersPagination.currentPage === 1}
                  className="px-3 py-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  First
                </button>
                <button
                  onClick={() => fetchUsersPage(usersPagination.currentPage - 1)}
                  disabled={usersPagination.currentPage === 1}
                  className="px-3 py-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Previous
                </button>
                <span className="px-3 py-1 bg-purple-600/30 text-purple-300 rounded text-sm font-medium">
                  {usersPagination.currentPage}
                </span>
                <button
                  onClick={() => fetchUsersPage(usersPagination.currentPage + 1)}
                  disabled={usersPagination.currentPage === usersPagination.totalPages}
                  className="px-3 py-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Next
                </button>
                <button
                  onClick={() => fetchUsersPage(usersPagination.totalPages)}
                  disabled={usersPagination.currentPage === usersPagination.totalPages}
                  className="px-3 py-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Last
                </button>
              </div>
            </div>
          )}
        </div>
        )}

        {/* Subscription Plans Management */}
        {activeTab === 'plans' && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-lg md:text-xl font-semibold text-white flex items-center gap-2">
                <Package className="h-5 w-5 md:h-6 md:w-6 text-purple-400" />
                Subscription Plans Management
              </h2>
              <button
                onClick={() => setShowCreatePlan(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Add Plan
              </button>
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subscriptionPlans.map((plan) => (
                <div key={plan.id} className="bg-gray-700/50 rounded-xl border border-gray-600 p-6 hover:bg-gray-700/70 transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        {plan.displayName}
                        {!plan.isActive && (
                          <span className="px-2 py-1 bg-red-600/20 text-red-400 text-xs rounded-full border border-red-600/30">
                            Inactive
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">{plan.description}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-white">${plan.price}</span>
                      <span className="text-gray-400">/{plan.currency}</span>
                    </div>
                    <p className="text-sm text-purple-400 font-medium">{plan.credits} credits</p>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Features:</h4>
                    <ul className="space-y-1">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="text-sm text-gray-400 flex items-center gap-2">
                          <Star className="h-3 w-3 text-yellow-400 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedPlan(plan);
                        setShowEditPlan(true);
                      }}
                      className="flex-1 bg-blue-600/20 text-blue-400 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-600/30 transition-all duration-200 flex items-center justify-center gap-1"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePlan(plan.id, plan.displayName)}
                      className="flex-1 bg-red-600/20 text-red-400 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-600/30 transition-all duration-200 flex items-center justify-center gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>

                  <div className="mt-3 text-xs text-gray-500 text-center">
                    Order: {plan.sortOrder} • ID: {plan.name}
                  </div>
                </div>
              ))}
            </div>

            {subscriptionPlans.length === 0 && (
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-300 mb-2">No subscription plans found</h3>
                <p className="text-gray-400 mb-4">Create your first subscription plan to get started.</p>
                <button
                  onClick={() => setShowCreatePlan(true)}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  Create Plan
                </button>
              </div>
            )}
          </div>
        )}

        {/* Credit Pricing Management */}
        {activeTab === 'pricing' && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-lg md:text-xl font-semibold text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5 md:h-6 md:w-6 text-purple-400" />
                Credit Pricing Management
              </h2>
              <button
                onClick={() => setShowCreatePricing(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Add Pricing
              </button>
            </div>

            {/* Pricing Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {creditPricing.map((pricing) => (
                <div key={pricing.id} className="bg-gray-700/50 rounded-xl border border-gray-600 p-6 hover:bg-gray-700/70 transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        {pricing.displayName}
                        {!pricing.isActive && (
                          <span className="px-2 py-1 bg-red-600/20 text-red-400 text-xs rounded-full border border-red-600/30">
                            Inactive
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">{pricing.description || 'No description'}</p>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-cyan-300">${pricing.pricePerCredit}</span>
                      <span className="text-gray-400">/credit</span>
                    </div>
                    <div className="text-sm text-gray-400">
                      Range: {pricing.minCredits} - {pricing.maxCredits} credits
                    </div>
                    {pricing.subscriptionTier && (
                      <div className="inline-flex items-center px-2 py-1 bg-purple-600/20 text-purple-400 text-xs rounded-full border border-purple-600/30">
                        {pricing.subscriptionTier} Tier
                      </div>
                    )}
                    <div className="text-xs text-gray-500">
                      Allowed for: {pricing.allowedFor}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedPricing(pricing);
                        setShowEditPricing(true);
                      }}
                      className="flex-1 bg-blue-600/20 text-blue-400 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-600/30 transition-all duration-200 flex items-center justify-center gap-1"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePricing(pricing.id, pricing.displayName)}
                      className="flex-1 bg-red-600/20 text-red-400 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-600/30 transition-all duration-200 flex items-center justify-center gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>

                  <div className="mt-3 text-xs text-gray-500 text-center">
                    ID: {pricing.name}
                  </div>
                </div>
              ))}
            </div>

            {creditPricing.length === 0 && (
              <div className="text-center py-12">
                <DollarSign className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-300 mb-2">No credit pricing found</h3>
                <p className="text-gray-400 mb-4">Create your first credit pricing option to get started.</p>
                <button
                  onClick={() => setShowCreatePricing(true)}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  Create Pricing
                </button>
              </div>
            )}
          </div>
        )}

        {/* Edit Credits Modal */}
        {editingUser && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center">
              <div className="relative p-6 border border-gray-700 w-96 shadow-2xl rounded-xl bg-gray-800 mx-4">
              <div className="mt-3">
                  <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                    <Edit className="h-5 w-5 text-purple-400" />
                  Adjust Credits for {editingUser.email}
                </h3>
                
                  <div className="mb-4 p-3 bg-gray-700/50 rounded-lg">
                    <p className="text-sm text-gray-300">
                      Current credits: <span className="font-medium text-green-400">{editingUser.transactionCredits}</span>
                  </p>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                    Credit Adjustment
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCreditAdjustment('-10')}
                        className="flex items-center gap-1 px-3 py-2 border border-red-600/30 text-red-400 rounded-md hover:bg-red-600/20 transition-all duration-200"
                    >
                      <Minus className="h-4 w-4" /> 10
                    </button>
                    <button
                      onClick={() => setCreditAdjustment('-100')}
                        className="flex items-center gap-1 px-3 py-2 border border-red-600/30 text-red-400 rounded-md hover:bg-red-600/20 transition-all duration-200"
                    >
                      <Minus className="h-4 w-4" /> 100
                    </button>
                    <input
                      type="number"
                      value={creditAdjustment}
                      onChange={(e) => setCreditAdjustment(e.target.value)}
                      placeholder="Enter amount"
                        className="flex-1 border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                    <button
                      onClick={() => setCreditAdjustment('10')}
                        className="flex items-center gap-1 px-3 py-2 border border-green-600/30 text-green-400 rounded-md hover:bg-green-600/20 transition-all duration-200"
                    >
                      <Plus className="h-4 w-4" /> 10
                    </button>
                    <button
                      onClick={() => setCreditAdjustment('100')}
                        className="flex items-center gap-1 px-3 py-2 border border-green-600/30 text-green-400 rounded-md hover:bg-green-600/20 transition-all duration-200"
                    >
                      <Plus className="h-4 w-4" /> 100
                    </button>
                  </div>
                </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                    Reason (optional)
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason for adjustment"
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleCreditAdjustment(editingUser.id, creditAdjustment)}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-md hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium"
                  >
                    Apply Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditingUser(null);
                      setCreditAdjustment('');
                      setReason('');
                    }}
                      className="flex-1 bg-gray-600 text-gray-200 px-4 py-2 rounded-md hover:bg-gray-500 transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create User Modal */}
        {showCreateUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative p-6 border border-gray-700 w-96 shadow-2xl rounded-xl bg-gray-800 mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-purple-400" />
                  Create New User
                </h3>
                <button
                  onClick={() => setShowCreateUser(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="user@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Minimum 6 characters"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Wallet Address (Optional)</label>
                  <input
                    type="text"
                    value={newUser.walletAddress}
                    onChange={(e) => setNewUser({...newUser, walletAddress: e.target.value})}
                    className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Solana wallet address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Initial Credits</label>
                  <input
                    type="number"
                    value={newUser.transactionCredits}
                    onChange={(e) => setNewUser({...newUser, transactionCredits: parseInt(e.target.value) || 0})}
                    className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    min="0"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isAdmin"
                    checked={newUser.isAdmin}
                    onChange={(e) => setNewUser({...newUser, isAdmin: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="isAdmin" className="text-sm text-gray-300">Admin User</label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleCreateUser}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-md hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium"
                  >
                    Create User
                  </button>
                  <button
                    onClick={() => setShowCreateUser(false)}
                    className="flex-1 bg-gray-600 text-gray-200 px-4 py-2 rounded-md hover:bg-gray-500 transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit User Modal */}
        {showEditUser && selectedUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative w-full max-w-6xl bg-gray-800 rounded-xl shadow-2xl border border-gray-700 my-8 max-h-[90vh] flex flex-col">
              {/* Header - Fixed */}
              <div className="flex items-center justify-between p-6 border-b border-gray-700">
                <h3 className="text-2xl font-semibold text-white flex items-center gap-3">
                  <Edit className="h-7 w-7 text-blue-400" />
                  Edit User
                </h3>
                <button
                  onClick={() => setShowEditUser(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* User Email Badge */}
              <div className="px-6 pt-4 pb-2">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-600/30 rounded-lg">
                  <span className="text-blue-400 font-medium">{selectedUser.email}</span>
                </div>
              </div>

              {/* Content - Scrollable */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* LEFT COLUMN */}
                  <div className="space-y-6">
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                    <input
                      type="email"
                      value={selectedUser.email}
                      onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>

                  {/* Account Settings */}
                  <div className="space-y-4 bg-gray-700/30 p-5 rounded-lg border border-gray-600/50">
                    <h4 className="font-semibold text-white flex items-center text-lg pb-2 border-b border-gray-600/50">
                      <span className="mr-2">⚙️</span>
                      Account Settings
                    </h4>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Transaction Credits</label>
                      <input
                        type="number"
                        value={selectedUser.transactionCredits}
                        onChange={(e) => setSelectedUser({...selectedUser, transactionCredits: parseInt(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                      <select
                        value={selectedUser.status}
                        onChange={(e) => setSelectedUser({...selectedUser, status: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="SUSPENDED">Suspended</option>
                      </select>
                    </div>

                    {selectedUser.id !== user?.id && (
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="editIsAdmin"
                          checked={selectedUser.isAdmin}
                          onChange={(e) => setSelectedUser({...selectedUser, isAdmin: e.target.checked})}
                          className="mr-2"
                        />
                        <label htmlFor="editIsAdmin" className="text-sm text-gray-300">Admin User</label>
                      </div>
                    )}
                  </div>

                  {/* Wallet Addresses Section */}
                  <div className="space-y-4 bg-gray-700/30 p-5 rounded-lg border border-gray-600/50">
                    <h4 className="font-semibold text-white flex items-center text-lg pb-2 border-b border-gray-600/50">
                      <span className="mr-2">💎</span>
                      Wallet Addresses
                    </h4>

                    {/* Solana */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Solana Address</label>
                      <input
                        type="text"
                        value={selectedUser.walletAddress || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, walletAddress: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-xs"
                        placeholder="Solana wallet address"
                      />
                    </div>

                    {/* Bitcoin */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Bitcoin Address</label>
                      <input
                        type="text"
                        value={selectedUser.btcAddress || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, btcAddress: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-xs"
                        placeholder="Bitcoin wallet address"
                      />
                    </div>

                    {/* Ethereum */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Ethereum Address</label>
                      <input
                        type="text"
                        value={selectedUser.ethAddress || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, ethAddress: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-xs"
                        placeholder="0x..."
                      />
                    </div>

                    {/* BNB */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">BNB (BSC) Address</label>
                      <input
                        type="text"
                        value={selectedUser.bnbAddress || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, bnbAddress: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-xs"
                        placeholder="0x..."
                      />
                    </div>
                  </div>

                  {/* Profile Information Section */}
                  <div className="space-y-4 bg-gray-700/30 p-5 rounded-lg border border-gray-600/50">
                    <h4 className="font-semibold text-white flex items-center text-lg pb-2 border-b border-gray-600/50">
                      <span className="mr-2">👤</span>
                      Profile Information (Legacy)
                    </h4>

                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={selectedUser.name || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="John Doe"
                      />
                    </div>

                    {/* Company Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Company Name (Old)</label>
                      <input
                        type="text"
                        value={selectedUser.companyName || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, companyName: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Acme Corp"
                      />
                    </div>

                    {/* Position */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Position (Old)</label>
                      <input
                        type="text"
                        value={selectedUser.position || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, position: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Software Engineer"
                      />
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Location (Old)</label>
                      <input
                        type="text"
                        value={selectedUser.location || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, location: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="San Francisco, CA"
                      />
                    </div>

                    {/* Onboarding Status (Read-only) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Onboarding Status</label>
                      <div className={`px-3 py-2 rounded-md ${selectedUser.onboardingCompleted ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                        {selectedUser.onboardingCompleted ? '✓ Completed' : 'Pending'}
                      </div>
                    </div>
                  </div>
                </div>

                  {/* RIGHT COLUMN */}
                  <div className="space-y-6">
                    {/* Business Information Section */}
                    <div className="space-y-4 bg-gray-700/30 p-5 rounded-lg border border-gray-600/50">
                      <h4 className="font-semibold text-white flex items-center text-lg pb-2 border-b border-gray-600/50">
                        <span className="mr-2">🏢</span>
                        Business Information (New Onboarding)
                      </h4>

                    {/* Legal/Trade Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Legal/Trade Name</label>
                      <input
                        type="text"
                        value={selectedUser.legalTradeName || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, legalTradeName: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Company Legal Name"
                      />
                    </div>

                    {/* Registered Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Registered Address</label>
                      <input
                        type="text"
                        value={selectedUser.registeredAddress || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, registeredAddress: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="123 Business St, City, Country"
                      />
                    </div>

                    {/* Company Mobile */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Company Mobile</label>
                      <input
                        type="text"
                        value={selectedUser.companyMobile || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, companyMobile: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="+1234567890"
                      />
                    </div>

                    {/* Tax Number */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Tax Number</label>
                      <input
                        type="text"
                        value={selectedUser.taxNumber || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, taxNumber: e.target.value})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Tax/VAT Number"
                      />
                    </div>
                  </div>

                  </div>
                </div>
              </div>

              {/* Footer - Fixed */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-700 bg-gray-800/50">
                <button
                  onClick={() => setShowEditUser(false)}
                  className="px-6 py-2.5 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateUser}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg"
                >
                  Update User
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Plan Modal */}
        {showCreatePlan && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative p-6 border border-gray-700 w-full max-w-2xl shadow-2xl rounded-xl bg-gray-800 mx-4 my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <Package className="h-5 w-5 text-purple-400" />
                  Create New Subscription Plan
                </h3>
                <button
                  onClick={() => setShowCreatePlan(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Plan Name (ID)</label>
                    <input
                      type="text"
                      value={newPlan.name}
                      onChange={(e) => setNewPlan({...newPlan, name: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="starter_pack"
                    />
                    <p className="text-xs text-gray-500 mt-1">Lowercase letters, numbers, hyphens, and underscores only</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
                    <input
                      type="text"
                      value={newPlan.displayName}
                      onChange={(e) => setNewPlan({...newPlan, displayName: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Starter Pack"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={newPlan.description}
                      onChange={(e) => setNewPlan({...newPlan, description: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      rows={3}
                      placeholder="Perfect for small businesses..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Credits</label>
                      <input
                        type="number"
                        value={newPlan.credits}
                        onChange={(e) => setNewPlan({...newPlan, credits: parseInt(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={newPlan.price}
                        onChange={(e) => setNewPlan({...newPlan, price: parseFloat(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Sort Order</label>
                      <input
                        type="number"
                        value={newPlan.sortOrder}
                        onChange={(e) => setNewPlan({...newPlan, sortOrder: parseInt(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="0"
                      />
                    </div>
                    <div className="flex items-center pt-8">
                      <input
                        type="checkbox"
                        id="newPlanActive"
                        checked={newPlan.isActive}
                        onChange={(e) => setNewPlan({...newPlan, isActive: e.target.checked})}
                        className="mr-2"
                      />
                      <label htmlFor="newPlanActive" className="text-sm text-gray-300">Active Plan</label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Features</label>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {newPlan.features.map((feature, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updateFeature(index, e.target.value, true)}
                          className="flex-1 border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm"
                          placeholder="Feature description"
                        />
                        <button
                          onClick={() => removeFeature(index, true)}
                          className="text-red-400 hover:text-red-300 p-2"
                          disabled={newPlan.features.length === 1}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addFeature(true)}
                      className="w-full border-2 border-dashed border-gray-600 rounded-md px-3 py-2 text-gray-400 hover:text-white hover:border-gray-500 transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Feature
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-6 mt-6 border-t border-gray-700">
                <button
                  onClick={handleCreatePlan}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-md hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium"
                >
                  Create Plan
                </button>
                <button
                  onClick={() => setShowCreatePlan(false)}
                  className="flex-1 bg-gray-600 text-gray-200 px-4 py-2 rounded-md hover:bg-gray-500 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Pricing Modal */}
        {showCreatePricing && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative p-6 border border-gray-700 w-full max-w-2xl shadow-2xl rounded-xl bg-gray-800 mx-4 my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-purple-400" />
                  Create New Credit Pricing
                </h3>
                <button
                  onClick={() => setShowCreatePricing(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Pricing Name (ID)</label>
                    <input
                      type="text"
                      value={newPricing.name}
                      onChange={(e) => setNewPricing({...newPricing, name: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="additional_credits_starter"
                    />
                    <p className="text-xs text-gray-500 mt-1">Lowercase letters, numbers, hyphens, and underscores only</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
                    <input
                      type="text"
                      value={newPricing.displayName}
                      onChange={(e) => setNewPricing({...newPricing, displayName: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Additional Credits (Starter)"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={newPricing.description}
                      onChange={(e) => setNewPricing({...newPricing, description: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      rows={2}
                      placeholder="Extra credits for subscribers..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Price Per Credit ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newPricing.pricePerCredit}
                      onChange={(e) => setNewPricing({...newPricing, pricePerCredit: parseFloat(e.target.value) || 0})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      min="0"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Min Credits</label>
                      <input
                        type="number"
                        value={newPricing.minCredits}
                        onChange={(e) => setNewPricing({...newPricing, minCredits: parseInt(e.target.value) || 1})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Max Credits</label>
                      <input
                        type="number"
                        value={newPricing.maxCredits}
                        onChange={(e) => setNewPricing({...newPricing, maxCredits: parseInt(e.target.value) || 1000})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Allowed For</label>
                    <select
                      value={newPricing.allowedFor}
                      onChange={(e) => setNewPricing({...newPricing, allowedFor: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="ALL">All Users</option>
                      <option value="MONTHLY_ONLY">Monthly Subscribers Only</option>
                      <option value="PAYG_ONLY">Pay-as-you-go Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Subscription Tier</label>
                    <select
                      value={newPricing.subscriptionTier || 'null'}
                      onChange={(e) => setNewPricing({...newPricing, subscriptionTier: e.target.value === 'null' ? null : e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="null">None (All Tiers)</option>
                      <option value="STARTER">Starter</option>
                      <option value="GROWTH">Growth</option>
                      <option value="ENTERPRISE">Enterprise</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Leave as "None" for pay-as-you-go pricing</p>
                  </div>

                  <div className="flex items-center pt-2">
                    <input
                      type="checkbox"
                      id="newPricingActive"
                      checked={newPricing.isActive}
                      onChange={(e) => setNewPricing({...newPricing, isActive: e.target.checked})}
                      className="mr-2"
                    />
                    <label htmlFor="newPricingActive" className="text-sm text-gray-300">Active Pricing</label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-6 mt-6 border-t border-gray-700">
                <button
                  onClick={handleCreatePricing}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-md hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium"
                >
                  Create Pricing
                </button>
                <button
                  onClick={() => setShowCreatePricing(false)}
                  className="flex-1 bg-gray-600 text-gray-200 px-4 py-2 rounded-md hover:bg-gray-500 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Pricing Modal */}
        {showEditPricing && selectedPricing && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative p-6 border border-gray-700 w-full max-w-2xl shadow-2xl rounded-xl bg-gray-800 mx-4 my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <Edit className="h-5 w-5 text-blue-400" />
                  Edit Pricing: {selectedPricing.displayName}
                </h3>
                <button
                  onClick={() => setShowEditPricing(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Pricing Name (ID)</label>
                    <input
                      type="text"
                      value={selectedPricing.name}
                      disabled
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-600 text-gray-400 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">Pricing name cannot be changed</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
                    <input
                      type="text"
                      value={selectedPricing.displayName}
                      onChange={(e) => setSelectedPricing({...selectedPricing, displayName: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={selectedPricing.description || ''}
                      onChange={(e) => setSelectedPricing({...selectedPricing, description: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      rows={2}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Price Per Credit ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={selectedPricing.pricePerCredit}
                      onChange={(e) => setSelectedPricing({...selectedPricing, pricePerCredit: parseFloat(e.target.value) || 0})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      min="0"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Min Credits</label>
                      <input
                        type="number"
                        value={selectedPricing.minCredits}
                        onChange={(e) => setSelectedPricing({...selectedPricing, minCredits: parseInt(e.target.value) || 1})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Max Credits</label>
                      <input
                        type="number"
                        value={selectedPricing.maxCredits}
                        onChange={(e) => setSelectedPricing({...selectedPricing, maxCredits: parseInt(e.target.value) || 1000})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Allowed For</label>
                    <select
                      value={selectedPricing.allowedFor}
                      onChange={(e) => setSelectedPricing({...selectedPricing, allowedFor: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="ALL">All Users</option>
                      <option value="MONTHLY_ONLY">Monthly Subscribers Only</option>
                      <option value="PAYG_ONLY">Pay-as-you-go Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Subscription Tier</label>
                    <select
                      value={selectedPricing.subscriptionTier || 'null'}
                      onChange={(e) => setSelectedPricing({...selectedPricing, subscriptionTier: e.target.value === 'null' ? null : e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="null">None (All Tiers)</option>
                      <option value="STARTER">Starter</option>
                      <option value="GROWTH">Growth</option>
                      <option value="ENTERPRISE">Enterprise</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Leave as "None" for pay-as-you-go pricing</p>
                  </div>

                  <div className="flex items-center pt-2">
                    <input
                      type="checkbox"
                      id="editPricingActive"
                      checked={selectedPricing.isActive}
                      onChange={(e) => setSelectedPricing({...selectedPricing, isActive: e.target.checked})}
                      className="mr-2"
                    />
                    <label htmlFor="editPricingActive" className="text-sm text-gray-300">Active Pricing</label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-6 mt-6 border-t border-gray-700">
                <button
                  onClick={handleUpdatePricing}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-md hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium"
                >
                  Update Pricing
                </button>
                <button
                  onClick={() => setShowEditPricing(false)}
                  className="flex-1 bg-gray-600 text-gray-200 px-4 py-2 rounded-md hover:bg-gray-500 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Plan Modal */}
        {showEditPlan && selectedPlan && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative p-6 border border-gray-700 w-full max-w-2xl shadow-2xl rounded-xl bg-gray-800 mx-4 my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <Edit className="h-5 w-5 text-blue-400" />
                  Edit Plan: {selectedPlan.displayName}
                </h3>
                <button
                  onClick={() => setShowEditPlan(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Plan Name (ID)</label>
                    <input
                      type="text"
                      value={selectedPlan.name}
                      disabled
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-600 text-gray-400 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">Plan name cannot be changed</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
                    <input
                      type="text"
                      value={selectedPlan.displayName}
                      onChange={(e) => setSelectedPlan({...selectedPlan, displayName: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={selectedPlan.description}
                      onChange={(e) => setSelectedPlan({...selectedPlan, description: e.target.value})}
                      className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Credits</label>
                      <input
                        type="number"
                        value={selectedPlan.credits}
                        onChange={(e) => setSelectedPlan({...selectedPlan, credits: parseInt(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={selectedPlan.price}
                        onChange={(e) => setSelectedPlan({...selectedPlan, price: parseFloat(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Sort Order</label>
                      <input
                        type="number"
                        value={selectedPlan.sortOrder}
                        onChange={(e) => setSelectedPlan({...selectedPlan, sortOrder: parseInt(e.target.value) || 0})}
                        className="w-full border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        min="0"
                      />
                    </div>
                    <div className="flex items-center pt-8">
                      <input
                        type="checkbox"
                        id="editPlanActive"
                        checked={selectedPlan.isActive}
                        onChange={(e) => setSelectedPlan({...selectedPlan, isActive: e.target.checked})}
                        className="mr-2"
                      />
                      <label htmlFor="editPlanActive" className="text-sm text-gray-300">Active Plan</label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Features</label>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedPlan.features.map((feature, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updateFeature(index, e.target.value, false)}
                          className="flex-1 border border-gray-600 rounded-md px-3 py-2 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm"
                          placeholder="Feature description"
                        />
                        <button
                          onClick={() => removeFeature(index, false)}
                          className="text-red-400 hover:text-red-300 p-2"
                          disabled={selectedPlan.features.length === 1}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => addFeature(false)}
                      className="w-full border-2 border-dashed border-gray-600 rounded-md px-3 py-2 text-gray-400 hover:text-white hover:border-gray-500 transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Feature
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-6 mt-6 border-t border-gray-700">
                <button
                  onClick={handleUpdatePlan}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-md hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium"
                >
                  Update Plan
                </button>
                <button
                  onClick={() => setShowEditPlan(false)}
                  className="flex-1 bg-gray-600 text-gray-200 px-4 py-2 rounded-md hover:bg-gray-500 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Support Tickets Management */}
        {activeTab === 'tickets' && !selectedTicket && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                <p className="text-sm text-gray-400 mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{ticketStats.totalTickets}</p>
              </div>
              <div className="bg-green-900/20 p-4 rounded-lg border border-green-700">
                <p className="text-sm text-green-400 mb-1">Open</p>
                <p className="text-2xl font-bold text-green-300">{ticketStats.openTickets}</p>
              </div>
              <div className="bg-blue-900/20 p-4 rounded-lg border border-blue-700">
                <p className="text-sm text-blue-400 mb-1">In Progress</p>
                <p className="text-2xl font-bold text-blue-300">{ticketStats.inProgressTickets}</p>
              </div>
              <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-700">
                <p className="text-sm text-purple-400 mb-1">Resolved</p>
                <p className="text-2xl font-bold text-purple-300">{ticketStats.resolvedTickets}</p>
              </div>
              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
                <p className="text-sm text-gray-400 mb-1">Closed</p>
                <p className="text-2xl font-bold text-gray-300">{ticketStats.closedTickets}</p>
              </div>
              <div className="bg-red-900/20 p-4 rounded-lg border border-red-700">
                <p className="text-sm text-red-400 mb-1">Urgent</p>
                <p className="text-2xl font-bold text-red-300">{ticketStats.urgentTickets}</p>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
              <select
                value={ticketStatusFilter}
                onChange={(e) => setTicketStatusFilter(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
              <select
                value={ticketPriorityFilter}
                onChange={(e) => setTicketPriorityFilter(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">All Priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            {/* Tickets List */}
            <div className="space-y-4">
              {tickets.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">No tickets found</p>
                </div>
              ) : (
                tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => fetchTicketDetails(ticket.id)}
                    className="bg-gray-700/50 p-6 rounded-lg border border-gray-600 hover:border-purple-500 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-white">{ticket.subject}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ticket.status === 'OPEN' ? 'bg-green-900/30 text-green-300 border border-green-700' :
                            ticket.status === 'IN_PROGRESS' ? 'bg-blue-900/30 text-blue-300 border border-blue-700' :
                            ticket.status === 'RESOLVED' ? 'bg-purple-900/30 text-purple-300 border border-purple-700' :
                            'bg-gray-700/30 text-gray-300 border border-gray-600'
                          }`}>
                            {ticket.status.replace('_', ' ')}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ticket.priority === 'URGENT' ? 'bg-red-900/30 text-red-300 border border-red-700' :
                            ticket.priority === 'HIGH' ? 'bg-orange-900/30 text-orange-300 border border-orange-700' :
                            ticket.priority === 'MEDIUM' ? 'bg-yellow-900/30 text-yellow-300 border border-yellow-700' :
                            'bg-gray-700/30 text-gray-300 border border-gray-600'
                          }`}>
                            {ticket.priority}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mb-2 line-clamp-2">{ticket.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{ticket.user?.email}</span>
                          <span>•</span>
                          <span>{ticket.category}</span>
                          <span>•</span>
                          <span>{ticket.messageCount || 0} replies</span>
                          <span>•</span>
                          <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Ticket Detail View */}
        {activeTab === 'tickets' && selectedTicket && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <button
              onClick={() => setSelectedTicket(null)}
              className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
            >
              <X className="w-5 h-5" />
              Back to tickets
            </button>

            {/* Ticket Header */}
            <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white mb-3">{selectedTicket.subject}</h2>
                  <div className="flex items-center gap-4 text-sm mb-4">
                    <span className="text-gray-400">Ticket #{selectedTicket.id.substring(0, 8)}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{selectedTicket.user?.email}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{selectedTicket.category}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-gray-300 whitespace-pre-wrap">{selectedTicket.description}</p>
                </div>
              </div>

              {/* Status and Priority Controls */}
              <div className="flex gap-4 pt-4 border-t border-gray-600">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Status</label>
                  <select
                    value={selectedTicket.status}
                    onChange={(e) => handleUpdateTicketStatus(selectedTicket.id, e.target.value)}
                    className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Priority</label>
                  <select
                    value={selectedTicket.priority}
                    onChange={(e) => handleUpdateTicketPriority(selectedTicket.id, e.target.value)}
                    className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold text-white">Conversation</h3>
              {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                selectedTicket.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-6 rounded-lg ${
                      message.isAdminReply
                        ? 'bg-purple-900/20 border-l-4 border-purple-500'
                        : 'bg-gray-700/50 border border-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                          message.isAdminReply ? 'bg-purple-600' : 'bg-blue-600'
                        }`}
                      >
                        {message.isAdminReply ? 'A' : 'U'}
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {message.isAdminReply ? 'Admin' : message.user?.email}
                        </p>
                        <p className="text-sm text-gray-400">
                          {new Date(message.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-300 whitespace-pre-wrap">{message.message}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-gray-700/50 rounded-lg border border-gray-600">
                  <p className="text-gray-400">No replies yet</p>
                </div>
              )}
            </div>

            {/* Reply Form */}
            {selectedTicket.status !== 'CLOSED' && (
              <form onSubmit={handleTicketReply} className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Reply to Ticket</h3>
                <textarea
                  value={ticketReply}
                  onChange={(e) => setTicketReply(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-4"
                  placeholder="Type your response here..."
                  required
                />
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
                >
                  <Send className="w-5 h-5" />
                  Send Reply
                </button>
              </form>
            )}
          </div>
        )}

        {/* Wallet Tickets Management */}
        {activeTab === 'walletTickets' && !selectedWalletTicket && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                <p className="text-sm text-gray-400 mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{walletTicketStats.totalTickets}</p>
              </div>
              <div className="bg-green-900/20 p-4 rounded-lg border border-green-700">
                <p className="text-sm text-green-400 mb-1">Open</p>
                <p className="text-2xl font-bold text-green-300">{walletTicketStats.openTickets}</p>
              </div>
              <div className="bg-blue-900/20 p-4 rounded-lg border border-blue-700">
                <p className="text-sm text-blue-400 mb-1">In Progress</p>
                <p className="text-2xl font-bold text-blue-300">{walletTicketStats.inProgressTickets}</p>
              </div>
              <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-700">
                <p className="text-sm text-purple-400 mb-1">Resolved</p>
                <p className="text-2xl font-bold text-purple-300">{walletTicketStats.resolvedTickets}</p>
              </div>
              <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-600">
                <p className="text-sm text-gray-400 mb-1">Closed</p>
                <p className="text-2xl font-bold text-gray-300">{walletTicketStats.closedTickets}</p>
              </div>
              <div className="bg-red-900/20 p-4 rounded-lg border border-red-700">
                <p className="text-sm text-red-400 mb-1">Urgent</p>
                <p className="text-2xl font-bold text-red-300">{walletTicketStats.urgentTickets}</p>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
              <select
                value={walletTicketStatusFilter}
                onChange={(e) => setWalletTicketStatusFilter(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
              <select
                value={walletTicketPriorityFilter}
                onChange={(e) => setWalletTicketPriorityFilter(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">All Priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            {/* Wallet Tickets List */}
            <div className="space-y-4">
              {walletTickets.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">No wallet tickets found</p>
                </div>
              ) : (
                walletTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => fetchWalletTicketDetails(ticket.id)}
                    className="bg-gray-700/50 p-6 rounded-lg border border-gray-600 hover:border-purple-500 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-white">{ticket.subject}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ticket.status === 'OPEN' ? 'bg-green-900/30 text-green-300 border border-green-700' :
                            ticket.status === 'IN_PROGRESS' ? 'bg-blue-900/30 text-blue-300 border border-blue-700' :
                            ticket.status === 'RESOLVED' ? 'bg-purple-900/30 text-purple-300 border border-purple-700' :
                            'bg-gray-700/30 text-gray-300 border border-gray-600'
                          }`}>
                            {ticket.status.replace('_', ' ')}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            ticket.priority === 'URGENT' ? 'bg-red-900/30 text-red-300 border border-red-700' :
                            ticket.priority === 'HIGH' ? 'bg-orange-900/30 text-orange-300 border border-orange-700' :
                            ticket.priority === 'MEDIUM' ? 'bg-yellow-900/30 text-yellow-300 border border-yellow-700' :
                            'bg-gray-700/30 text-gray-300 border border-gray-600'
                          }`}>
                            {ticket.priority}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mb-2 line-clamp-2">{ticket.description}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{ticket.email}</span>
                          {ticket.name && (
                            <>
                              <span>•</span>
                              <span>{ticket.name}</span>
                            </>
                          )}
                          <span>•</span>
                          <span>{ticket.category}</span>
                          <span>•</span>
                          <span>{ticket.messageCount || 0} replies</span>
                          <span>•</span>
                          <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Wallet Ticket Detail View */}
        {activeTab === 'walletTickets' && selectedWalletTicket && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <button
              onClick={() => setSelectedWalletTicket(null)}
              className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
            >
              <X className="w-5 h-5" />
              Back to wallet tickets
            </button>

            {/* Ticket Header */}
            <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white mb-3">{selectedWalletTicket.subject}</h2>
                  <div className="flex items-center gap-4 text-sm mb-4">
                    <span className="text-gray-400">Ticket #{selectedWalletTicket.id.substring(0, 8)}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{selectedWalletTicket.email}</span>
                    {selectedWalletTicket.name && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-400">{selectedWalletTicket.name}</span>
                      </>
                    )}
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{selectedWalletTicket.category}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{new Date(selectedWalletTicket.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-gray-300 whitespace-pre-wrap">{selectedWalletTicket.description}</p>
                </div>
              </div>

              {/* Status and Priority Controls */}
              <div className="flex gap-4 pt-4 border-t border-gray-600">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Status</label>
                  <select
                    value={selectedWalletTicket.status}
                    onChange={(e) => handleUpdateWalletTicketStatus(selectedWalletTicket.id, e.target.value)}
                    className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Priority</label>
                  <select
                    value={selectedWalletTicket.priority}
                    onChange={(e) => handleUpdateWalletTicketPriority(selectedWalletTicket.id, e.target.value)}
                    className="px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-4 mb-6">
              <h3 className="text-lg font-semibold text-white">Conversation</h3>
              {selectedWalletTicket.messages && selectedWalletTicket.messages.length > 0 ? (
                selectedWalletTicket.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-6 rounded-lg ${
                      message.isAdminReply
                        ? 'bg-purple-900/20 border-l-4 border-purple-500'
                        : 'bg-gray-700/50 border border-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                          message.isAdminReply ? 'bg-purple-600' : 'bg-blue-600'
                        }`}
                      >
                        {message.isAdminReply ? 'A' : 'U'}
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {message.isAdminReply ? 'Admin' : selectedWalletTicket.email}
                        </p>
                        <p className="text-sm text-gray-400">
                          {new Date(message.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-300 whitespace-pre-wrap">{message.message}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-gray-700/50 rounded-lg border border-gray-600">
                  <p className="text-gray-400">No replies yet</p>
                </div>
              )}
            </div>

            {/* Reply Form */}
            {selectedWalletTicket.status !== 'CLOSED' && (
              <form onSubmit={handleWalletTicketReply} className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                <h3 className="text-lg font-semibold text-white mb-4">Reply to Wallet Ticket</h3>
                <textarea
                  value={walletTicketReply}
                  onChange={(e) => setWalletTicketReply(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-4"
                  placeholder="Type your response here..."
                  required
                />
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
                >
                  <Send className="w-5 h-5" />
                  Send Reply
                </button>
              </form>
            )}
          </div>
        )}

        </div>
      </div>
    </Layout>
  );
} 