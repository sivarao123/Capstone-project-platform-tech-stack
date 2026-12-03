import { headers } from 'next/headers';
import { isLocalDemoHost } from '@/lib/local-demo-sign-in';
import LoginForm from './login-form';

export default async function LoginPage() {
  const requestHeaders = await headers();
  const demoEnabled = isLocalDemoHost(requestHeaders.get('host'));
  const autofillEnabled = demoEnabled && Boolean(process.env.CAPSTONEHUB_LOCAL_DEMO_PASSWORD);

  return <LoginForm demoEnabled={demoEnabled} autofillEnabled={autofillEnabled} />;
}
