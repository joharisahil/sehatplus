import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmit = async (values) => {
    try {
      setLoading(true);
      const session = await login(values);
      showToast({
        title: 'Welcome back',
        message: `Signed in as ${session.user.fullName}`
      });

      const destination =
        location.state?.from?.pathname ||
        (session.user.normalizedRole === 'super_admin' ? '/tenants' : '/dashboard');
      navigate(destination, { replace: true });
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Login failed',
        message: error.response?.data?.message || 'Please check your credentials.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">ClinicFlow</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Sign in to the dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">Fast, simple appointment operations for clinics and hospitals.</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Email" type="email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
          <Input label="Password" type="password" error={errors.password?.message} {...register('password', { required: 'Password is required' })} />
          <Button type="submit" className="w-full" loading={loading}>
            Sign In
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default LoginPage;
