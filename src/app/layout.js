import { Inter } from 'next/font/google';
import { Open_Sans } from 'next/font/google';
import { Providers } from './store/provider';
import { Amplify } from 'aws-amplify';
import awsExports from './aws-exports';
import UserPool from './UserPool';
import './globals.css';
import GoogleAnalytics from './components/useAnalyticsEventTracker';
import PageTracker from './components/PageTracker';
import Metrics from './metrics';

Amplify.configure({ ...awsExports, ssr: true });

const inter = Inter({ subsets: ['latin'] });

const sans = Open_Sans({
  weight: '400',
  subsets: ['latin'],
});

export const metadata = {
  title: 'Pbr Life Sciences',
  description: 'Pbr Life Sciences',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={sans.className}>
        <Providers>
          <GoogleAnalytics />
          <Metrics />
          {children}
        </Providers>
      </body>
    </html>
  );
}