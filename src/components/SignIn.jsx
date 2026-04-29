import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { Eye, Apple } from 'lucide-react';

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Check if account is soft-deleted
      const { data: profile } = await supabase
        .from('profiles')
        .select('deleted_at')
        .eq('id', authData.user.id)
        .single();

      if (profile?.deleted_at) {
        await supabase.auth.signOut();
        navigate('/recover-account');
        return;
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email first.');
      return;
    }
    setError('');
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);
      if (resetError) throw resetError;
      setSuccess('Check your email for a reset link');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/dashboard'
        }
      });
      if (error) throw error;
    } catch (error) {
      console.error('Error logging in with Google:', error.message);
      setError('Error logging in with Google: ' + error.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-white">
      {/* Logo */}
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-primary">Boardnify</h1>
      </div>

      {/* Form Container */}
      <div className="w-full bg-white rounded-xl border border-border p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-darkText text-center mb-2">Welcome back</h2>
        <p className="text-sm text-gray-500 text-center mb-8">Please enter your details to sign in.</p>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Email</label>
            <input 
              required
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com" 
              className="w-full px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Password</label>
            <div className="relative">
              <input 
                required
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm transition-all"
              />
              <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <Eye size={20} />
              </button>
            </div>
          </div>

          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          {success && <p className="text-green-600 text-xs mt-1">{success}</p>}

          <button 
            disabled={loading}
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-lg mt-2 transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            onClick={handleForgotPassword}
            className="text-sm text-primary hover:underline"
          >
            Forgot password?
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 w-full my-8">
        <div className="h-px bg-border flex-1"></div>
        <span className="text-xs font-medium text-gray-500 tracking-wider">OR CONTINUE WITH</span>
        <div className="h-px bg-border flex-1"></div>
      </div>

      {/* Social Logins */}
      <div className="flex gap-4 w-full">
        <button 
          onClick={handleGoogleLogin}
          type="button"
          className="flex-1 flex justify-center items-center gap-2 py-3 border border-border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span className="text-sm font-medium text-darkText">Google</span>
        </button>
        <button className="flex-1 flex justify-center items-center gap-2 py-3 border border-border rounded-lg hover:bg-gray-50 transition-colors">
          <Apple size={20} className="text-darkText" />
          <span className="text-sm font-medium text-darkText">Apple</span>
        </button>
      </div>

      <p className="text-sm text-gray-500 mt-8">
        Don't have an account? <Link to="/signup" className="text-primary font-medium hover:underline">Sign up for free</Link>
      </p>
    </div>
  );
}
