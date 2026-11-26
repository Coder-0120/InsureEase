import { Container } from 'react-bootstrap';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-8 mt-auto border-t border-slate-800">
      <Container>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-semibold">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <span>InsureEase</span>
          </div>
          <p className="text-sm text-slate-400 mb-0">
            Smart Insurance Management Platform · Powered by Spring Boot &amp; React
          </p>
          <p className="text-xs text-slate-500 mb-0">
            &copy; {new Date().getFullYear()} InsureEase. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
