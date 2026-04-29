import React, { useState } from 'react';
import { Eye, Apple, ArrowLeft, User, Mail, Lock } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';

export default function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [success, setSuccess] = useState('');

  const handleResendConfirmation = async () => {
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setError('');
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });
      if (error) throw error;
      setSuccess('Confirmation email resent! Please check your inbox.');
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data: { user }, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username }
        }
      });

      if (signUpError) throw signUpError;
      
      if (user) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-white">
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-8 absolute top-8 px-6">
        <Link to="/" className="text-gray-500 hover:text-darkText transition-colors">
          <ArrowLeft size={24} />
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary">Boardnify</h1>
      </div>

      <div className="w-full bg-white rounded-xl border border-border p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-darkText text-center mb-2">Create account</h2>
        <p className="text-sm text-gray-500 text-center mb-8">Join the creative collaboration workspace.</p>

        <form onSubmit={handleSignUp} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                required
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alexdesigner" 
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                required
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com" 
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                required
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full pl-11 pr-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm transition-all"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          {success && <p className="text-green-600 text-xs mt-1 font-medium">{success}</p>}
          
          {error && error.includes('confirm') && (
            <button 
              type="button"
              onClick={handleResendConfirmation}
              disabled={resending}
              className="text-xs text-primary hover:underline mt-1 block"
            >
              {resending ? 'Sending...' : 'Resend confirmation email?'}
            </button>
          )}

          <button 
            disabled={loading}
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg mt-2 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Get Started'}
          </button>
        </form>
      </div>

      <p className="text-sm text-gray-500 mt-8">
        Already have an account? <Link to="/" className="text-primary font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
